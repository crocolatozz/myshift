package com.urea1b.myshift.widget;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public final class WidgetStorage {
    public static final int MIN_YEAR = 2027;
    public static final int MIN_MONTH = 0; // Januari 2027
    public static final int MAX_YEAR = 2030;
    public static final int MAX_CACHED_PERIODS = 12;

    private static final String PREFS_NAME = "myshift_widget_store";
    private static final String KEY_THEME_MODE = "theme_mode";
    private static final String KEY_ACTIVE_NIK = "active_nik";
    private static final String KEY_ACTIVE_NAME = "active_name";
    private static final String KEY_ACTIVE_GROUP = "active_group";
    private static final String KEY_ACTIVE_ROLE = "active_role";
    private static final String KEY_SNAPSHOTS_MAP = "snapshots_map";
    private static final String KEY_LAST_SYNC_LABEL = "last_sync_label";
    private static final String KEY_IS_SYNCING = "is_syncing";
    private static final String KEY_VIEW_YEAR_PREFIX = "view_year_";
    private static final String KEY_VIEW_MONTH_PREFIX = "view_month_";

    private WidgetStorage() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static synchronized String getThemeMode(Context context) {
        String mode = prefs(context).getString(KEY_THEME_MODE, "auto");
        if ("dark".equals(mode) || "light".equals(mode) || "auto".equals(mode)) {
            return mode;
        }
        return "auto";
    }

    public static synchronized void setThemeMode(Context context, String mode) {
        String safe = ("dark".equals(mode) || "light".equals(mode)) ? mode : "auto";
        prefs(context).edit().putString(KEY_THEME_MODE, safe).apply();
    }

    public static boolean resolveIsDark(Context context) {
        String mode = getThemeMode(context);
        if ("dark".equals(mode)) return true;
        if ("light".equals(mode)) return false;
        int nightFlags = context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return nightFlags == Configuration.UI_MODE_NIGHT_YES;
    }

    public static synchronized String getActiveNik(Context context) {
        return prefs(context).getString(KEY_ACTIVE_NIK, "");
    }

    public static synchronized String getActiveName(Context context) {
        return prefs(context).getString(KEY_ACTIVE_NAME, "");
    }

    public static synchronized String getActiveGroup(Context context) {
        return prefs(context).getString(KEY_ACTIVE_GROUP, "");
    }

    public static synchronized String getActiveRole(Context context) {
        return prefs(context).getString(KEY_ACTIVE_ROLE, "");
    }

    public static synchronized void setActiveProfile(
        Context context,
        String nik,
        String name,
        String group,
        String role
    ) {
        String cleanNik = nik == null ? "" : nik.trim();
        String prevNik = getActiveNik(context);
        SharedPreferences.Editor editor = prefs(context).edit();
        editor.putString(KEY_ACTIVE_NIK, cleanNik);
        editor.putString(KEY_ACTIVE_NAME, name == null ? "" : name.trim());
        editor.putString(KEY_ACTIVE_GROUP, group == null ? "" : group.trim());
        editor.putString(KEY_ACTIVE_ROLE, role == null ? "" : role.trim());
        // Jika personil berganti ke NIK baru, bersihkan cache jadwal NIK lama agar data tidak tercampur
        if (!cleanNik.isEmpty() && !prevNik.isEmpty() && !cleanNik.equals(prevNik)) {
            editor.remove(KEY_SNAPSHOTS_MAP);
        }
        editor.apply();
    }

    public static synchronized String getLastSyncLabel(Context context) {
        return prefs(context).getString(KEY_LAST_SYNC_LABEL, "");
    }

    public static synchronized void setLastSyncLabel(Context context, String label) {
        prefs(context).edit().putString(KEY_LAST_SYNC_LABEL, label == null ? "" : label.trim()).apply();
    }

    public static synchronized boolean isSyncing(Context context) {
        return prefs(context).getBoolean(KEY_IS_SYNCING, false);
    }

    public static synchronized void setSyncing(Context context, boolean syncing) {
        prefs(context).edit().putBoolean(KEY_IS_SYNCING, syncing).apply();
    }

    public static int[] clampYearMonth(int year, int monthIndex) {
        int y = year;
        int m = monthIndex;
        if (y < MIN_YEAR || (y == MIN_YEAR && m < MIN_MONTH)) {
            return new int[] { MIN_YEAR, MIN_MONTH };
        }
        if (y > MAX_YEAR) {
            y = MAX_YEAR;
        }
        if (m < 0) m = 0;
        if (m > 11) m = 11;
        return new int[] { y, m };
    }

    public static synchronized int[] getWidgetYearMonth(Context context, int appWidgetId) {
        SharedPreferences p = prefs(context);
        int defYear = WidgetShiftParser.getRealCurrentYear();
        int defMonth = WidgetShiftParser.getRealCurrentMonth();
        int y = p.getInt(KEY_VIEW_YEAR_PREFIX + appWidgetId, defYear);
        int m = p.getInt(KEY_VIEW_MONTH_PREFIX + appWidgetId, defMonth);
        return clampYearMonth(y, m);
    }

    public static synchronized void setWidgetYearMonth(Context context, int appWidgetId, int year, int monthIndex) {
        int[] clamped = clampYearMonth(year, monthIndex);
        prefs(context).edit()
            .putInt(KEY_VIEW_YEAR_PREFIX + appWidgetId, clamped[0])
            .putInt(KEY_VIEW_MONTH_PREFIX + appWidgetId, clamped[1])
            .apply();
    }

    public static synchronized void removeWidgetState(Context context, int appWidgetId) {
        prefs(context).edit()
            .remove(KEY_VIEW_YEAR_PREFIX + appWidgetId)
            .remove(KEY_VIEW_MONTH_PREFIX + appWidgetId)
            .apply();
    }

    public static synchronized JSONObject loadSnapshotsMap(Context context) {
        String raw = prefs(context).getString(KEY_SNAPSHOTS_MAP, "");
        if (raw == null || raw.isEmpty()) {
            return new JSONObject();
        }
        try {
            return new JSONObject(raw);
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    public static synchronized JSONObject getPeriodSnapshot(Context context, String period) {
        if (period == null || !period.matches("^\\d{4}-\\d{2}$")) return null;
        JSONObject map = loadSnapshotsMap(context);
        return map.optJSONObject(period);
    }

    public static synchronized void savePeriodSnapshot(Context context, String period, JSONObject snapshot) {
        if (period == null || !period.matches("^\\d{4}-\\d{2}$") || snapshot == null) return;
        try {
            JSONObject map = loadSnapshotsMap(context);
            snapshot.put("period", period);
            snapshot.put("savedAt", System.currentTimeMillis());
            map.put(period, snapshot);
            pruneSnapshotsMap(map);
            prefs(context).edit().putString(KEY_SNAPSHOTS_MAP, map.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    public static synchronized void mergePeriodSnapshots(Context context, Map<String, JSONObject> updates) {
        if (updates == null || updates.isEmpty()) return;
        try {
            JSONObject map = loadSnapshotsMap(context);
            long now = System.currentTimeMillis();
            for (Map.Entry<String, JSONObject> entry : updates.entrySet()) {
                String period = entry.getKey();
                JSONObject snap = entry.getValue();
                if (period != null && period.matches("^\\d{4}-\\d{2}$") && snap != null) {
                    snap.put("period", period);
                    snap.put("savedAt", now);
                    map.put(period, snap);
                }
            }
            pruneSnapshotsMap(map);
            prefs(context).edit().putString(KEY_SNAPSHOTS_MAP, map.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    /**
     * Simpan paling banyak MAX_CACHED_PERIODS periode YYYY-MM agar ukuran SharedPreferences tetap ringan
     * dan bulan berjalan + bulan-bulan sebelumnya selalu aman tersimpan offline.
     */
    private static void pruneSnapshotsMap(JSONObject map) {
        if (map.length() <= MAX_CACHED_PERIODS) return;
        String currentPeriod = WidgetShiftParser.makeMonthKey(
            WidgetShiftParser.getRealCurrentYear(),
            WidgetShiftParser.getRealCurrentMonth()
        );
        List<String> keys = new ArrayList<>();
        Iterator<String> it = map.keys();
        while (it.hasNext()) {
            keys.add(it.next());
        }
        // Prioritaskan periode terbaru/mendekati atau sebelumnya daripada masa depan sangat jauh atau terlalu usang
        Collections.sort(keys);
        while (keys.size() > MAX_CACHED_PERIODS) {
            String candidateToRemove = keys.get(0);
            if (candidateToRemove.equals(currentPeriod) && keys.size() > 1) {
                candidateToRemove = keys.get(1);
            }
            map.remove(candidateToRemove);
            keys.remove(candidateToRemove);
        }
    }

    /**
     * Mengubah payload JSON mentah GAS Hub menjadi snapshot per periode YYYY-MM untuk personil aktif.
     */
    public static boolean applyGasHubPayload(Context context, JSONObject payload) {
        if (payload == null) return false;
        String nik = getActiveNik(context);
        if (nik.isEmpty()) return false;

        String activeName = getActiveName(context);
        String normName = WidgetShiftParser.normalizePersonName(activeName);

        JSONArray rolesArr = payload.optJSONArray("roles");
        JSONArray schedulesArr = payload.optJSONArray("schedules");
        if (schedulesArr == null) return false;

        Map<String, String[]> roleByPeriod = new HashMap<>();
        if (rolesArr != null) {
            for (int i = 0; i < rolesArr.length(); i++) {
                JSONObject r = rolesArr.optJSONObject(i);
                if (r == null) continue;
                String period = normalizePeriod(r.optString("period", ""));
                if (period == null) continue;
                String rNik = r.optString("nik", "").trim();
                String rNorm = WidgetShiftParser.normalizePersonName(r.optString("name", r.optString("nama", "")));
                boolean matchNik = nik.equals(rNik);
                boolean matchName = rNik.isEmpty() && !normName.isEmpty() && normName.equals(rNorm);
                if (matchNik || matchName) {
                    String group = r.optString("group", r.optString("grup", "")).trim().toUpperCase(Locale.ROOT);
                    String roleCode = r.optString("roleCode", r.optString("jabatan", "")).trim();
                    String roleLabel = resolveRoleLabel(roleCode, r.optString("roleLabel", ""));
                    roleByPeriod.put(period, new String[] { group, roleCode, roleLabel });
                }
            }
        }

        // Kumpulkan tanggal yang memiliki log perubahan pada payload agar titik belum dibaca bisa dipertahankan jika belum ditimpa aplikasi
        Set<String> datesWithLogs = new HashSet<>();
        JSONArray logsArr = payload.optJSONArray("logs");
        if (logsArr != null) {
            for (int i = 0; i < logsArr.length(); i++) {
                JSONObject log = logsArr.optJSONObject(i);
                if (log == null) continue;
                String lNik = log.optString("nik", "").trim();
                String lNorm = WidgetShiftParser.normalizePersonName(log.optString("name", log.optString("nama", "")));
                if (nik.equals(lNik) || (lNik.isEmpty() && !normName.isEmpty() && normName.equals(lNorm))) {
                    String dk = log.optString("dateKey", log.optString("date", "")).trim();
                    if (dk.length() >= 10) {
                        datesWithLogs.add(dk.substring(0, 10));
                    }
                }
            }
        }

        Map<String, JSONObject> existingSnapshots = new HashMap<>();
        JSONObject currentMap = loadSnapshotsMap(context);
        Iterator<String> mapIt = currentMap.keys();
        while (mapIt.hasNext()) {
            String k = mapIt.next();
            JSONObject obj = currentMap.optJSONObject(k);
            if (obj != null) existingSnapshots.put(k, obj);
        }

        Map<String, JSONObject> matchedPeriodSchedules = new HashMap<>();
        for (int i = 0; i < schedulesArr.length(); i++) {
            JSONObject s = schedulesArr.optJSONObject(i);
            if (s == null) continue;
            String period = normalizePeriod(s.optString("period", ""));
            if (period == null) continue;

            String sNik = s.optString("nik", "").trim();
            String sNorm = WidgetShiftParser.normalizePersonName(s.optString("name", s.optString("nama", "")));
            String sGroup = s.optString("group", s.optString("grup", "")).trim().toUpperCase(Locale.ROOT);
            String sRoleCode = s.optString("roleCode", s.optString("jabatan", "")).trim();

            String[] assigned = roleByPeriod.get(period);
            boolean isExactNik = nik.equals(sNik);
            boolean isExactName = sNik.isEmpty() && !normName.isEmpty() && normName.equals(sNorm);
            boolean isAssignedSlot = assigned != null
                && !assigned[0].isEmpty()
                && assigned[0].equals(sGroup)
                && assigned[1].equalsIgnoreCase(sRoleCode);

            JSONObject prevChosen = matchedPeriodSchedules.get(period);
            int prevRank = prevChosen != null ? prevChosen.optInt("_rank", 0) : 0;
            int rank = isExactNik ? 3 : (isExactName ? 2 : (isAssignedSlot ? 1 : 0));
            if (rank > prevRank) {
                try {
                    s.put("_rank", rank);
                    matchedPeriodSchedules.put(period, s);
                } catch (Exception ignored) {
                }
            }
        }

        if (matchedPeriodSchedules.isEmpty()) {
            return false;
        }

        int[] wibNow = WidgetShiftParser.getWibToday();
        String syncLabel = String.format(Locale.US, "%02d:%02d", wibNow[3], wibNow[4]);

        Map<String, JSONObject> nextSnapshots = new HashMap<>();
        for (Map.Entry<String, JSONObject> entry : matchedPeriodSchedules.entrySet()) {
            String period = entry.getKey();
            JSONObject sched = entry.getValue();
            JSONArray daysRaw = sched.optJSONArray("days");
            if (daysRaw == null || daysRaw.length() == 0) continue;

            String[] assigned = roleByPeriod.get(period);
            String group = assigned != null && !assigned[0].isEmpty()
                ? assigned[0]
                : sched.optString("group", sched.optString("grup", getActiveGroup(context))).trim().toUpperCase(Locale.ROOT);
            String roleLabel = assigned != null && !assigned[2].isEmpty()
                ? assigned[2]
                : resolveRoleLabel(
                    sched.optString("roleCode", sched.optString("jabatan", "")),
                    sched.optString("roleLabel", getActiveRole(context))
                );

            // Pertahankan unread status dari WebView snapshot bila periode sama & jumlah hari masih ada
            Set<Integer> prevUnreadDays = new HashSet<>();
            JSONObject prevSnap = existingSnapshots.get(period);
            if (prevSnap != null) {
                JSONArray prevDays = prevSnap.optJSONArray("days");
                if (prevDays != null) {
                    for (int d = 0; d < prevDays.length(); d++) {
                        JSONObject item = prevDays.optJSONObject(d);
                        if (item != null && item.optBoolean("unread", false)) {
                            prevUnreadDays.add(item.optInt("d", d + 1));
                        }
                    }
                }
            }

            JSONArray compactDays = new JSONArray();
            boolean hasAnyShift = false;
            for (int idx = 0; idx < daysRaw.length(); idx++) {
                int dayNum = idx + 1;
                String rawCell = daysRaw.isNull(idx) ? "" : daysRaw.optString(idx, "");
                WidgetShiftParser.ParsedShift parsed = WidgetShiftParser.parseShiftCell(rawCell);
                if (!parsed.badge.isEmpty()) hasAnyShift = true;

                String fullDateKey = period + String.format(Locale.US, "-%02d", dayNum);
                boolean unread = prevUnreadDays.contains(dayNum) || datesWithLogs.contains(fullDateKey);

                JSONObject dayObj = new JSONObject();
                try {
                    dayObj.put("d", dayNum);
                    dayObj.put("code", parsed.badge);
                    dayObj.put("cat", parsed.category);
                    dayObj.put("unread", unread);
                    compactDays.put(dayObj);
                } catch (Exception ignored) {
                }
            }

            if (!hasAnyShift) continue;

            JSONObject snap = new JSONObject();
            try {
                snap.put("period", period);
                snap.put("published", true);
                snap.put("group", group);
                snap.put("roleLabel", roleLabel);
                snap.put("updatedAt", syncLabel);
                snap.put("days", compactDays);
                nextSnapshots.put(period, snap);
            } catch (Exception ignored) {
            }
        }

        if (nextSnapshots.isEmpty()) return false;
        mergePeriodSnapshots(context, nextSnapshots);
        setLastSyncLabel(context, syncLabel);
        return true;
    }

    private static String normalizePeriod(String input) {
        if (input == null) return null;
        String trimmed = input.trim();
        if (trimmed.length() >= 7 && trimmed.substring(0, 7).matches("^\\d{4}-\\d{2}$")) {
            int y = Integer.parseInt(trimmed.substring(0, 4));
            int m = Integer.parseInt(trimmed.substring(5, 7));
            if (y >= MIN_YEAR && m >= 1 && m <= 12) {
                return trimmed.substring(0, 7);
            }
        }
        return null;
    }

    private static String resolveRoleLabel(String roleCode, String rawRoleLabel) {
        String cleanLabel = rawRoleLabel == null ? "" : rawRoleLabel.trim();
        String normCode = roleCode == null ? "" : roleCode.trim().replaceAll("\\s+", " ").toUpperCase(Locale.ROOT);
        if ("MAGANG".equals(normCode) || normCode.startsWith("MGG") || "MAGANG".equalsIgnoreCase(cleanLabel)) {
            return "Magang";
        }
        if (!cleanLabel.isEmpty()) return cleanLabel;
        switch (normCode) {
            case "SPV": return "Supervisor Shift";
            case "ASS. SPV": return "Assistant Supervisor";
            case "DCS 1": return "DCS 1";
            case "DCS 2": return "DCS 2";
            case "KL":
            case "KORLAP": return "Koordinator Lapangan";
            case "LAP 1": return "Lapangan 1";
            case "LAP 2": return "Lapangan 2";
            case "LAP 3": return "Lapangan 3";
            default: return normCode;
        }
    }
}
