package com.urea1b.myshift;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Bundle;
import androidx.annotation.NonNull;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;
import com.urea1b.myshift.widget.ShiftMonthlyWidgetProvider;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(MyShiftNativePlugin.class);
        super.onCreate(savedInstanceState);
        createMyShiftNotificationChannels();
        MyShiftNativePlugin.handleLaunchIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        MyShiftNativePlugin.handleLaunchIntent(intent);
    }

    @Override
    public void onConfigurationChanged(@NonNull Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        ShiftMonthlyWidgetProvider.refreshAllWidgets(this);
    }

    private void createMyShiftNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) {
            return;
        }

        NotificationChannel shiftReminderChannel = new NotificationChannel(
            "myshift-shift-reminders",
            "Pengingat Jadwal Shift",
            NotificationManager.IMPORTANCE_HIGH
        );
        shiftReminderChannel.setDescription("Pengingat masuk shift 12 jam dan 8 jam sebelumnya.");
        shiftReminderChannel.enableVibration(true);
        manager.createNotificationChannel(shiftReminderChannel);

        NotificationChannel scheduleAlertsChannel = new NotificationChannel(
            "myshift_schedule_alerts",
            "Perubahan Jadwal Shift",
            NotificationManager.IMPORTANCE_HIGH
        );
        scheduleAlertsChannel.setDescription("Notifikasi real-time saat jadwal shift Urea 1B berubah.");
        scheduleAlertsChannel.enableVibration(true);
        manager.createNotificationChannel(scheduleAlertsChannel);
    }
}
