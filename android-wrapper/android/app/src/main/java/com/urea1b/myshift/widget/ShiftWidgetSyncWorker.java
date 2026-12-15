package com.urea1b.myshift.widget;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

public class ShiftWidgetSyncWorker extends Worker {
    public static final String WORK_NAME_PERIODIC = "myshift_widget_periodic_sync";
    public static final String WORK_NAME_IMMEDIATE = "myshift_widget_immediate_sync";
    public static final String WORK_NAME_DEBOUNCED = "myshift_widget_debounced_sync";

    private static final String GAS_ENDPOINT_URL =
        "https://script.google.com/macros/s/AKfycbxOybgIwSwBz40npJBGMeWf3Ykv1LRjkWgTg85h52OXj_xYW5kp3L-FeiEDvmqgA3F9XQ/exec";
    private static final int MAX_REDIRECTS = 5;
    private static final long AUTO_SYNC_COOLDOWN_MS = 60_000L;

    public ShiftWidgetSyncWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    public static void schedulePeriodic(Context context) {
        try {
            Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();
            PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(
                ShiftWidgetSyncWorker.class,
                6,
                TimeUnit.HOURS
            )
                .setConstraints(constraints)
                .build();
            WorkManager.getInstance(context.getApplicationContext()).enqueueUniquePeriodicWork(
                WORK_NAME_PERIODIC,
                ExistingPeriodicWorkPolicy.KEEP,
                request
            );
        } catch (Exception ignored) {
        }
    }

    public static void cancelPeriodic(Context context) {
        try {
            WorkManager.getInstance(context.getApplicationContext()).cancelUniqueWork(WORK_NAME_PERIODIC);
        } catch (Exception ignored) {
        }
    }

    public static void enqueueImmediate(Context context) {
        if (context == null) {
            return;
        }
        try {
            Context appCtx = context.getApplicationContext();
            if (!WidgetStorage.getActiveNik(appCtx).isEmpty()) {
                WidgetStorage.setSyncing(appCtx, true);
                int[] viewPeriod = WidgetStorage.getViewPeriod(appCtx);
                if (WidgetStorage.getPeriodSnapshot(appCtx, WidgetShiftParser.makeMonthKey(viewPeriod[0], viewPeriod[1])) == null) {
                    ShiftMonthlyWidgetProvider.refreshAllWidgets(appCtx);
                }
            }
            OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(ShiftWidgetSyncWorker.class).build();
            WorkManager.getInstance(appCtx).enqueueUniqueWork(
                WORK_NAME_IMMEDIATE,
                ExistingWorkPolicy.REPLACE,
                request
            );
        } catch (Exception ignored) {
        }
    }

    public static void enqueueDebounced(Context context, String reason) {
        if (context == null) {
            return;
        }
        try {
            Context appCtx = context.getApplicationContext();
            if (WidgetStorage.getActiveNik(appCtx).isEmpty()) {
                return;
            }
            if (!WidgetStorage.shouldTriggerAutoSync(appCtx, AUTO_SYNC_COOLDOWN_MS)) {
                return;
            }
            WidgetStorage.markAutoSyncTriggered(appCtx);
            int[] viewPeriod = WidgetStorage.getViewPeriod(appCtx);
            if (WidgetStorage.getPeriodSnapshot(appCtx, WidgetShiftParser.makeMonthKey(viewPeriod[0], viewPeriod[1])) == null) {
                WidgetStorage.setSyncing(appCtx, true);
                ShiftMonthlyWidgetProvider.refreshAllWidgets(appCtx);
            }
            Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();
            OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(ShiftWidgetSyncWorker.class)
                .setConstraints(constraints)
                .build();
            WorkManager.getInstance(appCtx).enqueueUniqueWork(
                WORK_NAME_DEBOUNCED,
                ExistingWorkPolicy.KEEP,
                request
            );
        } catch (Exception ignored) {
        }
    }

    @NonNull
    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        String nik = WidgetStorage.getActiveNik(context);
        if (nik.isEmpty()) {
            WidgetStorage.setSyncing(context, false);
            ShiftMonthlyWidgetProvider.refreshAllWidgets(context);
            return Result.success();
        }

        WidgetStorage.setSyncing(context, true);
        try {
            JSONObject payload = fetchGasPayload();
            if (payload != null && payload.optBoolean("ok", true)) {
                WidgetStorage.applyGasHubPayload(context, payload);
            }
        } catch (Exception ignored) {
            // Pertahankan cache YYYY-MM yang sudah tersimpan bila offline / gagal jaringan
        } finally {
            WidgetStorage.setSyncing(context, false);
            ShiftMonthlyWidgetProvider.refreshAllWidgets(context);
        }

        return Result.success();
    }

    private static JSONObject fetchGasPayload() throws Exception {
        String currentUrl = GAS_ENDPOINT_URL;
        HttpURLConnection conn = null;
        try {
            for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
                URL parsed = new URL(currentUrl);
                if (!"https".equalsIgnoreCase(parsed.getProtocol())) {
                    throw new SecurityException("Protokol tidak diizinkan");
                }
                conn = (HttpURLConnection) parsed.openConnection();
                conn.setInstanceFollowRedirects(false);
                conn.setConnectTimeout(12000);
                conn.setReadTimeout(15000);
                conn.setRequestProperty("Accept", "application/json");
                conn.setRequestProperty("User-Agent", "myShift-Widget-Sync");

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
                        return null;
                    }
                    currentUrl = new URL(parsed, location.trim()).toString();
                    continue;
                }
                if (code != HttpURLConnection.HTTP_OK) {
                    return null;
                }

                StringBuilder sb = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
                )) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sb.append(line);
                    }
                }
                return new JSONObject(sb.toString());
            }
            return null;
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
    }
}
