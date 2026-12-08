package com.urea1b.myshift;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.urea1b.myshift.widget.ShiftMonthlyWidgetProvider;
import com.urea1b.myshift.widget.ShiftWidgetSyncWorker;
import com.urea1b.myshift.widget.WidgetStorage;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONArray;
import org.json.JSONObject;

@CapacitorPlugin(name = "MyShiftNative")
public class MyShiftNativePlugin extends Plugin {
    private static final Object LOCK = new Object();
    private static JSObject pendingNotificationPayload = null;
    private static MyShiftNativePlugin activeInstance = null;

    private static final int MAX_REDIRECTS = 6;
    private static final long MIN_APK_BYTES = 100L * 1024L;
    private final ExecutorService downloadExecutor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean isDownloadingApk = new AtomicBoolean(false);

    @Override
    public void load() {
        super.load();
        synchronized (LOCK) {
            activeInstance = this;
        }
    }

    @Override
    protected void handleOnDestroy() {
        synchronized (LOCK) {
            if (activeInstance == this) {
                activeInstance = null;
            }
        }
        downloadExecutor.shutdownNow();
        super.handleOnDestroy();
    }

    public static void handleLaunchIntent(Intent intent) {
        JSObject payload = extractNotificationPayload(intent);
        if (payload == null) {
            return;
        }

        MyShiftNativePlugin instanceToNotify;
        synchronized (LOCK) {
            pendingNotificationPayload = payload;
            instanceToNotify = activeInstance;
        }

        if (instanceToNotify != null) {
            instanceToNotify.emitNativeNotificationTap(payload);
        }
    }

    private void emitNativeNotificationTap(JSObject payload) {
        if (payload == null) {
            return;
        }
        if (hasListeners("nativeNotificationTap")) {
            synchronized (LOCK) {
                pendingNotificationPayload = null;
            }
            notifyListeners("nativeNotificationTap", payload, true);
        }
    }

    private static JSObject extractNotificationPayload(Intent intent) {
        if (intent == null) {
            return null;
        }
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) {
            return null;
        }
        Bundle extras = intent.getExtras();
        if (extras == null || extras.isEmpty()) {
            return null;
        }

        String[] keys = new String[] {
            "nik",
            "period",
            "date",
            "dateKey",
            "dates",
            "count",
            "notificationId",
            "dedupKey",
            "openHistory",
            "openDate",
            "type",
            "link"
        };

        boolean hasShiftTargetKey = false;
        JSObject payload = new JSObject();
        for (String key : keys) {
            if (!extras.containsKey(key)) {
                continue;
            }
            Object raw = extras.get(key);
            if (raw == null) {
                continue;
            }
            String value = String.valueOf(raw).trim();
            if (value.isEmpty()) {
                continue;
            }
            payload.put(key, value);
            if (
                "date".equals(key) ||
                "dateKey".equals(key) ||
                "dates".equals(key) ||
                "openDate".equals(key) ||
                "openHistory".equals(key) ||
                "dedupKey".equals(key) ||
                "notificationId".equals(key)
            ) {
                hasShiftTargetKey = true;
            }
        }

        if (!hasShiftTargetKey) {
            return null;
        }
        return payload;
    }

    @PluginMethod
    public void consumePendingNotificationLaunch(PluginCall call) {
        JSObject payload;
        synchronized (LOCK) {
            payload = pendingNotificationPayload;
            pendingNotificationPayload = null;
        }
        JSObject result = new JSObject();
        if (payload != null) {
            result.put("hasPayload", true);
            result.put("payload", payload);
        } else {
            result.put("hasPayload", false);
        }
        call.resolve(result);
    }

    @PluginMethod
    public void getAppVersionInfo(PluginCall call) {
        try {
            Context context = getContext();
            PackageManager pm = context.getPackageManager();
            String pkgName = context.getPackageName();
            PackageInfo info = pm.getPackageInfo(pkgName, 0);
            long versionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? info.getLongVersionCode()
                : info.versionCode;
            JSObject result = new JSObject();
            result.put("packageName", pkgName);
            result.put("versionName", info.versionName != null ? info.versionName : "0.7.5");
            result.put("versionCode", versionCode);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Gagal membaca versi aplikasi Android.", e);
        }
    }

    @PluginMethod
    public void setNativeThemeMode(PluginCall call) {
        try {
            Context context = getContext();
            String themeMode = call.getString("themeMode", "auto");
            WidgetStorage.setThemeMode(context, themeMode);
            ShiftMonthlyWidgetProvider.refreshAllWidgets(context);
            JSObject result = new JSObject();
            result.put("themeMode", WidgetStorage.getThemeMode(context));
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Gagal memperbarui tema widget.", e);
        }
    }

    @PluginMethod
    public void syncWidgetState(PluginCall call) {
        try {
            Context context = getContext();
            String nik = call.getString("nik", "");
            String personName = call.getString("personName", "");
            String groupLabel = call.getString("groupLabel", "");
            String roleLabel = call.getString("roleLabel", "");
            String themeMode = call.getString("themeMode", "");
            String lastSyncLabel = call.getString("lastSyncLabel", "");

            if (!themeMode.isEmpty()) {
                WidgetStorage.setThemeMode(context, themeMode);
            }
            WidgetStorage.setActiveProfile(context, nik, personName, groupLabel, roleLabel);
            if (!lastSyncLabel.isEmpty()) {
                WidgetStorage.setLastSyncLabel(context, lastSyncLabel);
            }

            Map<String, JSONObject> updates = new HashMap<>();
            JSObject snapshotsObj = call.getObject("snapshots");
            if (snapshotsObj != null) {
                Iterator<String> keys = snapshotsObj.keys();
                while (keys.hasNext()) {
                    String periodKey = keys.next();
                    JSONObject item = snapshotsObj.optJSONObject(periodKey);
                    if (periodKey != null && periodKey.matches("^\\d{4}-\\d{2}$") && item != null) {
                        updates.put(periodKey, new JSONObject(item.toString()));
                    }
                }
            } else {
                String period = call.getString("period", "");
                JSObject snapshot = call.getObject("snapshot");
                if (period != null && period.matches("^\\d{4}-\\d{2}$") && snapshot != null) {
                    updates.put(period, new JSONObject(snapshot.toString()));
                } else {
                    JSONArray daysArr = call.getArray("days");
                    if (period != null && period.matches("^\\d{4}-\\d{2}$") && daysArr != null) {
                        JSONObject single = new JSONObject();
                        single.put("period", period);
                        single.put("published", call.getBoolean("published", true));
                        single.put("group", groupLabel);
                        single.put("roleLabel", roleLabel);
                        single.put("updatedAt", lastSyncLabel);
                        single.put("days", new JSONArray(daysArr.toString()));
                        updates.put(period, single);
                    }
                }
            }

            if (!updates.isEmpty()) {
                WidgetStorage.mergePeriodSnapshots(context, updates);
            }
            if (nik != null && !nik.trim().isEmpty()) {
                ShiftWidgetSyncWorker.schedulePeriodic(context);
            }
            ShiftMonthlyWidgetProvider.refreshAllWidgets(context);

            JSObject result = new JSObject();
            result.put("syncedPeriods", updates.size());
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Gagal menyinkronkan data widget.", e);
        }
    }

    @PluginMethod
    public void getDeviceNotificationDiagnostics(PluginCall call) {
        try {
            Context context = getContext();
            String pkgName = context.getPackageName();
            boolean notificationsEnabled = NotificationManagerCompat.from(context).areNotificationsEnabled();

            boolean ignoringBattery = true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PowerManager powerManager = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
                if (powerManager != null) {
                    ignoringBattery = powerManager.isIgnoringBatteryOptimizations(pkgName);
                }
            }

            boolean canRequestInstalls = Build.VERSION.SDK_INT < Build.VERSION_CODES.O ||
                context.getPackageManager().canRequestPackageInstalls();

            JSObject result = new JSObject();
            result.put("areNotificationsEnabled", notificationsEnabled);
            result.put("ignoringBatteryOptimizations", ignoringBattery);
            result.put("canRequestPackageInstalls", canRequestInstalls);
            result.put("manufacturer", Build.MANUFACTURER != null ? Build.MANUFACTURER : "");
            result.put("sdkInt", Build.VERSION.SDK_INT);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Gagal memeriksa diagnostik notifikasi perangkat.", e);
        }
    }

    @PluginMethod
    public void openAppNotificationSettings(PluginCall call) {
        try {
            Context context = getContext();
            Intent intent = new Intent();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                intent.setAction(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                intent.putExtra(Settings.EXTRA_APP_PACKAGE, context.getPackageName());
            } else {
                intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.parse("package:" + context.getPackageName()));
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startSettingsActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal membuka setelan notifikasi.", e);
        }
    }

    @PluginMethod
    public void openBatteryOptimizationSettings(PluginCall call) {
        try {
            Context context = getContext();
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            } else {
                intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.parse("package:" + context.getPackageName()));
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startSettingsActivity(intent);
            call.resolve();
        } catch (Exception e) {
            try {
                Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                fallback.setData(Uri.parse("package:" + getContext().getPackageName()));
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startSettingsActivity(fallback);
                call.resolve();
            } catch (Exception fallbackErr) {
                call.reject("Gagal membuka setelan baterai.", fallbackErr);
            }
        }
    }

    @PluginMethod
    public void openUnknownAppSourcesSettings(PluginCall call) {
        try {
            Context context = getContext();
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                intent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + context.getPackageName())
                );
            } else {
                intent = new Intent(Settings.ACTION_SECURITY_SETTINGS);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startSettingsActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal membuka izin instalasi aplikasi.", e);
        }
    }

    @PluginMethod
    public void downloadAndInstallApk(PluginCall call) {
        String rawUrl = call.getString("url", "");
        if (!isAllowedApkUrl(rawUrl)) {
            call.reject("URL unduhan APK tidak diizinkan.");
            return;
        }

        Context context = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            !context.getPackageManager().canRequestPackageInstalls()) {
            JSObject needsPerm = new JSObject();
            needsPerm.put("status", "needs_permission");
            call.resolve(needsPerm);
            return;
        }

        if (isDownloadingApk.getAndSet(true)) {
            call.reject("Proses unduhan pembaruan APK sedang berjalan.");
            return;
        }

        downloadExecutor.execute(() -> {
            HttpURLConnection conn = null;
            File tempFile = null;
            try {
                File apkDir = new File(context.getCacheDir(), "apk-updates");
                if (!apkDir.exists() && !apkDir.mkdirs()) {
                    throw new IllegalStateException("Tidak dapat membuat direktori cache APK.");
                }
                tempFile = new File(apkDir, "myShift-update.apk.part");
                File targetFile = new File(apkDir, "myShift-update.apk");
                if (tempFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    tempFile.delete();
                }

                conn = openFollowedConnection(rawUrl);
                int status = conn.getResponseCode();
                if (status != HttpURLConnection.HTTP_OK) {
                    throw new IllegalStateException("Server mengembalikan status HTTP " + status);
                }

                long totalBytes = conn.getContentLengthLong();
                long downloadedBytes = 0L;
                int lastEmittedPercent = -1;

                try (
                    InputStream input = new BufferedInputStream(conn.getInputStream());
                    FileOutputStream output = new FileOutputStream(tempFile, false)
                ) {
                    byte[] buffer = new byte[16 * 1024];
                    int bytesRead;
                    while ((bytesRead = input.read(buffer)) != -1) {
                        output.write(buffer, 0, bytesRead);
                        downloadedBytes += bytesRead;

                        int percent = totalBytes > 0
                            ? (int) Math.min(100L, Math.round((downloadedBytes * 100.0) / totalBytes))
                            : -1;
                        if (percent != lastEmittedPercent && (percent < 0 || percent == 100 || percent - lastEmittedPercent >= 2)) {
                            lastEmittedPercent = percent >= 0 ? percent : lastEmittedPercent;
                            JSObject progressEvent = new JSObject();
                            progressEvent.put("percent", percent);
                            progressEvent.put("downloadedBytes", downloadedBytes);
                            progressEvent.put("totalBytes", totalBytes);
                            notifyListeners("apkDownloadProgress", progressEvent, false);
                        }
                    }
                    output.flush();
                }

                if (downloadedBytes < MIN_APK_BYTES || !hasZipMagicHeader(tempFile)) {
                    throw new IllegalStateException("Berkas APK yang diunduh tidak valid atau terpotong.");
                }

                if (targetFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    targetFile.delete();
                }
                if (!tempFile.renameTo(targetFile)) {
                    throw new IllegalStateException("Gagal menyimpan berkas APK untuk instalasi.");
                }

                Uri apkUri = FileProvider.getUriForFile(
                    context,
                    context.getPackageName() + ".fileprovider",
                    targetFile
                );
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

                startSettingsActivity(installIntent);

                JSObject done = new JSObject();
                done.put("status", "installer_launched");
                done.put("fileSize", downloadedBytes);
                call.resolve(done);
            } catch (Exception e) {
                if (tempFile != null && tempFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    tempFile.delete();
                }
                call.reject("Gagal mengunduh atau membuka installer APK: " + e.getMessage(), e);
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
                isDownloadingApk.set(false);
            }
        });
    }

    private void startSettingsActivity(Intent intent) {
        Activity activity = getActivity();
        if (activity != null && !activity.isFinishing()) {
            activity.runOnUiThread(() -> activity.startActivity(intent));
        } else {
            getContext().startActivity(intent);
        }
    }

    private static HttpURLConnection openFollowedConnection(String startUrl) throws Exception {
        String currentUrl = startUrl;
        for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
            if (!isAllowedDownloadHost(currentUrl)) {
                throw new SecurityException("Redirect URL tidak diizinkan.");
            }
            HttpURLConnection conn = (HttpURLConnection) new URL(currentUrl).openConnection();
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
                if (location == null || location.trim().isEmpty()) {
                    throw new IllegalStateException("Redirect kosong saat mengunduh APK.");
                }
                URL resolved = new URL(new URL(currentUrl), location.trim());
                currentUrl = resolved.toString();
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Terlalu banyak pengalihan URL saat mengunduh APK.");
    }

    private static boolean isAllowedApkUrl(String url) {
        if (url == null) return false;
        String trimmed = url.trim();
        return trimmed.startsWith("https://github.com/crocolatozz/myshift/releases/");
    }

    private static boolean isAllowedDownloadHost(String url) {
        try {
            URL parsed = new URL(url);
            if (!"https".equalsIgnoreCase(parsed.getProtocol())) {
                return false;
            }
            String host = parsed.getHost() != null ? parsed.getHost().toLowerCase(Locale.ROOT) : "";
            return "github.com".equals(host) ||
                "crocolatozz.github.io".equals(host) ||
                host.endsWith(".githubusercontent.com");
        } catch (Exception e) {
            return false;
        }
    }

    private static boolean hasZipMagicHeader(File file) {
        try (FileInputStream fis = new FileInputStream(file)) {
            int b1 = fis.read();
            int b2 = fis.read();
            return b1 == 0x50 && b2 == 0x4B;
        } catch (Exception e) {
            return false;
        }
    }
}
