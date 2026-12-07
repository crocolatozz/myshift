package com.urea1b.myshift;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        createMyShiftNotificationChannels();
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

        NotificationChannel scheduleUpdateChannel = new NotificationChannel(
            "myshift-schedule-updates",
            "Info Perubahan Jadwal",
            NotificationManager.IMPORTANCE_HIGH
        );
        scheduleUpdateChannel.setDescription("Kabar langsung saat jadwal shift Anda berubah.");
        scheduleUpdateChannel.enableVibration(true);
        manager.createNotificationChannel(scheduleUpdateChannel);
    }
}
