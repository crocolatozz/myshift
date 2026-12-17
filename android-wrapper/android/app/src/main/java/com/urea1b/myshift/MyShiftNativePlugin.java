package com.urea1b.myshift;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.service.notification.StatusBarNotification;
import android.webkit.WebView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.urea1b.myshift.widget.ShiftMonthlyWidgetProvider;
import com.urea1b.myshift.widget.WidgetStorage;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

@CapacitorPlugin(name = "MyShiftNative")
public class MyShiftNativePlugin extends Plugin {
    private static final String FALLBACK_VERSION_NAME = "1.2.2";
    private static final int FALLBACK_VERSION_CODE = 29;
    private static final String SHIFT_REMINDER_CHANNEL_ID = "myshift-shift-reminders";
    private static final int MAX_REDIRECTS = 5;
    private static final long WIDGET_REFRESH_COOLDOWN_MS = 450L;

    private static final Object PENDING_LOCK = new Object();
    private static JSONObject pendingNotificationPayload = null;
    private static long lastWidgetRefreshAtMs = 0L;
    private static WeakReference<MyShiftNativePlugin> activeInstanceRef = new WeakReference<>(null);
    private static final Object INSETS_LOCK = new Object();
    private static String lastNavMode = "gesture";
    private static int lastBottomInsetCssPx = 0;
    private static int lastTappableBottomCssPx = 0;
    private static int lastNavBarBottomCssPx = 0;
    private static boolean lastImeVisible = false;

    private final ExecutorService downloadExecutor = Executors.newSingleThreadExecutor();

    @Override
    public void load() {
        super.load();
        activeInstanceRef = new WeakReference<>(this);
        pushCachedInsetsToWebView();
    }

    @Override
    protected void handleOnDestroy() {
        super.handleOnDestroy();
        downloadExecutor.shutdownNow();
    }

    private static JSObject buildInsetsPayloadLocked() {
        JSObject payload = new JSObject();
        payload.put("navMode", lastNavMode);
        payload.put("navigationMode", lastNavMode);
        payload.put("bottomInsetPx", lastBottomInsetCssPx);
        payload.put("bottomPx", lastBottomInsetCssPx);
        payload.put("tappableBottomPx", lastTappableBottomCssPx);
        payload.put("navBarBottomPx", lastNavBarBottomCssPx);
        payload.put("imeVisible", lastImeVisible);
        return payload;
    }

    public static void updateSystemInsetsSnapshot(
        String navMode,
        int bottomInsetCssPx,
        int tappableBottomCssPx,
        int navBarBottomCssPx,
        boolean imeVisible,
        boolean forceDispatch
    ) {
        String safeMode = "3button".equals(navMode) ? "3button" : "gesture";
        int safeBottom = Math.max(0, bottomInsetCssPx);
        int safeTappable = Math.max(0, tappableBottomCssPx);
        int safeNavBar = Math.max(0, navBarBottomCssPx);
        boolean changed;
        JSObject payload;
        synchronized (INSETS_LOCK) {
            changed =
                !safeMode.equals(lastNavMode) ||
                safeBottom != lastBottomInsetCssPx ||
                safeTappable != lastTappableBottomCssPx ||
                safeNavBar != lastNavBarBottomCssPx ||
                imeVisible != lastImeVisible;
            lastNavMode = safeMode;
            lastBottomInsetCssPx = safeBottom;
            lastTappableBottomCssPx = safeTappable;
            lastNavBarBottomCssPx = safeNavBar;
            lastImeVisible = imeVisible;
            payload = buildInsetsPayloadLocked();
        }
        if (changed || forceDispatch) {
            MyShiftNativePlugin instance = activeInstanceRef.get();
            if (instance != null) {
                instance.dispatchInsetsToJs(payload);
            }
        }
    }

    private void pushCachedInsetsToWebView() {
        JSObject payload;
        synchronized (INSETS_LOCK) {
            payload = buildInsetsPayloadLocked();
        }
        dispatchInsetsToJs(payload);
    }

    private void dispatchInsetsToJs(JSObject payload) {
        if (payload == null || getBridge() == null) {
            return;
        }
        try {
            notifyListeners("systemInsetsChanged", payload, true);
        } catch (Exception ignored) {
        }
        try {
            WebView webView = getBridge().getWebView();
            if (webView != null) {
                final String jsCall =
                    "if(typeof window.__myshiftApplyNativeInsets==='function'){window.__myshiftApplyNativeInsets(" +
                    payload.toString() +
                    ");}";
                webView.post(() -> {
                    try {
                        webView.evaluateJavascript(jsCall, null);
                    } catch (Exception ignored) {
                    }
                });
            }
        } catch (Exception ignored) {
        }
    }

    @PluginMethod
    public void getSystemNavigationInsets(PluginCall call) {
        try {
            if (getActivity() instanceof MainActivity) {
                MainActivity main = (MainActivity) getActivity();
                main.runOnUiThread(() -> {
                    main.computeSystemInsetsSync();
                    JSObject payload;
                    synchronized (INSETS_LOCK) {
                        payload = buildInsetsPayloadLocked();
                    }
                    call.resolve(payload);
                });
                return;
            }
        } catch (Exception ignored) {
        }
        JSObject payload;
        synchronized (INSETS_LOCK) {
            payload = buildInsetsPayloadLocked();
        }
        call.resolve(payload);
    }

    public static void handleIncomingNotificationPayload(JSONObject payload, boolean notifyRunningPlugin) {
        if (payload == null) {
            return;
        }
        if (notifyRunningPlugin) {
            MyShiftNativePlugin instance = activeInstanceRef.get();
            if (instance != null && instance.getBridge() != null) {
                try {
                    JSObject jsPayload = JSObject.fromJSONObject(payload);
                    instance.notifyListeners("nativeNotificationTap", jsPayload, true);
                    return;
                } catch (Exception ignored) {
                }
            }
        }
        synchronized (PENDING_LOCK) {
            pendingNotificationPayload = payload;
        }
    }

    @PluginMethod
    public void consumePendingNotificationLaunch(PluginCall call) {
        JSONObject payload;
        synchronized (PENDING_LOCK) {
            payload = pendingNotificationPayload;
            pendingNotificationPayload = null;
        }
        JSObject result = new JSObject();
        if (payload != null) {
            try {
                result.put("hasPayload", true);
                result.put("payload", JSObject.fromJSONObject(payload));
                call.resolve(result);
                return;
            } catch (Exception ignored) {
            }
        }
        result.put("hasPayload", false);
        call.resolve(result);
    }

    @PluginMethod
    public void getAppVersionInfo(PluginCall call) {
        Context ctx = getContext();
        int versionCode = FALLBACK_VERSION_CODE;
        String versionName = FALLBACK_VERSION_NAME;
        String packageName = ctx.getPackageName();

        try {
            PackageManager pm = ctx.getPackageManager();
            PackageInfo pInfo = pm.getPackageInfo(packageName, 0);
            if (pInfo != null) {
                versionCode = (int) PackageInfoCompat.getLongVersionCode(pInfo);
                if (pInfo.versionName != null && !pInfo.versionName.trim().isEmpty()) {
                    versionName = pInfo.versionName.trim();
                }
            }
        } catch (Exception ignored) {
        }

        JSObject res = new JSObject();
        res.put("versionCode", versionCode);
        res.put("versionName", versionName);
        res.put("packageName", packageName);
        call.resolve(res);
    }

    @PluginMethod
    public void getDeviceNotificationDiagnostics(PluginCall call) {
        Context ctx = getContext();
        boolean notificationsEnabled = true;
        boolean ignoringBatteryOptimizations = true;
        boolean canRequestPackageInstalls = true;

        try {
            notificationsEnabled = NotificationManagerCompat.from(ctx).areNotificationsEnabled();
        } catch (Exception ignored) {
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    ignoringBatteryOptimizations = pm.isIgnoringBatteryOptimizations(ctx.getPackageName());
                }
            } catch (Exception ignored) {
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                canRequestPackageInstalls = ctx.getPackageManager().canRequestPackageInstalls();
            } catch (Exception ignored) {
            }
        }

        JSObject res = new JSObject();
        res.put("notificationsEnabled", notificationsEnabled);
        res.put("ignoringBatteryOptimizations", ignoringBatteryOptimizations);
        res.put("canRequestPackageInstalls", canRequestPackageInstalls);
        res.put("sdkInt", Build.VERSION.SDK_INT);
        res.put("manufacturer", Build.MANUFACTURER != null ? Build.MANUFACTURER : "");
        call.resolve(res);
    }

    @PluginMethod
    public void openAppNotificationSettings(PluginCall call) {
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        Intent intent = new Intent();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            intent.setAction(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            intent.putExtra(Settings.EXTRA_APP_PACKAGE, ctx.getPackageName());
        } else {
            intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", ctx.getPackageName(), null));
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        if (intent.resolveActivity(pm) == null) {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", ctx.getPackageName(), null));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        }

        try {
            ctx.startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal membuka setelan notifikasi.", e);
        }
    }

    @PluginMethod
    public void openBatteryOptimizationSettings(PluginCall call) {
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();

        Intent appInfoIntent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        appInfoIntent.setData(Uri.fromParts("package", ctx.getPackageName(), null));
        appInfoIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        Intent selectedIntent = appInfoIntent;
        if (appInfoIntent.resolveActivity(pm) == null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Intent batteryIntent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                batteryIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                selectedIntent = batteryIntent.resolveActivity(pm) != null
                    ? batteryIntent
                    : new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            } else {
                selectedIntent = new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            }
        }

        try {
            ctx.startActivity(selectedIntent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal membuka info aplikasi untuk pengaturan baterai.", e);
        }
    }

    @PluginMethod
    public void openUnknownAppSourcesSettings(PluginCall call) {
        Context ctx = getContext();
        Intent intent;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
            intent.setData(Uri.parse("package:" + ctx.getPackageName()));
        } else {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", ctx.getPackageName(), null));
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            ctx.startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal membuka izin instalasi aplikasi.", e);
        }
    }

    @PluginMethod
    public void downloadAndInstallApk(PluginCall call) {
        Context ctx = getContext();
        String urlString = call.getString("url", "").trim();
        if (urlString.isEmpty() || !urlString.startsWith("https://")) {
            call.reject("URL unduhan APK tidak valid.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                if (!ctx.getPackageManager().canRequestPackageInstalls()) {
                    JSObject res = new JSObject();
                    res.put("status", "needs_permission");
                    call.resolve(res);
                    return;
                }
            } catch (Exception ignored) {
            }
        }

        downloadExecutor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                String currentUrl = urlString;
                for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
                    URL parsed = new URL(currentUrl);
                    if (!"https".equalsIgnoreCase(parsed.getProtocol())) {
                        throw new SecurityException("Protokol tidak diizinkan");
                    }
                    conn = (HttpURLConnection) parsed.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.setRequestProperty("User-Agent", "myShift-Android-Updater");

                    int code = conn.getResponseCode();
                    if (code == HttpURLConnection.HTTP_MOVED_PERM ||
                        code == HttpURLConnection.HTTP_MOVED_TEMP ||
                        code == HttpURLConnection.HTTP_SEE_OTHER ||
                        code == 307 ||
                        code == 308) {
                        String location = conn.getHeaderField("Location");
                        conn.disconnect();
                        conn = null;
                        if (location == null || location.trim().isEmpty()) {
                            throw new IllegalStateException("Redirect unduhan kosong");
                        }
                        currentUrl = new URL(parsed, location.trim()).toString();
                        continue;
                    }
                    if (code != HttpURLConnection.HTTP_OK) {
                        throw new IllegalStateException("Server mengembalikan status HTTP " + code);
                    }
                    break;
                }

                if (conn == null) {
                    throw new IllegalStateException("Koneksi unduhan gagal.");
                }

                int totalBytes = conn.getContentLength();
                File apkFile = new File(ctx.getCacheDir(), "myShift-update.apk");
                if (apkFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    apkFile.delete();
                }

                int lastReportedPct = -1;
                try (InputStream in = new BufferedInputStream(conn.getInputStream());
                     FileOutputStream out = new FileOutputStream(apkFile)) {
                    byte[] buffer = new byte[8192];
                    long downloaded = 0;
                    int bytesRead;
                    while ((bytesRead = in.read(buffer)) != -1) {
                        out.write(buffer, 0, bytesRead);
                        downloaded += bytesRead;
                        int pct = totalBytes > 0
                            ? (int) Math.min(100, Math.round((downloaded * 100.0) / totalBytes))
                            : -1;
                        if (pct != lastReportedPct && (pct < 0 || pct == 100 || pct - lastReportedPct >= 3)) {
                            lastReportedPct = pct;
                            JSObject prog = new JSObject();
                            prog.put("percent", pct);
                            notifyListeners("apkDownloadProgress", prog, false);
                        }
                    }
                    out.flush();
                }

                Uri apkUri = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", apkFile);
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(installIntent);

                JSObject ok = new JSObject();
                ok.put("status", "launched");
                call.resolve(ok);
            } catch (Exception e) {
                call.reject("Gagal mengunduh berkas pembaruan APK.", e);
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
        });
    }

    @PluginMethod
    public void setNativeThemeMode(PluginCall call) {
        Context ctx = getContext();
        String themeMode = call.getString("themeMode", "auto");
        WidgetStorage.setThemeMode(ctx, themeMode);
        if (getActivity() instanceof AppCompatActivity) {
            MainActivity.applyNavigationBarAppearance(
                (AppCompatActivity) getActivity(),
                WidgetStorage.isEffectiveDarkTheme(ctx)
            );
        }
        ShiftMonthlyWidgetProvider.refreshAllWidgets(ctx);
        call.resolve();
    }

    @PluginMethod
    public void setNativeGoldShiftEnabled(PluginCall call) {
        Context ctx = getContext();
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        WidgetStorage.setGoldShiftEnabled(ctx, enabled);
        ShiftMonthlyWidgetProvider.refreshAllWidgets(ctx);
        call.resolve();
    }

    @PluginMethod
    public void syncWidgetState(PluginCall call) {
        Context ctx = getContext();
        String nik = call.getString("nik", "");
        String personName = call.getString("personName", "");
        String groupLabel = call.getString("groupLabel", "");
        String roleLabel = call.getString("roleLabel", "");
        String themeMode = call.getString("themeMode", "auto");
        String lastSyncLabel = call.getString("lastSyncLabel", "");

        WidgetStorage.setThemeMode(ctx, themeMode);
        if (getActivity() instanceof AppCompatActivity) {
            MainActivity.applyNavigationBarAppearance(
                (AppCompatActivity) getActivity(),
                WidgetStorage.isEffectiveDarkTheme(ctx)
            );
        }
        if (call.getData().has("goldShiftEnabled")) {
            WidgetStorage.setGoldShiftEnabled(ctx, Boolean.TRUE.equals(call.getBoolean("goldShiftEnabled", false)));
        }
        WidgetStorage.setActiveProfile(ctx, nik, personName, groupLabel, roleLabel);
        WidgetStorage.setLastSyncLabel(ctx, lastSyncLabel);

        Set<String> readKeys = new HashSet<>();
        JSArray readKeysArray = call.getArray("readKeys");
        if (readKeysArray != null) {
            for (int i = 0; i < readKeysArray.length(); i++) {
                try {
                    String k = readKeysArray.getString(i);
                    if (k != null && !k.trim().isEmpty()) {
                        readKeys.add(k.trim());
                    }
                } catch (Exception ignored) {
                }
            }
        }
        WidgetStorage.setReadKeys(ctx, readKeys);

        Set<String> unreadDates = new HashSet<>();
        JSArray unreadDatesArray = call.getArray("unreadDates");
        if (unreadDatesArray != null) {
            for (int i = 0; i < unreadDatesArray.length(); i++) {
                try {
                    String d = unreadDatesArray.getString(i);
                    if (d != null && !d.trim().isEmpty()) {
                        unreadDates.add(d.trim());
                    }
                } catch (Exception ignored) {
                }
            }
        }

        JSArray holidaysArray = call.getArray("holidays");
        if (holidaysArray != null) {
            Set<String> holidayDates = new HashSet<>();
            for (int i = 0; i < holidaysArray.length(); i++) {
                try {
                    Object item = holidaysArray.get(i);
                    if (item instanceof JSONObject) {
                        JSONObject hObj = (JSONObject) item;
                        String dk = hObj.optString("dateKey", hObj.optString("date", "")).trim();
                        String hName = hObj.optString("name", hObj.optString("title", "")).trim();
                        if (dk.matches("^\\d{4}-\\d{2}-\\d{2}$")
                            && !hName.toLowerCase(java.util.Locale.US).contains("cuti bersama")) {
                            holidayDates.add(dk);
                        }
                    } else if (item != null) {
                        String dk = String.valueOf(item).trim();
                        if (dk.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
                            holidayDates.add(dk);
                        }
                    }
                } catch (Exception ignored) {
                }
            }
            WidgetStorage.mergeHolidaysByYear(ctx, holidayDates);
        }

        JSObject snapshots = call.getObject("snapshots");
        if (snapshots != null) {
            WidgetStorage.saveSnapshots(ctx, snapshots);
            WidgetStorage.setSyncing(ctx, false);
        }
        if (unreadDatesArray != null) {
            WidgetStorage.setUnreadDates(ctx, unreadDates);
        }

        synchronized (PENDING_LOCK) {
            lastWidgetRefreshAtMs = android.os.SystemClock.elapsedRealtime();
        }
        ShiftMonthlyWidgetProvider.refreshAllWidgets(ctx);
        call.resolve();
    }

    @PluginMethod
    public void refreshWidget(PluginCall call) {
        Context ctx = getContext();
        boolean force = Boolean.TRUE.equals(call.getBoolean("force", false));
        long now = android.os.SystemClock.elapsedRealtime();
        boolean shouldRefresh;
        synchronized (PENDING_LOCK) {
            shouldRefresh = force || (now - lastWidgetRefreshAtMs) >= WIDGET_REFRESH_COOLDOWN_MS;
            if (shouldRefresh) {
                lastWidgetRefreshAtMs = now;
            }
        }
        if (shouldRefresh) {
            ShiftMonthlyWidgetProvider.refreshAllWidgets(ctx);
        }
        JSObject res = new JSObject();
        res.put("refreshed", shouldRefresh);
        call.resolve(res);
    }

    @PluginMethod
    public void clearScheduleNotifications(PluginCall call) {
        int clearedCount = 0;
        try {
            Context ctx = getContext();
            if (ctx != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                NotificationManager manager =
                    (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                if (manager != null) {
                    StatusBarNotification[] active = manager.getActiveNotifications();
                    if (active != null) {
                        for (StatusBarNotification sbn : active) {
                            if (sbn == null) continue;
                            Notification notif = sbn.getNotification();
                            if (notif == null) continue;

                            String channelId = "";
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                String ch = notif.getChannelId();
                                if (ch != null) channelId = ch;
                            }

                            Bundle extras = notif.extras;
                            boolean hasLeadHours = extras != null && extras.containsKey("leadHours");
                            if (SHIFT_REMINDER_CHANNEL_ID.equals(channelId) || hasLeadHours) {
                                continue;
                            }

                            String tag = sbn.getTag() != null ? sbn.getTag().trim() : "";
                            boolean hasScheduleTag =
                                tag.startsWith("sync:") ||
                                tag.startsWith("myshift-shift-") ||
                                "myshift-schedule-alert".equals(tag) ||
                                tag.matches("^\\d{4}-\\d{2}-\\d{2}$");

                            boolean hasScheduleExtra = false;
                            if (extras != null) {
                                Object dkVal = extras.get("dateKey");
                                String dkStr = dkVal != null ? String.valueOf(dkVal).trim() : "";
                                hasScheduleExtra =
                                    extras.containsKey("dedupKey") ||
                                    extras.containsKey("notificationId") ||
                                    extras.containsKey("dates") ||
                                    extras.containsKey("openHistory") ||
                                    !dkStr.isEmpty();
                            }

                            boolean shouldCancel;
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                boolean isScheduleChannel = MainActivity.SCHEDULE_ALERT_CHANNEL_ID.equals(channelId);
                                boolean isImmediateTestNotif =
                                    sbn.getId() >= 699900 &&
                                    sbn.getId() <= 699999 &&
                                    !hasScheduleExtra &&
                                    !hasScheduleTag;
                                shouldCancel = isScheduleChannel && !isImmediateTestNotif;
                            } else {
                                boolean isH1IdRange = sbn.getId() >= 600000 && sbn.getId() <= 699989;
                                boolean hasFcmMsg = extras != null && extras.containsKey("gcm.message_id");
                                shouldCancel =
                                    !isH1IdRange &&
                                    (hasScheduleTag || hasScheduleExtra || hasFcmMsg || !tag.isEmpty());
                            }

                            if (shouldCancel) {
                                try {
                                    manager.cancel(sbn.getTag(), sbn.getId());
                                    clearedCount++;
                                } catch (Exception ignored) {
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {
        }
        JSObject res = new JSObject();
        res.put("clearedCount", clearedCount);
        call.resolve(res);
    }
}
