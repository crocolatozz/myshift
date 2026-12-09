package com.urea1b.myshift.widget;

import java.util.Calendar;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

public final class WidgetShiftParser {
    private static final TimeZone WIB_TZ = TimeZone.getTimeZone("Asia/Jakarta");

    private static final String[] MONTH_UPPER_FULL = {
        "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI",
        "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
    };

    private static final String[] MONTH_UPPER_SHORT = {
        "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
        "JUL", "AGU", "SEP", "OKT", "NOV", "DES"
    };

    private static final Pattern NUMERIC_NIK_PATTERN = Pattern.compile("^\\d+$");
    private static final Pattern LEADING_SHIFT_II = Pattern.compile("^II(?![A-Z0-9])");
    private static final Pattern LEADING_SHIFT_I = Pattern.compile("^I(?![A-Z0-9])");
    private static final Pattern TOKEN_II = Pattern.compile("\\bII\\b");
    private static final Pattern TOKEN_I = Pattern.compile("\\bI\\b");

    private WidgetShiftParser() {}

    public static int[] getWibToday() {
        Calendar cal = Calendar.getInstance(WIB_TZ);
        return new int[] {
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH),
            cal.get(Calendar.DAY_OF_MONTH)
        };
    }

    public static int getRealCurrentYear() {
        return Math.max(WidgetStorage.MIN_YEAR, getWibToday()[0]);
    }

    public static String makeMonthKey(int year, int monthIndex) {
        return String.format(Locale.US, "%04d-%02d", year, monthIndex + 1);
    }

    public static String makeDateKey(int year, int monthIndex, int day) {
        return String.format(Locale.US, "%04d-%02d-%02d", year, monthIndex + 1, day);
    }

    public static int getDaysInMonth(int year, int monthIndex) {
        Calendar cal = Calendar.getInstance(WIB_TZ);
        cal.set(Calendar.YEAR, year);
        cal.set(Calendar.MONTH, monthIndex);
        cal.set(Calendar.DAY_OF_MONTH, 1);
        return cal.getActualMaximum(Calendar.DAY_OF_MONTH);
    }

    public static int getFirstWeekdayIndex(int year, int monthIndex) {
        Calendar cal = Calendar.getInstance(WIB_TZ);
        cal.set(Calendar.YEAR, year);
        cal.set(Calendar.MONTH, monthIndex);
        cal.set(Calendar.DAY_OF_MONTH, 1);
        int dow = cal.get(Calendar.DAY_OF_WEEK); // SUNDAY = 1 .. SATURDAY = 7
        return dow - 1;
    }

    public static String formatMonthHeaderLabel(int year, int monthIndex) {
        int clampedMonth = Math.max(0, Math.min(11, monthIndex));
        if (year == getRealCurrentYear()) {
            return MONTH_UPPER_FULL[clampedMonth];
        }
        return MONTH_UPPER_SHORT[clampedMonth] + " " + year;
    }

    public static String formatShortMonthName(int monthIndex) {
        int clampedMonth = Math.max(0, Math.min(11, monthIndex));
        return MONTH_UPPER_SHORT[clampedMonth];
    }

    public static String formatCompactSync(String rawSync) {
        if (rawSync == null) {
            return "";
        }
        String clean = rawSync.trim();
        if (clean.isEmpty() || "-".equals(clean)) {
            return "";
        }
        return clean.replace(" WIB", "").trim();
    }

    public static final class ParsedShift {
        public final String code;
        public final String category;

        public ParsedShift(String code, String category) {
            this.code = code;
            this.category = category;
        }
    }

    public static ParsedShift parseCell(String rawInput) {
        if (rawInput == null) {
            return new ParsedShift("—", "NONE");
        }
        String raw = rawInput.trim();
        if (raw.isEmpty() || "-".equals(raw) || "—".equals(raw)) {
            return new ParsedShift("—", "NONE");
        }
        String upper = raw.toUpperCase(Locale.US).replaceAll("\\s+", " ").trim();

        // Hapus catatan substitusi posisi setelah tanda *
        String mainExpr = upper;
        int starIdx = mainExpr.indexOf('*');
        if (starIdx >= 0) {
            mainExpr = mainExpr.substring(0, starIdx).trim();
        }

        if (mainExpr.contains("/")) {
            String[] parts = mainExpr.split("/");
            String afterSlash = parts[parts.length - 1].trim();
            if (TOKEN_II.matcher(afterSlash).find()) {
                return new ParsedShift("II", "II");
            }
            if (TOKEN_I.matcher(afterSlash).find()) {
                return new ParsedShift("I", "I");
            }
            ParsedShift resolved = parseSingleToken(afterSlash);
            if (!"NONE".equals(resolved.category) || !"—".equals(resolved.code)) {
                return resolved;
            }
        }

        return parseSingleToken(mainExpr);
    }

    private static ParsedShift parseSingleToken(String token) {
        if (token == null || token.isEmpty()) {
            return new ParsedShift("—", "NONE");
        }
        String upper = token.toUpperCase(Locale.US).trim();
        boolean hasPlus = upper.endsWith("+") || upper.contains("+ ");
        String base = upper.replace("+", "").trim();

        if ("OFF".equals(base) || base.startsWith("OFF ")) {
            return new ParsedShift("OFF", "OFF");
        }
        if ("ND".equals(base) || base.startsWith("ND ")) {
            return new ParsedShift("ND", "NONE");
        }
        if (base.contains("CUBES") || base.contains("CUTI BESAR")) {
            return new ParsedShift("CUBES", "OFF");
        }
        if (base.startsWith("CUTI")) {
            return new ParsedShift("CUTI", "OFF");
        }
        if (base.startsWith("SAKIT")) {
            return new ParsedShift("SAKIT", "OFF");
        }
        if (base.startsWith("IZIN")) {
            return new ParsedShift("IZIN", "OFF");
        }
        if (base.startsWith("DISPEN")) {
            return new ParsedShift("DISPEN", "OFF");
        }
        if (base.startsWith("SPPD")) {
            return new ParsedShift("SPPD", "NONE");
        }
        if (base.startsWith("TRAINING")) {
            return new ParsedShift("TRN", "NONE");
        }
        if (LEADING_SHIFT_II.matcher(base).find()) {
            return new ParsedShift("II", "II");
        }
        if (LEADING_SHIFT_I.matcher(base).find()) {
            return new ParsedShift("I", "I");
        }
        if ("P".equals(base) || base.startsWith("P ")) {
            return new ParsedShift(hasPlus ? "P+" : "P", "P");
        }
        if ("S".equals(base) || base.startsWith("S ")) {
            return new ParsedShift(hasPlus ? "S+" : "S", "S");
        }
        if ("M".equals(base) || base.startsWith("M ")) {
            return new ParsedShift(hasPlus ? "M+" : "M", "M");
        }

        String shortCustom = base.length() > 5 ? base.substring(0, 5) : base;
        return new ParsedShift(shortCustom, "NONE");
    }

    public static String normalizeName(String raw) {
        if (raw == null) {
            return "";
        }
        return raw.trim()
            .toLowerCase(Locale.US)
            .replaceAll("[.,]", " ")
            .replaceAll("\\s+", " ")
            .trim();
    }

    public static String buildChangelogEntryDedupKey(
        String nik,
        String dateKey,
        String oldToken,
        String newToken,
        String editedAt
    ) {
        String safeNik = nik == null ? "" : nik.trim();
        String safeDate = dateKey == null ? "" : dateKey.trim();
        String fromTok = (oldToken == null ? "" : oldToken.trim().toUpperCase(Locale.US).replaceAll("\\s+", " "));
        String toTok = (newToken == null ? "" : newToken.trim().toUpperCase(Locale.US).replaceAll("\\s+", " "));
        String when = editedAt == null ? "" : editedAt.trim();
        return safeNik + "|" + safeDate + "|" + fromTok + "|" + toTok + "|" + when;
    }

    public static Map<String, JSONObject> buildSnapshotsFromGasPayload(
        JSONObject payload,
        String activeNik,
        String activeName,
        Set<String> readKeys
    ) {
        Map<String, JSONObject> result = new HashMap<>();
        if (payload == null || activeNik == null || activeNik.trim().isEmpty()) {
            return result;
        }
        String targetNik = activeNik.trim();
        if (!NUMERIC_NIK_PATTERN.matcher(targetNik).matches()) {
            return result;
        }
        String normTargetName = normalizeName(activeName);

        // 1. Kumpulkan assignment per period (roles)
        Map<String, String[]> assignByPeriod = new HashMap<>();
        JSONArray rolesArr = payload.optJSONArray("roles");
        if (rolesArr != null) {
            for (int i = 0; i < rolesArr.length(); i++) {
                JSONObject r = rolesArr.optJSONObject(i);
                if (r == null) continue;
                String rNik = r.optString("nik", "").trim();
                String rName = normalizeName(r.optString("nama", r.optString("name", "")));
                boolean match = targetNik.equals(rNik) || (!normTargetName.isEmpty() && normTargetName.equals(rName));
                if (!match) continue;
                String period = r.optString("period", "").trim();
                if (period.length() >= 7) {
                    period = period.substring(0, 7);
                    assignByPeriod.put(period, new String[] {
                        r.optString("group", r.optString("grup", "")).trim(),
                        r.optString("roleLabel", r.optString("jabatan", r.optString("roleCode", ""))).trim()
                    });
                }
            }
        }

        // 2. Kumpulkan log perubahan per dateKey yang belum dibaca
        Map<String, Boolean> unreadDates = new HashMap<>();
        JSONArray logsArr = payload.optJSONArray("logs");
        if (logsArr != null) {
            for (int i = 0; i < logsArr.length(); i++) {
                JSONObject log = logsArr.optJSONObject(i);
                if (log == null) continue;
                String lNik = log.optString("nik", "").trim();
                String lName = normalizeName(log.optString("nama", log.optString("name", "")));
                boolean match = targetNik.equals(lNik) || (!normTargetName.isEmpty() && normTargetName.equals(lName));
                if (!match) continue;

                String dateKey = log.optString("dateKey", log.optString("date", "")).trim();
                if (dateKey.length() < 10) continue;
                dateKey = dateKey.substring(0, 10);

                String oldTok = log.optString(
                    "oldCode",
                    log.optString("oldValue", log.optString("from", log.optString("before", "")))
                ).trim();
                String newTok = log.optString(
                    "newCode",
                    log.optString("newValue", log.optString("to", log.optString("after", "")))
                ).trim();
                if (oldTok.equalsIgnoreCase(newTok)) continue;

                String editedAt = log.optString("editedAt", log.optString("timestamp", log.optString("editedAtWib", ""))).trim();
                String dedupKey = buildChangelogEntryDedupKey(targetNik, dateKey, oldTok, newTok, editedAt);

                boolean isRead = readKeys != null && (readKeys.contains(dedupKey) || readKeys.contains(dateKey));
                if (!isRead) {
                    unreadDates.put(dateKey, Boolean.TRUE);
                }
            }
        }

        // 3. Kumpulkan jadwal per periode (>= 2027-01)
        String lastSync = formatCompactSync(payload.optString("lastSync", payload.optString("lastSyncFormatted", "")));

        JSONArray schedulesArr = payload.optJSONArray("schedules");
        if (schedulesArr != null) {
            for (int i = 0; i < schedulesArr.length(); i++) {
                JSONObject item = schedulesArr.optJSONObject(i);
                if (item == null) continue;
                String sNik = item.optString("nik", "").trim();
                String sName = normalizeName(item.optString("nama", item.optString("name", "")));
                boolean match = targetNik.equals(sNik) || (!normTargetName.isEmpty() && normTargetName.equals(sName));
                if (!match) continue;

                String period = item.optString("period", "").trim();
                if (period.length() >= 7) {
                    period = period.substring(0, 7);
                }
                if (!period.matches("^\\d{4}-\\d{2}$")) continue;
                int year = Integer.parseInt(period.substring(0, 4));
                if (year < WidgetStorage.MIN_YEAR) continue;

                int monthIndex = Integer.parseInt(period.substring(5, 7)) - 1;
                if (monthIndex < 0 || monthIndex > 11) continue;
                int daysInMonth = getDaysInMonth(year, monthIndex);

                JSONArray rawDaysArr = item.optJSONArray("days");
                JSONObject rawDaysObj = rawDaysArr == null ? item.optJSONObject("days") : null;
                if (rawDaysArr == null && rawDaysObj == null) continue;

                JSONArray daysArr = new JSONArray();
                for (int d = 1; d <= daysInMonth; d++) {
                    String rawVal = rawDaysArr != null
                        ? rawDaysArr.optString(d - 1, "")
                        : rawDaysObj.optString(String.valueOf(d), "");
                    ParsedShift parsed = parseCell(rawVal);
                    String dateKey = makeDateKey(year, monthIndex, d);
                    boolean isUnread = Boolean.TRUE.equals(unreadDates.get(dateKey));
                    try {
                        JSONObject dayObj = new JSONObject();
                        dayObj.put("d", d);
                        dayObj.put("code", parsed.code);
                        dayObj.put("cat", parsed.category);
                        dayObj.put("unread", isUnread);
                        daysArr.put(dayObj);
                    } catch (Exception ignored) {
                    }
                }

                String[] assign = assignByPeriod.get(period);
                String groupVal = (assign != null && !assign[0].isEmpty())
                    ? assign[0]
                    : item.optString("group", item.optString("grup", "")).trim();
                String roleVal = (assign != null && !assign[1].isEmpty())
                    ? assign[1]
                    : item.optString("roleLabel", item.optString("jabatan", item.optString("roleCode", ""))).trim();
                try {
                    JSONObject snap = new JSONObject();
                    snap.put("period", period);
                    snap.put("published", true);
                    snap.put("group", groupVal);
                    snap.put("roleLabel", roleVal);
                    snap.put("updatedAt", lastSync);
                    snap.put("days", daysArr);
                    result.put(period, snap);
                } catch (Exception ignored) {
                }
            }
        }

        JSONObject schedulesObj = payload.optJSONObject("schedules");
        if (schedulesObj != null) {
            Iterator<String> periodKeys = schedulesObj.keys();
            while (periodKeys.hasNext()) {
                String period = periodKeys.next();
                if (!period.matches("^\\d{4}-\\d{2}$")) continue;
                int year = Integer.parseInt(period.substring(0, 4));
                if (year < WidgetStorage.MIN_YEAR) continue;

                JSONObject periodBlock = schedulesObj.optJSONObject(period);
                if (periodBlock == null) continue;

                JSONObject rawCells = findPersonScheduleInBlock(periodBlock, targetNik, normTargetName);
                if (rawCells == null) continue;

                int monthIndex = Integer.parseInt(period.substring(5, 7)) - 1;
                if (monthIndex < 0 || monthIndex > 11) continue;
                int daysInMonth = getDaysInMonth(year, monthIndex);
                JSONArray daysArr = new JSONArray();
                for (int d = 1; d <= daysInMonth; d++) {
                    String rawVal = rawCells.optString(String.valueOf(d), "");
                    ParsedShift parsed = parseCell(rawVal);
                    String dateKey = makeDateKey(year, monthIndex, d);
                    boolean isUnread = Boolean.TRUE.equals(unreadDates.get(dateKey));
                    try {
                        JSONObject dayObj = new JSONObject();
                        dayObj.put("d", d);
                        dayObj.put("code", parsed.code);
                        dayObj.put("cat", parsed.category);
                        dayObj.put("unread", isUnread);
                        daysArr.put(dayObj);
                    } catch (Exception ignored) {
                    }
                }

                String[] assign = assignByPeriod.get(period);
                try {
                    JSONObject snap = new JSONObject();
                    snap.put("period", period);
                    snap.put("published", true);
                    snap.put("group", assign != null ? assign[0] : "");
                    snap.put("roleLabel", assign != null ? assign[1] : "");
                    snap.put("updatedAt", lastSync);
                    snap.put("days", daysArr);
                    result.put(period, snap);
                } catch (Exception ignored) {
                }
            }
        }

        return result;
    }

    private static JSONObject findPersonScheduleInBlock(JSONObject periodBlock, String targetNik, String normTargetName) {
        if (periodBlock.has(targetNik)) {
            JSONObject direct = periodBlock.optJSONObject(targetNik);
            if (direct != null) {
                return direct.has("days") ? direct.optJSONObject("days") : direct;
            }
        }
        JSONObject byNik = periodBlock.optJSONObject("byNik");
        if (byNik != null && byNik.has(targetNik)) {
            JSONObject entry = byNik.optJSONObject(targetNik);
            if (entry != null) {
                return entry.has("days") ? entry.optJSONObject("days") : entry;
            }
        }
        JSONArray rows = periodBlock.optJSONArray("rows");
        if (rows != null) {
            for (int i = 0; i < rows.length(); i++) {
                JSONObject row = rows.optJSONObject(i);
                if (row == null) continue;
                String rNik = row.optString("nik", "").trim();
                String rName = normalizeName(row.optString("nama", row.optString("name", "")));
                if (targetNik.equals(rNik) || (!normTargetName.isEmpty() && normTargetName.equals(rName))) {
                    JSONObject days = row.optJSONObject("days");
                    return days != null ? days : row;
                }
            }
        }
        return null;
    }
}
