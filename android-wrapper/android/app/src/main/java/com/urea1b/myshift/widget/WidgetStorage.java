package com.urea1b.myshift.widget;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public final class WidgetStorage {
    public static final int MIN_YEAR = 2027;
    public static final int MAX_YEAR = 2030;
    private static final int MAX_STORED_PERIODS = 12;

    private static final String PREF_NAME = "myshift_widget_store";
    private static final String KEY_NIK = "active_nik";
    private static final String KEY_NAME = "active_name";
    private static final String KEY_GROUP = "active_group";
    private static final String KEY_ROLE = "active_role";
    private static final String KEY_THEME_MODE = "theme_mode";
    private static final String KEY_LAST_SYNC = "last_sync_label";
    private static final String KEY_VIEW_YEAR = "view_year";
    private static final String KEY_VIEW_MONTH = "view_month";
    private static final String KEY_SYNCING = "is_syncing";
    private static final String KEY_READ_KEYS = "read_keys";
    private static final String KEY_SNAPSHOTS = "period_snapshots";
    private static final String KEY_LAST_AUTO_SYNC_AT = "last_auto_sync_at";

    private WidgetStorage() {}

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public static String getActiveNik(Context ctx) {
        return prefs(ctx).getString(KEY_NIK, "").trim();
    }

    public static String getActiveName(Context ctx) {
        return prefs(ctx).getString(KEY_NAME, "").trim();
    }

    public static String getActiveGroup(Context ctx) {
        return prefs(ctx).getString(KEY_GROUP, "").trim();
    }

    public static String getActiveRole(Context ctx) {
        return prefs(ctx).getString(KEY_ROLE, "").trim();
    }

    public static void setActiveProfile(Context ctx, String nik, String name, String group, String role) {
        SharedPreferences sp = prefs(ctx);
        String prevNik = sp.getString(KEY_NIK, "").trim();
        String nextNik = nik == null ? "" : nik.trim();

        SharedPreferences.Editor editor = sp.edit()
            .putString(KEY_NIK, nextNik)
            .putString(KEY_NAME, name == null ? "" : name.trim())
            .putString(KEY_GROUP, group == null ? "" : group.trim())
            .putString(KEY_ROLE, role == null ? "" : role.trim());

        if (nextNik.isEmpty() || !nextNik.equals(prevNik)) {
            editor.putString(KEY_READ_KEYS, "[]");
            if (nextNik.isEmpty()) {
                editor.putString(KEY_SNAPSHOTS, "{}");
            }
        }
        editor.apply();
    }

    public static String getThemeMode(Context ctx) {
        return prefs(ctx).getString(KEY_THEME_MODE, "auto");
    }

    public static void setThemeMode(Context ctx, String mode) {
        String safe = ("dark".equals(mode) || "light".equals(mode) || "auto".equals(mode)) ? mode : "auto";
        prefs(ctx).edit().putString(KEY_THEME_MODE, safe).apply();
    }

    public static boolean isEffectiveDarkTheme(Context ctx) {
        String mode = getThemeMode(ctx);
        if ("dark".equals(mode)) return true;
        if ("light".equals(mode)) return false;
        int nightFlags = ctx.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return nightFlags == Configuration.UI_MODE_NIGHT_YES;
    }

    public static String getLastSyncLabel(Context ctx) {
        return prefs(ctx).getString(KEY_LAST_SYNC, "").trim();
    }

    public static void setLastSyncLabel(Context ctx, String label) {
        prefs(ctx).edit().putString(KEY_LAST_SYNC, WidgetShiftParser.formatCompactSync(label)).apply();
    }

    public static boolean isSyncing(Context ctx) {
        return prefs(ctx).getBoolean(KEY_SYNCING, false);
    }

    public static void setSyncing(Context ctx, boolean syncing) {
        prefs(ctx).edit().putBoolean(KEY_SYNCING, syncing).apply();
    }

    public static boolean shouldTriggerAutoSync(Context ctx, long cooldownMs) {
        long now = System.currentTimeMillis();
        long lastAt = prefs(ctx).getLong(KEY_LAST_AUTO_SYNC_AT, 0L);
        if (lastAt <= 0L || now < lastAt) {
            return true;
        }
        return (now - lastAt) >= Math.max(0L, cooldownMs);
    }

    public static void markAutoSyncTriggered(Context ctx) {
        prefs(ctx).edit().putLong(KEY_LAST_AUTO_SYNC_AT, System.currentTimeMillis()).apply();
    }

    public static Set<String> getReadKeys(Context ctx) {
        Set<String> set = new HashSet<>();
        String raw = prefs(ctx).getString(KEY_READ_KEYS, "[]");
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                String k = arr.optString(i, "").trim();
                if (!k.isEmpty()) {
                    set.add(k);
                }
            }
        } catch (Exception ignored) {
        }
        return set;
    }

    public static void setReadKeys(Context ctx, Set<String> readKeys) {
        JSONArray arr = new JSONArray();
        if (readKeys != null) {
            for (String k : readKeys) {
                if (k != null && !k.trim().isEmpty()) {
                    arr.put(k.trim());
                }
            }
        }
        prefs(ctx).edit().putString(KEY_READ_KEYS, arr.toString()).apply();
    }

    public static int[] getViewPeriod(Context ctx) {
        SharedPreferences sp = prefs(ctx);
        int[] wibToday = WidgetShiftParser.getWibToday();
        int defYear = Math.max(MIN_YEAR, wibToday[0]);
        int defMonth = wibToday[0] < MIN_YEAR ? 0 : wibToday[1];
        int y = sp.getInt(KEY_VIEW_YEAR, defYear);
        int m = sp.getInt(KEY_VIEW_MONTH, defMonth);
        if (y < MIN_YEAR) {
            y = MIN_YEAR;
            m = 0;
        } else if (y > MAX_YEAR) {
            y = MAX_YEAR;
            m = 11;
        }
        if (m < 0) m = 0;
        if (m > 11) m = 11;
        return new int[] { y, m };
    }

    public static void setViewPeriod(Context ctx, int year, int monthIndex) {
        int y = Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
        int m = Math.max(0, Math.min(11, monthIndex));
        prefs(ctx).edit().putInt(KEY_VIEW_YEAR, y).putInt(KEY_VIEW_MONTH, m).apply();
    }

    public static void resetViewToToday(Context ctx) {
        int[] wibToday = WidgetShiftParser.getWibToday();
        int y = Math.max(MIN_YEAR, Math.min(MAX_YEAR, wibToday[0]));
        int m = wibToday[0] < MIN_YEAR ? 0 : wibToday[1];
        setViewPeriod(ctx, y, m);
    }

    public static void stepViewMonth(Context ctx, int delta) {
        int[] cur = getViewPeriod(ctx);
        int totalMonths = cur[0] * 12 + cur[1] + delta;
        int minTotal = MIN_YEAR * 12;
        int maxTotal = MAX_YEAR * 12 + 11;
        int clamped = Math.max(minTotal, Math.min(maxTotal, totalMonths));
        setViewPeriod(ctx, clamped / 12, clamped % 12);
    }

    public static JSONObject getPeriodSnapshot(Context ctx, String periodKey) {
        if (periodKey == null || periodKey.isEmpty()) {
            return null;
        }
        try {
            JSONObject all = new JSONObject(prefs(ctx).getString(KEY_SNAPSHOTS, "{}"));
            return all.optJSONObject(periodKey);
        } catch (Exception ignored) {
            return null;
        }
    }

    public static void saveSnapshots(Context ctx, JSONObject incomingSnapshots) {
        if (incomingSnapshots == null) {
            return;
        }
        try {
            JSONObject merged = new JSONObject(prefs(ctx).getString(KEY_SNAPSHOTS, "{}"));
            Iterator<String> keys = incomingSnapshots.keys();
            while (keys.hasNext()) {
                String p = keys.next();
                JSONObject snap = incomingSnapshots.optJSONObject(p);
                if (snap != null) {
                    merged.put(p, snap);
                }
            }
            JSONObject trimmed = trimSnapshotsToLimit(merged);
            prefs(ctx).edit().putString(KEY_SNAPSHOTS, trimmed.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    public static void applyGasHubPayload(Context ctx, JSONObject payload) {
        String nik = getActiveNik(ctx);
        if (nik.isEmpty() || payload == null) {
            return;
        }
        Set<String> readKeys = getReadKeys(ctx);
        Map<String, JSONObject> parsed = WidgetShiftParser.buildSnapshotsFromGasPayload(
            payload,
            nik,
            getActiveName(ctx),
            readKeys
        );
        if (!parsed.isEmpty()) {
            JSONObject incoming = new JSONObject();
            for (Map.Entry<String, JSONObject> entry : parsed.entrySet()) {
                try {
                    incoming.put(entry.getKey(), entry.getValue());
                } catch (Exception ignored) {
                }
            }
            saveSnapshots(ctx, incoming);
        }
        String syncStr = payload.optString("lastSync", payload.optString("lastSyncFormatted", ""));
        if (!syncStr.trim().isEmpty()) {
            setLastSyncLabel(ctx, syncStr);
        }
    }

    private static JSONObject trimSnapshotsToLimit(JSONObject all) {
        if (all.length() <= MAX_STORED_PERIODS) {
            return all;
        }
        int[] today = WidgetShiftParser.getWibToday();
        String currentPeriod = WidgetShiftParser.makeMonthKey(Math.max(MIN_YEAR, today[0]), today[0] < MIN_YEAR ? 0 : today[1]);
        List<String> keys = new ArrayList<>();
        Iterator<String> it = all.keys();
        while (it.hasNext()) {
            keys.add(it.next());
        }
        Collections.sort(keys, (a, b) -> {
            if (a.equals(currentPeriod)) return -1;
            if (b.equals(currentPeriod)) return 1;
            return b.compareTo(a);
        });
        JSONObject out = new JSONObject();
        for (int i = 0; i < Math.min(MAX_STORED_PERIODS, keys.size()); i++) {
            String k = keys.get(i);
            JSONObject val = all.optJSONObject(k);
            if (val != null) {
                try {
                    out.put(k, val);
                } catch (Exception ignored) {
                }
            }
        }
        return out;
    }
}
