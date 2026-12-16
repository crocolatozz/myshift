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
    private static final String KEY_SYNCING_STARTED_AT = "syncing_started_at";
    private static final long SYNCING_STALE_TIMEOUT_MS = 30_000L;
    private static final String KEY_GOLD_SHIFT_ENABLED = "gold_shift_enabled";
    private static final String KEY_READ_KEYS = "read_keys";
    private static final String KEY_UNREAD_DATES = "unread_dates";
    private static final String KEY_HAS_APK_UNREAD_STATE = "has_apk_unread_state";
    private static final String KEY_SNAPSHOTS = "period_snapshots";
    private static final String KEY_HOLIDAYS = "national_holidays";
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
            editor.putString(KEY_UNREAD_DATES, "[]");
            editor.putBoolean(KEY_HAS_APK_UNREAD_STATE, false);
            if (nextNik.isEmpty()) {
                editor.putString(KEY_SNAPSHOTS, "{}");
            }
        }
        editor.commit();
    }

    public static String getThemeMode(Context ctx) {
        return prefs(ctx).getString(KEY_THEME_MODE, "auto");
    }

    public static void setThemeMode(Context ctx, String mode) {
        String safe = ("dark".equals(mode) || "light".equals(mode) || "auto".equals(mode)) ? mode : "auto";
        prefs(ctx).edit().putString(KEY_THEME_MODE, safe).commit();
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
        prefs(ctx).edit().putString(KEY_LAST_SYNC, WidgetShiftParser.formatCompactSync(label)).commit();
    }

    public static boolean isGoldShiftEnabled(Context ctx) {
        return prefs(ctx).getBoolean(KEY_GOLD_SHIFT_ENABLED, false);
    }

    public static void setGoldShiftEnabled(Context ctx, boolean enabled) {
        prefs(ctx).edit().putBoolean(KEY_GOLD_SHIFT_ENABLED, enabled).commit();
    }

    public static boolean isSyncing(Context ctx) {
        SharedPreferences sp = prefs(ctx);
        if (!sp.getBoolean(KEY_SYNCING, false)) {
            return false;
        }
        long startedAt = sp.getLong(KEY_SYNCING_STARTED_AT, 0L);
        long now = System.currentTimeMillis();
        if (startedAt <= 0L || now < startedAt || (now - startedAt) > SYNCING_STALE_TIMEOUT_MS) {
            sp.edit()
                .putBoolean(KEY_SYNCING, false)
                .putLong(KEY_SYNCING_STARTED_AT, 0L)
                .commit();
            return false;
        }
        return true;
    }

    public static void setSyncing(Context ctx, boolean syncing) {
        SharedPreferences.Editor editor = prefs(ctx).edit().putBoolean(KEY_SYNCING, syncing);
        editor.putLong(KEY_SYNCING_STARTED_AT, syncing ? System.currentTimeMillis() : 0L);
        editor.commit();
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
        prefs(ctx).edit().putLong(KEY_LAST_AUTO_SYNC_AT, System.currentTimeMillis()).commit();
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
        prefs(ctx).edit().putString(KEY_READ_KEYS, arr.toString()).commit();
    }

    public static Set<String> getHolidayDateSet(Context ctx) {
        Set<String> set = new HashSet<>();
        String raw = prefs(ctx).getString(KEY_HOLIDAYS, "[]");
        if (raw == null || raw.trim().isEmpty()) {
            return set;
        }
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                String dateKey = arr.optString(i, "").trim();
                if (dateKey.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
                    set.add(dateKey);
                }
            }
        } catch (Exception ignored) {
            return new HashSet<>();
        }
        return set;
    }

    public static void setHolidays(Context ctx, Set<String> holidayDates) {
        Set<String> clean = new HashSet<>();
        JSONArray arr = new JSONArray();
        if (holidayDates != null) {
            for (String d : holidayDates) {
                if (d == null) continue;
                String trimmed = d.trim();
                if (trimmed.matches("^\\d{4}-\\d{2}-\\d{2}$") && clean.add(trimmed)) {
                    arr.put(trimmed);
                }
            }
        }
        prefs(ctx).edit().putString(KEY_HOLIDAYS, arr.toString()).commit();
    }

    public static Set<String> mergeHolidaysByYear(Context ctx, Set<String> incomingDates) {
        Set<String> existing = getHolidayDateSet(ctx);
        Set<String> merged = WidgetShiftParser.mergeHolidaySetsByYear(existing, incomingDates);
        setHolidays(ctx, merged);
        return merged;
    }

    public static boolean hasApkUnreadState(Context ctx) {
        return prefs(ctx).getBoolean(KEY_HAS_APK_UNREAD_STATE, false);
    }

    public static Set<String> getUnreadDates(Context ctx) {
        Set<String> set = new HashSet<>();
        String raw = prefs(ctx).getString(KEY_UNREAD_DATES, "[]");
        if (raw == null || raw.trim().isEmpty()) {
            return set;
        }
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                String dateKey = arr.optString(i, "").trim();
                if (dateKey.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
                    set.add(dateKey);
                }
            }
        } catch (Exception ignored) {
            return new HashSet<>();
        }
        return set;
    }

    public static void setUnreadDates(Context ctx, Set<String> unreadDates) {
        Set<String> cleanDates = new HashSet<>();
        JSONArray arr = new JSONArray();
        if (unreadDates != null) {
            for (String d : unreadDates) {
                if (d != null) {
                    String trimmed = d.trim();
                    if (trimmed.matches("^\\d{4}-\\d{2}-\\d{2}$") && cleanDates.add(trimmed)) {
                        arr.put(trimmed);
                    }
                }
            }
        }

        SharedPreferences sp = prefs(ctx);
        SharedPreferences.Editor editor = sp.edit()
            .putString(KEY_UNREAD_DATES, arr.toString())
            .putBoolean(KEY_HAS_APK_UNREAD_STATE, true);

        try {
            JSONObject all = new JSONObject(sp.getString(KEY_SNAPSHOTS, "{}"));
            Iterator<String> periodIt = all.keys();
            boolean modified = false;
            while (periodIt.hasNext()) {
                String period = periodIt.next();
                if (period == null || !period.matches("^\\d{4}-\\d{2}$")) continue;
                JSONObject snap = all.optJSONObject(period);
                if (snap == null) continue;
                JSONArray days = snap.optJSONArray("days");
                if (days == null) continue;
                for (int i = 0; i < days.length(); i++) {
                    JSONObject dayObj = days.optJSONObject(i);
                    if (dayObj == null) continue;
                    int dayNum = dayObj.optInt("d", 0);
                    if (dayNum < 1 || dayNum > 31) continue;
                    String dateKey = period + "-" + (dayNum < 10 ? "0" + dayNum : String.valueOf(dayNum));
                    boolean shouldUnread = cleanDates.contains(dateKey);
                    if (dayObj.optBoolean("unread", false) != shouldUnread) {
                        dayObj.put("unread", shouldUnread);
                        modified = true;
                    }
                }
            }
            if (modified) {
                editor.putString(KEY_SNAPSHOTS, all.toString());
            }
        } catch (Exception ignored) {
        }

        editor.commit();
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
        prefs(ctx).edit().putInt(KEY_VIEW_YEAR, y).putInt(KEY_VIEW_MONTH, m).commit();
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
            prefs(ctx).edit().putString(KEY_SNAPSHOTS, trimmed.toString()).commit();
        } catch (Exception ignored) {
        }
    }

    public static void applyGasHubPayload(Context ctx, JSONObject payload) {
        if (payload == null) {
            return;
        }
        Set<String> payloadHolidays = WidgetShiftParser.extractHolidayDateKeys(payload);
        Set<String> effectiveHolidays = payload.has("holidays")
            ? mergeHolidaysByYear(ctx, payloadHolidays)
            : getHolidayDateSet(ctx);

        String nik = getActiveNik(ctx);
        if (nik.isEmpty()) {
            return;
        }
        Set<String> readKeys = getReadKeys(ctx);
        Map<String, JSONObject> parsed = WidgetShiftParser.buildSnapshotsFromGasPayload(
            payload,
            nik,
            getActiveName(ctx),
            readKeys,
            effectiveHolidays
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
            syncUnreadDatesFromSnapshots(ctx);
        }
        String syncStr = payload.optString("lastSync", payload.optString("lastSyncFormatted", ""));
        if (!syncStr.trim().isEmpty()) {
            setLastSyncLabel(ctx, syncStr);
        }
    }

    private static void syncUnreadDatesFromSnapshots(Context ctx) {
        Set<String> unread = new HashSet<>();
        JSONArray arr = new JSONArray();
        try {
            JSONObject all = new JSONObject(prefs(ctx).getString(KEY_SNAPSHOTS, "{}"));
            Iterator<String> periodIt = all.keys();
            while (periodIt.hasNext()) {
                String period = periodIt.next();
                if (period == null || !period.matches("^\\d{4}-\\d{2}$")) continue;
                JSONObject snap = all.optJSONObject(period);
                if (snap == null) continue;
                JSONArray days = snap.optJSONArray("days");
                if (days == null) continue;
                for (int i = 0; i < days.length(); i++) {
                    JSONObject dayObj = days.optJSONObject(i);
                    if (dayObj == null || !dayObj.optBoolean("unread", false)) continue;
                    int dayNum = dayObj.optInt("d", 0);
                    if (dayNum < 1 || dayNum > 31) continue;
                    String dateKey = period + "-" + (dayNum < 10 ? "0" + dayNum : String.valueOf(dayNum));
                    if (unread.add(dateKey)) {
                        arr.put(dateKey);
                    }
                }
            }
        } catch (Exception ignored) {
        }
        prefs(ctx).edit()
            .putString(KEY_UNREAD_DATES, arr.toString())
            .putBoolean(KEY_HAS_APK_UNREAD_STATE, true)
            .commit();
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
