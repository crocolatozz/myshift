package com.urea1b.myshift;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.webkit.WebView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.urea1b.myshift.widget.ShiftMonthlyWidgetProvider;
import com.urea1b.myshift.widget.ShiftWidgetSyncWorker;
import com.urea1b.myshift.widget.WidgetStorage;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    public static final String SCHEDULE_ALERT_CHANNEL_ID = "myshift_schedule_alerts";

    private WindowInsetsCompat latestDispatchedInsets = null;
    private boolean insetDispatchScheduled = false;
    private View observedInsetView = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MyShiftNativePlugin.class);
        super.onCreate(savedInstanceState);
        createScheduleAlertChannel();
        handleNotificationIntent(getIntent(), false);
        ShiftWidgetSyncWorker.schedulePeriodic(this);
        attachSystemInsetsObserver();
        applyNavigationBarAppearance(this, WidgetStorage.isEffectiveDarkTheme(this));
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleNotificationIntent(intent, true);
    }

    @Override
    public void onResume() {
        super.onResume();
        ShiftMonthlyWidgetProvider.refreshAllWidgets(this);
        requestSystemInsetsRefresh();
        applyNavigationBarAppearance(this, WidgetStorage.isEffectiveDarkTheme(this));
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        ShiftMonthlyWidgetProvider.refreshAllWidgets(this);
        requestSystemInsetsRefresh();
        applyNavigationBarAppearance(this, WidgetStorage.isEffectiveDarkTheme(this));
    }

    public static void applyNavigationBarAppearance(AppCompatActivity activity, boolean isDarkTheme) {
        if (activity == null) {
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                Window window = activity.getWindow();
                if (window == null) {
                    return;
                }
                View decorView = window.getDecorView();
                WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decorView);
                if (controller != null) {
                    controller.setAppearanceLightNavigationBars(!isDarkTheme);
                }
            } catch (Exception ignored) {
            }
        });
    }

    public void requestSystemInsetsRefresh() {
        View target = resolveInsetTargetView();
        if (target == null) {
            return;
        }
        try {
            ViewCompat.requestApplyInsets(target);
        } catch (Exception ignored) {
        }
        scheduleSystemInsetsDispatch();
    }

    private View resolveInsetTargetView() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            return getBridge().getWebView();
        }
        return findViewById(android.R.id.content);
    }

    private void attachSystemInsetsObserver() {
        View target = resolveInsetTargetView();
        if (target == null || target == observedInsetView) {
            return;
        }
        observedInsetView = target;

        ViewCompat.setOnApplyWindowInsetsListener(target, (view, windowInsets) -> {
            latestDispatchedInsets = windowInsets;
            scheduleSystemInsetsDispatch();
            return ViewCompat.onApplyWindowInsets(view, windowInsets);
        });

        target.addOnLayoutChangeListener((v, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom) -> {
            if (bottom != oldBottom || top != oldTop || right != oldRight || left != oldLeft) {
                scheduleSystemInsetsDispatch();
            }
        });

        requestSystemInsetsRefresh();
    }

    private void scheduleSystemInsetsDispatch() {
        View target = observedInsetView != null ? observedInsetView : resolveInsetTargetView();
        if (target == null || insetDispatchScheduled) {
            return;
        }
        insetDispatchScheduled = true;
        target.post(() -> {
            insetDispatchScheduled = false;
            computeAndDispatchSystemInsets();
        });
    }

    private int readSystemNavigationMode() {
        try {
            return Settings.Secure.getInt(getContentResolver(), "navigation_mode", -1);
        } catch (Exception ignored) {
            return -1;
        }
    }

    private void computeAndDispatchSystemInsets() {
        try {
            View target = observedInsetView != null ? observedInsetView : resolveInsetTargetView();
            Window window = getWindow();
            if (target == null || window == null) {
                return;
            }
            View decorView = window.getDecorView();
            if (decorView == null || decorView.getHeight() <= 0 || target.getHeight() <= 0) {
                return;
            }

            WindowInsetsCompat rootInsets = ViewCompat.getRootWindowInsets(target);
            WindowInsetsCompat dispatched = latestDispatchedInsets != null ? latestDispatchedInsets : rootInsets;
            if (dispatched == null) {
                return;
            }
            if (rootInsets == null) {
                rootInsets = dispatched;
            }

            float density = Math.max(1f, getResources().getDisplayMetrics().density);
            int sysNavMode = readSystemNavigationMode();

            Insets rootTappable = rootInsets.getInsets(WindowInsetsCompat.Type.tappableElement());
            Insets rootNavBars = rootInsets.getInsets(WindowInsetsCompat.Type.navigationBars());
            Insets dispTappable = dispatched.getInsets(WindowInsetsCompat.Type.tappableElement());
            Insets dispNavBars = dispatched.getInsets(WindowInsetsCompat.Type.navigationBars());
            Insets dispIme = dispatched.getInsets(WindowInsetsCompat.Type.ime());

            int rawTappableBottomPx = Math.max(0, rootTappable.bottom);
            int rawNavBarBottomPx = Math.max(0, rootNavBars.bottom);
            int dispTappableBottomPx = Math.max(0, dispTappable.bottom);
            int dispNavBarBottomPx = Math.max(0, dispNavBars.bottom);
            int rawImeBottomPx = Math.max(0, dispIme.bottom);

            boolean imeVisible =
                dispatched.isVisible(WindowInsetsCompat.Type.ime()) ||
                rawImeBottomPx > Math.round(80f * density);

            boolean isExplicitGestureMode = sysNavMode == 2;
            boolean hasTappableBottomBar = rawTappableBottomPx > 0 && dispTappableBottomPx > 0;
            boolean hasTallFallbackNavBar =
                !isExplicitGestureMode &&
                rawNavBarBottomPx >= Math.round(32f * density) &&
                dispNavBarBottomPx >= Math.round(32f * density);

            boolean isThreeButtonNav = !isExplicitGestureMode && (hasTappableBottomBar || hasTallFallbackNavBar);

            int[] loc = new int[2];
            target.getLocationInWindow(loc);
            int targetBottomInWindow = loc[1] + target.getHeight() - target.getPaddingBottom();
            int spaceBelowTarget = Math.max(0, decorView.getHeight() - targetBottomInWindow);

            int unconsumedBottomPx = 0;
            if (isThreeButtonNav && !imeVisible) {
                int rootThreeBtnPx = hasTappableBottomBar
                    ? Math.max(rawTappableBottomPx, rawNavBarBottomPx)
                    : rawNavBarBottomPx;
                int dispThreeBtnPx = hasTappableBottomBar
                    ? Math.max(dispTappableBottomPx, dispNavBarBottomPx)
                    : dispNavBarBottomPx;
                int geometricOverlapPx = Math.max(0, rootThreeBtnPx - spaceBelowTarget);
                unconsumedBottomPx = Math.max(0, Math.min(dispThreeBtnPx, geometricOverlapPx));
            }

            int bottomInsetCssPx = unconsumedBottomPx > 0 ? Math.round(unconsumedBottomPx / density) : 0;
            int tappableCssPx = rawTappableBottomPx > 0 ? Math.round(rawTappableBottomPx / density) : 0;
            int navBarCssPx = rawNavBarBottomPx > 0 ? Math.round(rawNavBarBottomPx / density) : 0;
            String navMode = isThreeButtonNav ? "3button" : "gesture";

            MyShiftNativePlugin.updateSystemInsetsSnapshot(
                navMode,
                bottomInsetCssPx,
                tappableCssPx,
                navBarCssPx,
                imeVisible
            );
        } catch (Exception ignored) {
        }
    }

    private void createScheduleAlertChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }
        try {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) {
                return;
            }
            NotificationChannel existing = manager.getNotificationChannel(SCHEDULE_ALERT_CHANNEL_ID);
            if (existing == null) {
                NotificationChannel channel = new NotificationChannel(
                    SCHEDULE_ALERT_CHANNEL_ID,
                    "Info Perubahan Jadwal",
                    NotificationManager.IMPORTANCE_HIGH
                );
                channel.setDescription("Notifikasi real-time saat ada perubahan jadwal shift.");
                channel.enableVibration(true);
                manager.createNotificationChannel(channel);
            }
        } catch (Exception ignored) {
        }
    }

    private void handleNotificationIntent(Intent intent, boolean notifyRunningPlugin) {
        if (intent == null) {
            return;
        }
        Bundle extras = intent.getExtras();
        Uri dataUri = intent.getData();
        boolean hasExtras = extras != null && !extras.isEmpty();
        boolean hasDataQuery = dataUri != null && dataUri.getQuery() != null && !dataUri.getQuery().isEmpty();
        if (!hasExtras && !hasDataQuery) {
            return;
        }
        try {
            String[] keys = new String[] {
                "openDate", "dateKey", "date", "dates", "openHistory",
                "period", "count", "nik", "dedupKey", "nid", "notificationId", "link"
            };
            JSONObject payload = new JSONObject();
            boolean hasRoutingField = false;
            for (String key : keys) {
                String str = "";
                if (hasDataQuery) {
                    String qVal = dataUri.getQueryParameter(key);
                    if (qVal != null) {
                        str = qVal.trim();
                    }
                }
                if (hasExtras && extras.containsKey(key)) {
                    Object val = extras.get(key);
                    if (val != null) {
                        String extraStr = String.valueOf(val).trim();
                        if (!extraStr.isEmpty()) {
                            str = extraStr;
                        }
                    }
                }
                if (!str.isEmpty()) {
                    payload.put(key, str);
                    if ("openDate".equals(key) || "dateKey".equals(key) || "date".equals(key) ||
                        "dates".equals(key) || "openHistory".equals(key) || "period".equals(key) ||
                        "nid".equals(key) || "notificationId".equals(key)) {
                        hasRoutingField = true;
                    }
                }
            }
            if (!hasRoutingField) {
                return;
            }
            MyShiftNativePlugin.handleIncomingNotificationPayload(payload, notifyRunningPlugin);
        } catch (Exception ignored) {
        }
    }
}
