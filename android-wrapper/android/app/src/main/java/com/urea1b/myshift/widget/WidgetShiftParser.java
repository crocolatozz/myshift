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
    private static final Pattern FOUR_HOUR_PATTERN = Pattern.compile("(?:^|[\\s/(\\-])4\\s*J(?:AM)?(?:\\s|[)\\-]|$)");
    private static final Pattern FOUR_HOUR_LEAD_PATTERN = Pattern.compile("^(II|I|P|S|M)(?:\\s*/\\s*(II|I|P|S|M))?(?:[\\s\\-()]+(.*))?$");
    private static final Pattern PLUS_BADGE_PATTERN = Pattern.compile("^(II|I|P|S|M)\\+$");
    private static final Pattern LEFT_SHIFT_PATTERN = Pattern.compile("^(II|I|P|S|M|OFF)$");
    private static final Pattern RIGHT_SHIFT_START_PATTERN = Pattern.compile("^(II|I|P|S|M|OFF|CUBES|CUTI|SAKIT|IZIN|DISPEN|SPPD|TRAINING|SERTIFIKASI|SINERGI|ND)\\b");
    private static final Pattern TOKEN_II = Pattern.compile("\\bII\\b");
    private static final Pattern TOKEN_I = Pattern.compile("\\bI\\b");
    private static final Pattern LEAVE_RIGHT_PATTERN = Pattern.compile("^(CUBES|CUTI BESAR|CUTI|SAKIT|IZIN|DISPENSASI|DISPEN|SPPD|TRAINING|SERTIFIKASI|SINERGI|ND|OFF)\\b(.*)$");
    private static final Pattern REG_SHIFT_PATTERN = Pattern.compile("\\b(P|S|M)\\b");
    private static final Pattern ROLE_OVERRIDE_PATTERN = Pattern.compile("^(II|I|P|S|M)(?:[\\s\\-()*]+)(.*)$");
    private static final Pattern CYAN_EVENT_PATTERN = Pattern.compile("\\b(TRAINING|SERTIFIKASI|SPPD|SINERGI)\\b");
    private static final Pattern PELATIHAN_WORD_PATTERN = Pattern.compile("\\bPELATIHAN\\b");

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

    private static boolean isRegularOrOvertimeShift(String code) {
        return "II".equals(code) || "I".equals(code) || "P".equals(code) || "S".equals(code) || "M".equals(code);
    }

    private static String cleanPositionLabel(String rawPos) {
        if (rawPos == null) {
            return "";
        }
        return rawPos.trim()
            .replaceFirst("(?i)^posisi\\s+", "")
            .replaceFirst("^[:\\-•()\\[\\]*]+\\s*", "")
            .replaceAll("[()\\[\\]*]+$", "")
            .replaceAll("\\s+", " ")
            .trim();
    }

    private static String resolveStandardCategory(String code) {
        if (isRegularOrOvertimeShift(code)) {
            return code;
        }
        if ("ND".equals(code)) {
            return "ND";
        }
        if ("TRAINING".equals(code) || "SERTIFIKASI".equals(code) || "SPPD".equals(code) || "SINERGI".equals(code)) {
            return "CYAN";
        }
        if ("OFF".equals(code) || "CUTI".equals(code) || "CUBES".equals(code) || "SAKIT".equals(code) ||
            "IZIN".equals(code) || "DISPEN".equals(code) || "DISPENSASI".equals(code)) {
            return "OFF";
        }
        return null;
    }

    public static String resolveRoleDisplay(String rawLabel, String rawCode) {
        String label = rawLabel == null ? "" : rawLabel.trim();
        String code = rawCode == null ? "" : rawCode.trim().toUpperCase(Locale.US).replaceAll("\\s+", " ");
        if ("MAGANG".equals(code) || code.startsWith("MGG") || "MAGANG".equalsIgnoreCase(label)) {
            return "Magang";
        }
        if (!label.isEmpty()) {
            return label;
        }
        if ("SPV".equals(code) || "SUPERVISOR".equals(code)) return "Supervisor";
        if ("AST. SPV".equals(code) || "ASS. SPV".equals(code) || "ASS".equals(code) ||
            "AST. SUPERVISOR".equals(code) || "ASSISTANT SUPERVISOR".equals(code)) {
            return "Ast. Supervisor";
        }
        if ("DCS 1".equals(code) || "DCS I".equals(code)) return "Op. DCS 1";
        if ("DCS 2".equals(code) || "DCS II".equals(code)) return "Op. DCS 2";
        if ("KL".equals(code) || "KORLAP".equals(code) ||
            "KOORDINATOR LAPANGAN".equals(code) || "KOOR. LAPANGAN".equals(code)) {
            return "KORLAP";
        }
        if ("LAP 1".equals(code) || "OPERATOR 1".equals(code)) return "Op. Lap. 1";
        if ("LAP 2".equals(code) || "OPERATOR 2".equals(code)) return "Op. Lap. 2";
        if ("LAP 3".equals(code) || "OPERATOR 3".equals(code)) return "Op. Lap. 3";
        if (code.startsWith("ASSISTANT SUPERVISOR") || code.startsWith("AST. SUPERVISOR")) return "Ast. Supervisor";
        if (code.startsWith("SUPERVISOR")) return "Supervisor";
        if (code.contains("DCS II") || code.contains("DCS 2")) return "Op. DCS 2";
        if (code.contains("DCS I") || code.contains("DCS 1")) return "Op. DCS 1";
        if (code.contains("KOORDINATOR LAPANGAN") || code.contains("KOOR. LAPANGAN")) return "KORLAP";
        if (code.contains("LAP 1") || code.contains("OPERATOR 1")) return "Op. Lap. 1";
        if (code.contains("LAP 2") || code.contains("OPERATOR 2")) return "Op. Lap. 2";
        if (code.contains("LAP 3") || code.contains("OPERATOR 3")) return "Op. Lap. 3";
        return code;
    }

    public static ParsedShift parseCell(String rawInput) {
        if (rawInput == null) {
            return new ParsedShift("—", "NONE");
        }
        String raw = rawInput.trim();
        if (raw.isEmpty() || "-".equals(raw) || "—".equals(raw)) {
            return new ParsedShift("—", "NONE");
        }
        String upperRaw = raw.toUpperCase(Locale.US).replaceAll("\\s+", " ").trim();
        String upper = PELATIHAN_WORD_PATTERN.matcher(upperRaw).replaceAll("TRAINING");

        // 0. Jika sudah berupa kode + (mis. "P+", "M+"), pertahankan kategori warna shift asalnya
        Matcher plusMatcher = PLUS_BADGE_PATTERN.matcher(upper);
        if (plusMatcher.matches()) {
            String base = plusMatcher.group(1);
            return new ParsedShift(base + "+", base);
        }

        // 1. Cek pola lembur 4 jam ("4 jam" / "4j"), termasuk kombinasi seperti "M/II 4 JAM ASS" & "4J KL"
        if (FOUR_HOUR_PATTERN.matcher(upper).find()) {
            Matcher leadMatch = FOUR_HOUR_LEAD_PATTERN.matcher(upper);
            String baseCode = leadMatch.matches() ? leadMatch.group(1) : "P";
            return new ParsedShift(baseCode + "+", baseCode);
        }

        // 2. Cek kode bersegmen "/" (mis. "M / II DCS 2", "S/I ASS", "P/S", "P/S KL", "P/P KL")
        int slashIdx = upper.indexOf('/');
        if (slashIdx >= 0) {
            String leftRaw = upper.substring(0, slashIdx).trim();
            String rightRaw = upper.substring(slashIdx + 1).trim();
            Matcher leftMatch = LEFT_SHIFT_PATTERN.matcher(leftRaw);
            String leftCode = leftMatch.matches() ? leftMatch.group(1) : "";

            boolean rightHasStar = rightRaw.contains("*");
            String rightScan = rightRaw
                .replaceAll("[*()\\[\\]\\-–—_]+", " ")
                .replaceAll("\\s+", " ")
                .trim();

            if (!leftCode.isEmpty() || RIGHT_SHIFT_START_PATTERN.matcher(rightScan).find() || CYAN_EVENT_PATTERN.matcher(rightScan).find()) {
                Matcher cyanRight = CYAN_EVENT_PATTERN.matcher(rightScan);
                if (cyanRight.find()) {
                    String cyanBadge = cyanRight.group(1);
                    return new ParsedShift(cyanBadge, "CYAN");
                }

                String activeCode = !leftCode.isEmpty() ? leftCode : "P";
                boolean isOvertime = false;
                String restRoleRaw = rightScan;

                Matcher iiMatcher = TOKEN_II.matcher(rightScan);
                if (iiMatcher.find()) {
                    activeCode = "II";
                    isOvertime = true;
                    restRoleRaw = iiMatcher.replaceFirst(" ").replaceAll("\\s+", " ").trim();
                } else {
                    Matcher iMatcher = TOKEN_I.matcher(rightScan);
                    if (iMatcher.find()) {
                        activeCode = "I";
                        isOvertime = true;
                        restRoleRaw = iMatcher.replaceFirst(" ").replaceAll("\\s+", " ").trim();
                    } else {
                        Matcher leaveMatcher = LEAVE_RIGHT_PATTERN.matcher(rightScan);
                        if (leaveMatcher.matches()) {
                            String rawLeave = leaveMatcher.group(1);
                            String leaveBadge = "CUTI BESAR".equals(rawLeave) ? "CUBES" : rawLeave;
                            String leaveCat = resolveStandardCategory(leaveBadge);
                            return new ParsedShift(leaveBadge, leaveCat != null ? leaveCat : "OFF");
                        }

                        Matcher regMatcher = REG_SHIFT_PATTERN.matcher(rightScan);
                        if (regMatcher.find()) {
                            activeCode = regMatcher.group(1);
                            restRoleRaw = regMatcher.replaceFirst(" ").replaceAll("\\s+", " ").trim();
                        }
                    }
                }

                String roleLabel = cleanPositionLabel(restRoleRaw);
                boolean hasRole = !roleLabel.isEmpty() || rightHasStar;
                boolean isDifferentSwap = !leftCode.isEmpty() && !leftCode.equals(activeCode);

                if (hasRole) {
                    String badge = (isDifferentSwap && !isOvertime)
                        ? (leftCode + "/" + activeCode + "*")
                        : (activeCode + "*");
                    return new ParsedShift(badge, activeCode);
                }

                if (isDifferentSwap) {
                    return new ParsedShift(leftCode + "/" + activeCode, activeCode);
                }

                return new ParsedShift(activeCode, activeCode);
            }
        }

        // 3. Cek kode standar shift & kategori cuti/kuning/ND (termasuk CUBES = Cuti Besar)
        if ("CUTI BESAR".equals(upper) || "CUBES".equals(upper)) {
            return new ParsedShift("CUBES", "OFF");
        }

        String stdCat = resolveStandardCategory(upper);
        if (stdCat != null) {
            return new ParsedShift(upper, stdCat);
        }

        // 4. Cek alih tugas / lembur posisi tanpa garis miring: mis. "II DCS 2", "P ASS", "II*KORLAP", "P*"
        Matcher roleOverride = ROLE_OVERRIDE_PATTERN.matcher(upper);
        if (roleOverride.matches()) {
            String baseCode = roleOverride.group(1);
            String rawTail = roleOverride.group(2) == null ? "" : roleOverride.group(2);
            String cleanTail = cleanPositionLabel(
                rawTail.replaceAll("[*()\\[\\]\\-–—_]+", " ").replaceAll("\\s+", " ").trim()
            );
            Matcher cyanTail = CYAN_EVENT_PATTERN.matcher(cleanTail);
            if (cyanTail.find()) {
                String cyanBadge = cyanTail.group(1);
                return new ParsedShift(cyanBadge, "CYAN");
            }
            boolean hasStar = !cleanTail.isEmpty() || upper.contains("*");
            return new ParsedShift(hasStar ? (baseCode + "*") : baseCode, baseCode);
        }

        // 5. Cek kategori cuti/merah, kelompok kuning, atau ND dengan keterangan tambahan
        Matcher tailMatcher = LEAVE_RIGHT_PATTERN.matcher(upper);
        if (tailMatcher.matches()) {
            String kw = tailMatcher.group(1);
            String badge = "CUTI BESAR".equals(kw) ? "CUBES" : kw;
            String cat = resolveStandardCategory(badge);
            return new ParsedShift(badge, cat != null ? cat : "OFF");
        }

        // 6. Fallback aman untuk teks bebas / custom (misal LIBURAN, PATIGENI)
        return new ParsedShift(upper, "NONE");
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
                        resolveRoleDisplay(
                            r.optString("roleLabel", r.optString("jabatan", "")),
                            r.optString("roleCode", "")
                        )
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
                    : resolveRoleDisplay(
                        item.optString("roleLabel", item.optString("jabatan", "")),
                        item.optString("roleCode", "")
                    );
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
