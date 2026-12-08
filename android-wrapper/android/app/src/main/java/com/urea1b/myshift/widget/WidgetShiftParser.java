package com.urea1b.myshift.widget;

import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class WidgetShiftParser {
    public static final TimeZone WIB_TZ = TimeZone.getTimeZone("Asia/Jakarta");

    private static final String[] MONTH_UPPER_FULL_ID = {
        "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI",
        "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
    };

    private static final String[] MONTH_UPPER_SHORT_ID = {
        "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
        "JUL", "AGU", "SEP", "OKT", "NOV", "DES"
    };

    private static final Pattern FOUR_HOUR_PATTERN =
        Pattern.compile("(?:^|[\\s/(\\-])4\\s*J(?:AM)?(?:\\s|[)\\-]|$)", Pattern.CASE_INSENSITIVE);
    private static final Pattern FOUR_HOUR_LEAD =
        Pattern.compile("^(II|I|P|S|M)(?:\\s*/\\s*(II|I|P|S|M))?(?:[\\s\\-()]+(.*))?$");
    private static final Pattern SLASH_LEFT =
        Pattern.compile("^(II|I|P|S|M|OFF)$");
    private static final Pattern SLASH_RIGHT_START =
        Pattern.compile("^(II|I|P|S|M|OFF|CUBES|CUTI|SAKIT|IZIN|DISPEN|SPPD|TRAINING)\\b");
    private static final Pattern WORD_II = Pattern.compile("\\bII\\b");
    private static final Pattern WORD_I = Pattern.compile("\\bI\\b");
    private static final Pattern LEAVE_PREFIX =
        Pattern.compile("^(CUBES|CUTI BESAR|CUTI|SAKIT|IZIN|DISPENSASI|DISPEN|SPPD|TRAINING|OFF)\\b(.*)$");
    private static final Pattern REG_SHIFT_WORD = Pattern.compile("\\b(P|S|M)\\b");
    private static final Pattern ROLE_OVERRIDE =
        Pattern.compile("^(II|I|P|S|M)(?:[\\s\\-()]+)(.+)$");

    private static final String[] LEAVE_KEYWORDS = {
        "CUBES", "CUTI BESAR", "CUTI", "SAKIT", "IZIN",
        "DISPENSASI", "DISPEN", "SPPD", "TRAINING", "OFF"
    };

    private WidgetShiftParser() {}

    public static final class ParsedShift {
        public final String badge;
        public final String category;

        public ParsedShift(String badge, String category) {
            this.badge = badge;
            this.category = category;
        }
    }

    public static ParsedShift parseShiftCell(String rawInput) {
        String rawValue = rawInput == null ? "" : rawInput.trim();
        if (rawValue.isEmpty()) {
            return new ParsedShift("", "NONE");
        }

        String upper = rawValue.toUpperCase(Locale.ROOT).replaceAll("\\s+", " ").trim();

        // 1. Lembur 4 jam ("4 jam" / "4j")
        if (FOUR_HOUR_PATTERN.matcher(upper).find()) {
            Matcher m = FOUR_HOUR_LEAD.matcher(upper);
            String baseCode = m.matches() && m.group(1) != null ? m.group(1) : "P";
            return new ParsedShift(baseCode + "+", baseCode);
        }

        // 2. Kode bersegmen "/" (evaluasi \bII\b lebih dulu daripada \bI\b)
        if (upper.contains("/")) {
            int slashIdx = upper.indexOf('/');
            String leftRaw = upper.substring(0, slashIdx).trim();
            String rightRaw = upper.substring(slashIdx + 1).trim();

            Matcher leftMatcher = SLASH_LEFT.matcher(leftRaw);
            String leftCode = leftMatcher.matches() ? leftMatcher.group(1) : "";

            String rightScan = rightRaw
                .replaceAll("[()\\[\\]\\-–—_]+", " ")
                .replaceAll("\\s+", " ")
                .trim();

            if (!leftCode.isEmpty() || SLASH_RIGHT_START.matcher(rightScan).find()) {
                String activeCode = leftCode.isEmpty() ? "P" : leftCode;
                boolean isOvertime = false;
                String restRoleRaw = rightScan;

                if (WORD_II.matcher(rightScan).find()) {
                    activeCode = "II";
                    isOvertime = true;
                    restRoleRaw = WORD_II.matcher(rightScan).replaceFirst(" ").replaceAll("\\s+", " ").trim();
                } else if (WORD_I.matcher(rightScan).find()) {
                    activeCode = "I";
                    isOvertime = true;
                    restRoleRaw = WORD_I.matcher(rightScan).replaceFirst(" ").replaceAll("\\s+", " ").trim();
                } else {
                    Matcher lm = LEAVE_PREFIX.matcher(rightScan);
                    if (lm.matches()) {
                        String leaveBadge = "CUTI BESAR".equals(lm.group(1)) ? "CUBES" : lm.group(1);
                        return new ParsedShift(leaveBadge, "OFF");
                    }
                    Matcher rm = REG_SHIFT_WORD.matcher(rightScan);
                    if (rm.find()) {
                        activeCode = rm.group(1);
                        restRoleRaw = REG_SHIFT_WORD.matcher(rightScan).replaceFirst(" ").replaceAll("\\s+", " ").trim();
                    }
                }

                String cleanedRole = cleanPositionLabel(restRoleRaw);
                boolean hasRole = !cleanedRole.isEmpty();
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

        // 3. Kode langsung
        if ("CUTI BESAR".equals(upper) || "CUBES".equals(upper)) {
            return new ParsedShift("CUBES", "OFF");
        }
        if ("ND".equals(upper)) {
            return new ParsedShift("ND", "NONE");
        }
        if ("P".equals(upper) || "S".equals(upper) || "M".equals(upper) || "I".equals(upper) || "II".equals(upper)) {
            return new ParsedShift(upper, upper);
        }
        for (String kw : LEAVE_KEYWORDS) {
            if (upper.equals(kw)) {
                return new ParsedShift(kw, "OFF");
            }
        }

        // 4. Alih tugas tanpa slash (mis. "II DCS 2", "M SPV")
        Matcher ov = ROLE_OVERRIDE.matcher(upper);
        if (ov.matches()) {
            String baseCode = ov.group(1);
            String cleanTail = ov.group(2)
                .replaceAll("[()\\[\\]\\-–—_]+", " ")
                .replaceAll("\\s+", " ")
                .trim();
            boolean hasRole = !cleanPositionLabel(cleanTail).isEmpty();
            return new ParsedShift(hasRole ? (baseCode + "*") : baseCode, baseCode);
        }

        // 5. Prefix cuti/izin dengan keterangan tambahan
        for (String kw : LEAVE_KEYWORDS) {
            if (upper.startsWith(kw)) {
                String badge = "CUTI BESAR".equals(kw) ? "CUBES" : kw;
                return new ParsedShift(badge, "OFF");
            }
        }

        // 6. Fallback teks bebas
        return new ParsedShift(upper, "NONE");
    }

    private static String cleanPositionLabel(String rawPos) {
        if (rawPos == null) return "";
        return rawPos
            .trim()
            .replaceFirst("(?i)^posisi\\s+", "")
            .replaceFirst("^[\\:\\-•()\\[\\]]+\\s*", "")
            .replaceAll("[()\\[\\]]+$", "")
            .replaceAll("\\s+", " ")
            .trim();
    }

    public static String normalizePersonName(String name) {
        if (name == null) return "";
        return name
            .trim()
            .toLowerCase(Locale.ROOT)
            .replaceAll("[.,]", " ")
            .replaceAll("\\s+", " ")
            .trim();
    }

    public static int[] getWibToday() {
        Calendar cal = Calendar.getInstance(WIB_TZ);
        return new int[] {
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH),
            cal.get(Calendar.DAY_OF_MONTH),
            cal.get(Calendar.HOUR_OF_DAY),
            cal.get(Calendar.MINUTE)
        };
    }

    public static int getRealCurrentYear() {
        return Math.max(WidgetStorage.MIN_YEAR, getWibToday()[0]);
    }

    public static int getRealCurrentMonth() {
        int[] today = getWibToday();
        if (today[0] < WidgetStorage.MIN_YEAR) {
            return WidgetStorage.MIN_MONTH;
        }
        return today[1];
    }

    public static String makeMonthKey(int year, int monthIndex) {
        return String.format(Locale.US, "%04d-%02d", year, monthIndex + 1);
    }

    public static String makeDateKey(int year, int monthIndex, int day) {
        return String.format(Locale.US, "%04d-%02d-%02d", year, monthIndex + 1, day);
    }

    public static String formatMonthHeaderLabel(int year, int monthIndex) {
        int realYear = getRealCurrentYear();
        int idx = Math.max(0, Math.min(11, monthIndex));
        if (year == realYear) {
            return MONTH_UPPER_FULL_ID[idx];
        }
        return MONTH_UPPER_SHORT_ID[idx] + " " + year;
    }

    public static String formatShortMonthName(int monthIndex) {
        int idx = Math.max(0, Math.min(11, monthIndex));
        return MONTH_UPPER_SHORT_ID[idx];
    }

    public static int getDaysInMonth(int year, int monthIndex) {
        Calendar cal = Calendar.getInstance(WIB_TZ);
        cal.clear();
        cal.set(year, monthIndex, 1, 12, 0, 0);
        return cal.getActualMaximum(Calendar.DAY_OF_MONTH);
    }

    public static int getFirstWeekdayIndex(int year, int monthIndex) {
        Calendar cal = Calendar.getInstance(WIB_TZ);
        cal.clear();
        cal.set(year, monthIndex, 1, 12, 0, 0);
        // Calendar.SUNDAY == 1 -> 0 (MIN) ... SATURDAY == 7 -> 6 (SAB)
        return cal.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY;
    }
}
