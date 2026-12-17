package com.urea1b.myshift;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.database.ContentObserver;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.View;
import android.view.ViewTreeObserver;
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
    private ViewTreeObserver.OnGlobalLayoutListener decorGlobalLayoutListener = null;
    private ContentObserver navModeContentObserver = null;
    private final Handler insetHandler = new Handler(Looper.getMainLooper());
    private final Runnable delayedInsetRefreshRunnable = () -> computeAndDispatchSystemInsets(true);

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MyShiftNativePlugin.class);
        super.onCreate(savedInstanceState);
        createScheduleAlertChannel();
        handleNotificationIntent(getIntent(), false);
        ShiftWidgetSyncWorker.schedulePeriodic(this);
        attachSystemInsetsObserver();
        registerNavigationModeObserver();
        applyNavigationBarAppearance(this, WidgetStorage.isEffectiveDarkTheme(this));
    }

    @Override
    public void onDestroy() {
        unregisterNavigationModeObserver();
        insetHandler.removeCallbacks(delayedInsetRefreshRunnable);
        detachDecorLayoutObserver();
        super.onDestroy();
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
        attachSystemInsetsObserver();
        ShiftMonthlyWidgetProvider.refreshAllWidgets(this);
        requestSystemInsetsRefreshWithFollowUps(true);
        applyNavigationBarAppearance(this, WidgetStorage.isEffectiveDarkTheme(this));
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            requestSystemInsetsRefreshWithFollowUps(true);
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        ShiftMonthlyWidgetProvider.refreshAllWidgets(this);
        requestSystemInsetsRefreshWithFollowUps(true);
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
        requestSystemInsetsRefreshWithFollowUps(false);
    }

    private void requestSystemInsetsRefreshWithFollowUps(boolean forcePush) {
        View target = resolveInsetTargetView();
        if (target == null) {
            return;
        }
        try {
            ViewCompat.requestApplyInsets(target);
        } catch (Exception ignored) {
        }
        scheduleSystemInsetsDispatch(forcePush);
        insetHandler.removeCallbacks(delayedInsetRefreshRunnable);
        insetHandler.postDelayed(delayedInsetRefreshRunnable, 120L);
        insetHandler.postDelayed(delayedInsetRefreshRunnable, 340L);
    }

    public void computeSystemInsetsSync() {
        computeAndDispatchSystemInsets(false);
    }

    private View resolveInsetTargetView() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            return getBridge().getWebView();
        }
        return findViewById(android.R.id.content);
    }

    private void registerNavigationModeObserver() {
        if (navModeContentObserver != null) {
            return;
        }
        try {
            Uri navUri = Settings.Secure.getUriFor("navigation_mode");
            if (navUri == null) {
                return;
            }
            navModeContentObserver = new ContentObserver(insetHandler) {
                @Override
                public void onChange(boolean selfChange) {
                    super.onChange(selfChange);
                    requestSystemInsetsRefreshWithFollowUps(true);
                }
            };
            getContentResolver().registerContentObserver(navUri, false, navModeContentObserver);
        } catch (Exception ignored) {
            navModeContentObserver = null;
        }
    }

    private void unregisterNavigationModeObserver() {
        if (navModeContentObserver == null) {
            return;
        }
        try {
            getContentResolver().unregisterContentObserver(navModeContentObserver);
        } catch (Exception ignored) {
        } finally {
            navModeContentObserver = null;
        }
    }

    private void detachDecorLayoutObserver() {
        if (decorGlobalLayoutListener == null) {
            return;
        }
        try {
            Window window = getWindow();
            View decorView = window != null ? window.getDecorView() : null;
            if (decorView != null && decorView.getViewTreeObserver().isAlive()) {
                decorView.getViewTreeObserver().removeOnGlobalLayoutListener(decorGlobalLayoutListener);
            }
        } catch (Exception ignored) {
        } finally {
            decorGlobalLayoutListener = null;
        }
    }

    private void attachSystemInsetsObserver() {
        View target = resolveInsetTargetView();
        if (target == null) {
            return;
        }
        if (target != observedInsetView) {
            observedInsetView = target;

            ViewCompat.setOnApplyWindowInsetsListener(target, (view, windowInsets) -> {
                latestDispatchedInsets = windowInsets;
                scheduleSystemInsetsDispatch(false);
                return ViewCompat.onApplyWindowInsets(view, windowInsets);
            });

            target.addOnLayoutChangeListener((v, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom) -> {
                if (bottom != oldBottom || top != oldTop || right != oldRight || left != oldLeft) {
                    scheduleSystemInsetsDispatch(false);
                }
            });
        }

        if (decorGlobalLayoutListener == null) {
            try {
                Window window = getWindow();
                View decorView = window != null ? window.getDecorView() : null;
                if (decorView != null && decorView.getViewTreeObserver().isAlive()) {
                    decorGlobalLayoutListener = () -> scheduleSystemInsetsDispatch(false);
                    decorView.getViewTreeObserver().addOnGlobalLayoutListener(decorGlobalLayoutListener);
                }
            } catch (Exception ignored) {
            }
        }

        requestSystemInsetsRefreshWithFollowUps(true);
    }

    private void scheduleSystemInsetsDispatch(boolean forcePush) {
        View target = observedInsetView != null ? observedInsetView : resolveInsetTargetView();
        if (target == null) {
            return;
        }
        if (insetDispatchScheduled && !forcePush) {
            return;
        }
        insetDispatchScheduled = true;
        target.post(() -> {
            insetDispatchScheduled = false;
            computeAndDispatchSystemInsets(forcePush);
        });
    }

    private int readSystemNavigationMode() {
        try {
            return Settings.Secure.getInt(getContentResolver(), "navigation_mode", -1);
        } catch (Exception ignored) {
            return -1;
        }
    }

    private void computeAndDispatchSystemInsets(boolean forcePush) {
        try {
            View target = resolveInsetTargetView();
            Window window = getWindow();
            if (target == null || window == null) {
                return;
            }
            if (target != observedInsetView) {
                attachSystemInsetsObserver();
            }
            View decorView = window.getDecorView();
            if (decorView == null || decorView.getHeight() <= 0 || target.getHeight() <= 0) {
                return;
            }

            WindowInsetsCompat decorRootInsets = ViewCompat.getRootWindowInsets(decorView);
            WindowInsetsCompat targetRootInsets = ViewCompat.getRootWindowInsets(target);
            WindowInsetsCompat rootInsets = decorRootInsets != null ? decorRootInsets : targetRootInsets;
            WindowInsetsCompat dispatched = latestDispatchedInsets != null ? latestDispatchedInsets : rootInsets;
            if (rootInsets == null) {
                rootInsets = dispatched;
            }
            if (rootInsets == null) {
                return;
            }
            if (dispatched == null) {
                dispatched = rootInsets;
            }

            float density = Math.max(1f, getResources().getDisplayMetrics().density);
            int sysNavMode = readSystemNavigationMode();

            Insets rootTappable = rootInsets.getInsets(WindowInsetsCompat.Type.tappableElement());
            Insets rootNavBars = rootInsets.getInsets(WindowInsetsCompat.Type.navigationBars());
            Insets rootIme = rootInsets.getInsets(WindowInsetsCompat.Type.ime());
            Insets dispIme = dispatched.getInsets(WindowInsetsCompat.Type.ime());

            int rawTappableBottomPx = Math.max(0, rootTappable.bottom);
            int rawNavBarBottomPx = Math.max(0, rootNavBars.bottom);
            int rawImeBottomPx = Math.max(Math.max(0, rootIme.bottom), Math.max(0, dispIme.bottom));

            boolean imeVisible =
                rootInsets.isVisible(WindowInsetsCompat.Type.ime()) ||
                dispatched.isVisible(WindowInsetsCompat.Type.ime()) ||
                rawImeBottomPx > Math.round(80f * density);

            boolean isExplicitGestureMode = sysNavMode == 2;
            boolean hasTappableBottomBar = rawTappableBottomPx > 0;
            boolean hasTallFallbackNavBar =
                !isExplicitGestureMode &&
                rawNavBarBottomPx >= Math.round(32f * density);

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
                unconsumedBottomPx = Math.max(0, rootThreeBtnPx - spaceBelowTarget);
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
                imeVisible,
                forcePush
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
