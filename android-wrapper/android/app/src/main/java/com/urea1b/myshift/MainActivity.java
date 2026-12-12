package com.urea1b.myshift;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.urea1b.myshift.widget.ShiftMonthlyWidgetProvider;
import com.urea1b.myshift.widget.ShiftWidgetSyncWorker;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    public static final String SCHEDULE_ALERT_CHANNEL_ID = "myshift_schedule_alerts";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MyShiftNativePlugin.class);
        super.onCreate(savedInstanceState);
        createScheduleAlertChannel();
        handleNotificationIntent(getIntent(), false);
        ShiftWidgetSyncWorker.schedulePeriodic(this);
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
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        ShiftMonthlyWidgetProvider.refreshAllWidgets(this);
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
