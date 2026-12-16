package com.urea1b.myshift.widget;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

public final class WidgetShiftParser {
    private static final TimeZone WIB_TZ = TimeZone.getTimeZone("Asia/Jakarta");

    public static final String[] CANONICAL_ROLE_KEYS = {
        "SPV", "AST. SPV", "DCS 1", "DCS 2", "KORLAP", "OP LAP1", "OP LAP2", "OP LAP3"
    };

    private static final String[] MONTH_UPPER_FULL = {
        "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI",
        "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
    };

    private static final String[] MONTH_UPPER_SHORT = {
        "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
        "JUL", "AGU", "SEP", "OKT", "NOV", "DES"
    };

    private static final class CanonicalRoleRule {
        final Pattern pattern;
        final String key;

        CanonicalRoleRule(String regexBody, String key) {
            this.pattern = Pattern.compile("(?:^|[^A-Z0-9])" + regexBody + "(?=$|[^A-Z0-9])");
            this.key = key;
        }
    }

    private static final List<CanonicalRoleRule> CANONICAL_ROLE_RULES = new ArrayList<>();
    private static final Map<String, String> CANONICAL_ROLE_LABELS = new HashMap<>();
    private static final Set<String> CYAN_CODES = new HashSet<>();
    private static final Set<String> SAKIT_CODES = new HashSet<>();

    static {
        String[][] rules = {
            { "KOORDINATOR\\s+LAPANGAN", "KORLAP" },
            { "ASSISTANT\\s+SUPERVISOR", "AST. SPV" },
            { "AST\\.?\\s*SUPERVISOR", "AST. SPV" },
            { "ASS\\.?\\s*SUPERVISOR", "AST. SPV" },
            { "KOOR\\.?\\s*LAPANGAN", "KORLAP" },
            { "OPERATOR\\s*1", "OP LAP1" },
            { "OPERATOR\\s*2", "OP LAP2" },
            { "OPERATOR\\s*3", "OP LAP3" },
            { "OP\\.?\\s*LAP\\.?\\s*1", "OP LAP1" },
            { "OP\\.?\\s*LAP\\.?\\s*2", "OP LAP2" },
            { "OP\\.?\\s*LAP\\.?\\s*3", "OP LAP3" },
            { "SUPERVISOR", "SPV" },
            { "OP\\.?\\s*DCS\\s*II", "DCS 2" },
            { "OP\\.?\\s*DCS\\s*I", "DCS 1" },
            { "OP\\.?\\s*DCS\\s*1", "DCS 1" },
            { "OP\\.?\\s*DCS\\s*2", "DCS 2" },
            { "AST\\.?\\s*SPV", "AST. SPV" },
            { "ASS\\.?\\s*SPV", "AST. SPV" },
            { "FM\\.?\\s*DCS", "AST. SPV" },
            { "F\\.?\\s*DCS", "AST. SPV" },
            { "FM\\.?\\s*LAP", "KORLAP" },
            { "OP\\s+III", "OP LAP3" },
            { "OP\\s+II", "OP LAP2" },
            { "OP\\s+I", "OP LAP1" },
            { "DCS\\s*II", "DCS 2" },
            { "DCS\\s*I", "DCS 1" },
            { "FMDCS", "AST. SPV" },
            { "KARLAP", "KORLAP" },
            { "KORLAP", "KORLAP" },
            { "LAP\\s*1", "OP LAP1" },
            { "LAP\\s*2", "OP LAP2" },
            { "LAP\\s*3", "OP LAP3" },
            { "DCS\\s*1", "DCS 1" },
            { "DCS\\s*2", "DCS 2" },
            { "OP\\s*1", "OP LAP1" },
            { "OP\\s*2", "OP LAP2" },
            { "OP\\s*3", "OP LAP3" },
            { "ASPV", "AST. SPV" },
            { "ASVP", "AST. SPV" },
            { "DSC2", "DCS 2" },
            { "DC2", "DCS 2" },
            { "ASS", "AST. SPV" },
            { "SPV", "SPV" },
            { "FML", "KORLAP" },
            { "K\\.L", "KORLAP" },
            { "KL", "KORLAP" },
            { "FL", "KORLAP" },
            { "AS", "AST. SPV" }
        };
        for (String[] pair : rules) {
            CANONICAL_ROLE_RULES.add(new CanonicalRoleRule(pair[0], pair[1]));
        }

        CANONICAL_ROLE_LABELS.put("SPV", "Supervisor");
        CANONICAL_ROLE_LABELS.put("AST. SPV", "Ast. Supervisor");
        CANONICAL_ROLE_LABELS.put("DCS 1", "Op. DCS 1");
        CANONICAL_ROLE_LABELS.put("DCS 2", "Op. DCS 2");
        CANONICAL_ROLE_LABELS.put("KORLAP", "KORLAP");
        CANONICAL_ROLE_LABELS.put("OP LAP1", "Op. Lap. 1");
        CANONICAL_ROLE_LABELS.put("OP LAP2", "Op. Lap. 2");
        CANONICAL_ROLE_LABELS.put("OP LAP3", "Op. Lap. 3");

        CYAN_CODES.add("TRAINING");
        CYAN_CODES.add("SERTIFIKASI");
        CYAN_CODES.add("SPPD");
        CYAN_CODES.add("SINERGI");
        CYAN_CODES.add("WORKSHOP");
        CYAN_CODES.add("DISPEN");
        CYAN_CODES.add("SPKG");
        CYAN_CODES.add("PUK");
        CYAN_CODES.add("PATIGENI");

        SAKIT_CODES.add("SAKIT");
        SAKIT_CODES.add("OPNAM");
    }

    private static final Pattern NUMERIC_NIK_PATTERN = Pattern.compile("^\\d+$");
    private static final Pattern PLUS_BADGE_PATTERN = Pattern.compile("^(II|I|P|S|M)\\+$");
    private static final Pattern CUBES_WORD_PATTERN = Pattern.compile("\\b(CUTI\\s+BESAR|CUBES)\\b");
    private static final Pattern CUTI_WORD_PATTERN = Pattern.compile("\\bCUTI\\b(.*)$");
    private static final Pattern SAKIT_WORD_PATTERN = Pattern.compile("\\b(IZIN\\s+SAKIT|SAKIT|OPNAM)\\b(.*)$");
    private static final Pattern OM_WORD_PATTERN = Pattern.compile("\\bOM\\b");
    private static final Pattern O_PAREN_PATTERN = Pattern.compile("^O\\s*\\(([^)]+)\\)(.*)$");
    private static final Pattern O_PREFIX_PATTERN = Pattern.compile("^O(?:\\s+|/)(.+)$");
    private static final Pattern O_ATTACHED_PATTERN = Pattern.compile("^O(II|I|P|S)(?=$|[\\s+/*()\\-])(.*)$");
    private static final Pattern OFF_SPACE_PATTERN = Pattern.compile("^OFF\\s+(.+)$");
    private static final Pattern FOUR_SHIFT_INNER_PATTERN = Pattern.compile("^4\\s*(II|I|P|S|M)(?:[\\s\\-()*]+(.*))?$");
    private static final Pattern FOUR_ROLE_INNER_PATTERN = Pattern.compile("^4\\s*([A-Z][A-Z0-9.\\s]*)$");
    private static final Pattern FOUR_HOUR_WORD_PATTERN = Pattern.compile("(?:^|[\\s/(\\-])4\\s*J(?:AM)?(?=\\s|[)\\-A-Z0-9]|$)");
    private static final Pattern FOUR_IN_PAREN_PATTERN = Pattern.compile("\\(\\s*4(?:\\s*J(?:AM)?)?\\s*([A-Z0-9.\\s]+)\\)");
    private static final Pattern FOUR_HOUR_LEAD_PATTERN = Pattern.compile("^(II|I|P|S|M)(?:\\s*/\\s*(II|I|P|S|M))?(?:[\\s\\-()]+(.*))?$");
    private static final Pattern FOUR_HOUR_END_SHIFT_PATTERN = Pattern.compile("(?:^|\\s)(II|I|P|S|M)$");
    private static final Pattern FOUR_HOUR_STRIP_WORD_PATTERN = Pattern.compile("(?:^|[\\s/(\\-])4\\s*J(?:AM)?");
    private static final Pattern FOUR_HOUR_STRIP_PAREN_PATTERN = Pattern.compile("\\(\\s*4(?:\\s*J(?:AM)?)?\\s*([^)]*)\\)");
    private static final Pattern FOUR_HOUR_STRIP_DIGIT_PATTERN = Pattern.compile("(?:^|\\s)4(?=\\s*[A-Z])");
    private static final Pattern PURE_SHIFT_PATTERN = Pattern.compile("^(II|I|P|S|M)$");
    private static final Pattern ATTACHED_SHIFT_ROLE_PATTERN = Pattern.compile("^(II|I|P|S|M)([A-Z0-9][A-Z0-9.]*)$");
    private static final Pattern UNORDERED_LEAD_PATTERN = Pattern.compile("^(II|I|P|S|M)\\s+(.+)$");
    private static final Pattern UNORDERED_TRAIL_PATTERN = Pattern.compile("^(.+?)\\s+(II|I|P|S|M)$");
    private static final Pattern LEFT_SHIFT_PATTERN = Pattern.compile("^(II|I|P|S|M|OFF)$");
    private static final Pattern RIGHT_SHIFT_START_PATTERN = Pattern.compile("^(II|I|P|S|M)\\b");
    private static final Pattern TOKEN_II = Pattern.compile("\\bII\\b");
    private static final Pattern TOKEN_I = Pattern.compile("\\bI\\b");
    private static final Pattern LEAVE_RIGHT_PATTERN = Pattern.compile("^(CUBES|CUTI BESAR|CUTI|IZIN SAKIT|SAKIT|OPNAM|IZIN|DISPEN|SPPD|TRAINING|SERTIFIKASI|SINERGI|WORKSHOP|SPKG|PUK|PATIGENI|ND|OFF)\\b(.*)$");
    private static final Pattern REG_SHIFT_PATTERN = Pattern.compile("\\b(P|S|M)\\b");
    private static final Pattern ROLE_OVERRIDE_PATTERN = Pattern.compile("^(II|I|P|S|M)(?:[\\s\\-()*]+)(.*)$");
    private static final Pattern CYAN_EVENT_PATTERN = Pattern.compile("\\b(TRAINING|SERTIFIKASI|SPPD|SINERGI|WORKSHOP|DISPEN|SPKG|PUK|PATIGENI)\\b");
    private static final Pattern PELATIHAN_WORD_PATTERN = Pattern.compile("\\bPELATIHAN\\b");
    private static final Pattern DISPENSASI_WORD_PATTERN = Pattern.compile("\\bDISPENSASI\\b");
    private static final Pattern DISPENT_WORD_PATTERN = Pattern.compile("\\bDISPENT\\b");
    private static final Pattern OPNAME_WORD_PATTERN = Pattern.compile("\\bOPNAME\\b");
    private static final Pattern CUTI_BERSAMA_PATTERN = Pattern.compile(".*\\bCUTI\\s+BERSAMA\\b.*", Pattern.CASE_INSENSITIVE);
    private static final Pattern DMY_TIME_PATTERN = Pattern.compile("^(\\d{2}/\\d{2}/\\d{4}\\s+\\d{2}:\\d{2})");

    private static final Set<String> SKB_2027_HOLIDAY_DATES = new HashSet<>();
    private static final Set<String> FIXED_GREGORIAN_MONTH_DAYS = new HashSet<>();
    private static final Map<Integer, Set<String>> NATIVE_HOLIDAY_DATE_CACHE = new ConcurrentHashMap<>();
    private static final double ASTRO_DEG_TO_RAD = Math.PI / 180.0;

    static {
        String[] d2027 = {
            "2027-01-01", "2027-01-05", "2027-02-06", "2027-03-09", "2027-03-10", "2027-03-11",
            "2027-03-26", "2027-03-28", "2027-05-01", "2027-05-06", "2027-05-17", "2027-05-20",
            "2027-06-01", "2027-06-06", "2027-08-15", "2027-08-17", "2027-12-25"
        };
        for (String d : d2027) SKB_2027_HOLIDAY_DATES.add(d);

        FIXED_GREGORIAN_MONTH_DAYS.add("01-01");
        FIXED_GREGORIAN_MONTH_DAYS.add("05-01");
        FIXED_GREGORIAN_MONTH_DAYS.add("06-01");
        FIXED_GREGORIAN_MONTH_DAYS.add("08-17");
        FIXED_GREGORIAN_MONTH_DAYS.add("12-25");
    }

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
        int dow = cal.get(Calendar.DAY_OF_WEEK);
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

    public static boolean isWorkingShiftCategory(String category) {
        if (category == null) {
            return false;
        }
        String upper = category.trim().toUpperCase(Locale.US);
        return "P".equals(upper) || "S".equals(upper) || "M".equals(upper) || "I".equals(upper) || "II".equals(upper);
    }

    public static String normalizeDateKeyWib(String input) {
        if (input == null) {
            return null;
        }
        String str = input.trim();
        if (str.isEmpty()) {
            return null;
        }
        if (str.matches("^\\d{4}-\\d{2}-\\d{2}.*")) {
            String dk = str.substring(0, 10);
            int yr = Integer.parseInt(dk.substring(0, 4));
            if (yr >= WidgetStorage.MIN_YEAR) {
                if (str.length() == 10 || !str.contains("T")) {
                    return dk;
                }
            }
        }
        if (str.matches("^\\d{2}/\\d{2}/\\d{4}.*")) {
            String dk = str.substring(6, 10) + "-" + str.substring(3, 5) + "-" + str.substring(0, 2);
            int yr = Integer.parseInt(dk.substring(0, 4));
            return yr >= WidgetStorage.MIN_YEAR ? dk : null;
        }
        String[] isoPatterns = {
            "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
            "yyyy-MM-dd'T'HH:mm:ss'Z'",
            "yyyy-MM-dd HH:mm:ss",
            "yyyy-MM-dd HH:mm"
        };
        for (String pat : isoPatterns) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(pat, Locale.US);
                sdf.setTimeZone(pat.endsWith("'Z'") ? TimeZone.getTimeZone("UTC") : WIB_TZ);
                Date parsed = sdf.parse(str);
                if (parsed != null) {
                    SimpleDateFormat outFmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
                    outFmt.setTimeZone(WIB_TZ);
                    String dk = outFmt.format(parsed);
                    int yr = Integer.parseInt(dk.substring(0, 4));
                    return yr >= WidgetStorage.MIN_YEAR ? dk : null;
                }
            } catch (Exception ignored) {
            }
        }
        return null;
    }

    public static Set<String> extractHolidayDateKeys(JSONObject payload) {
        Set<String> result = new HashSet<>();
        if (payload == null) {
            return result;
        }
        JSONArray arr = payload.optJSONArray("holidays");
        if (arr != null) {
            for (int i = 0; i < arr.length(); i++) {
                JSONObject item = arr.optJSONObject(i);
                if (item == null) {
                    String rawStr = arr.optString(i, "").trim();
                    String dk = normalizeDateKeyWib(rawStr);
                    if (dk != null) {
                        result.add(dk);
                    }
                    continue;
                }
                String rawDate = item.optString("dateKey", item.optString("date", item.optString("tanggal", "")));
                String name = item.optString("name", item.optString("title", item.optString("label", item.optString("keterangan", "")))).trim();
                String dk = normalizeDateKeyWib(rawDate);
                if (dk != null && !name.isEmpty() && !CUTI_BERSAMA_PATTERN.matcher(name).matches()) {
                    result.add(dk);
                }
            }
            return result;
        }
        JSONObject obj = payload.optJSONObject("holidays");
        if (obj != null) {
            Iterator<String> keys = obj.keys();
            while (keys.hasNext()) {
                String k = keys.next();
                String name = obj.optString(k, "").trim();
                String dk = normalizeDateKeyWib(k);
                if (dk != null && !name.isEmpty() && !CUTI_BERSAMA_PATTERN.matcher(name).matches()) {
                    result.add(dk);
                }
            }
        }
        return result;
    }

    public static String cleanHolidayName(String rawName, boolean isTentative) {
        if (rawName == null || CUTI_BERSAMA_PATTERN.matcher(rawName).matches()) {
            return "";
        }
        String text = rawName
            .replace("*", "")
            .replaceAll("\\s*•\\s*", " ")
            .replaceFirst("(?i)^(?:Hari\\s+Libur\\s+Nasional|Libur\\s+Nasional)\\s+", "")
            .replaceAll("(?i)\\bHari\\s+Raya\\s+(Idul\\s*fitri|Idul\\s*adha)\\b", "$1")
            .replaceAll("(?i)\\bIdul\\s+Fitri\\b", "Idulfitri")
            .replaceAll("(?i)\\bIdul\\s+Adha\\b", "Iduladha")
            .replaceAll("(?i)\\bIsra['’]?\\s*Mi'?raj\\b", "Isra Mikraj")
            .replaceAll("(?i)\\bTahun\\s+Baru\\s+Saka\\b", "Saka")
            .replaceAll("(?i)\\bHijriah\\b", "H")
            .replaceAll("(?i)\\s*\\(Paskah\\)", "")
            .replaceAll("\\s+", " ")
            .trim();
        if (text.isEmpty()) {
            return "";
        }
        int maxBaseLen = isTentative ? 30 : 31;
        if (text.length() > maxBaseLen) {
            String sliced = text.substring(0, maxBaseLen);
            int lastSpace = sliced.lastIndexOf(' ');
            text = (lastSpace >= (maxBaseLen * 6) / 10 ? sliced.substring(0, lastSpace) : sliced).trim();
        }
        return isTentative ? (text + "*") : text;
    }

    public static Set<String> mergeHolidaySetsByYear(Set<String> existingDates, Set<String> incomingDates) {
        Map<String, Set<String>> byYear = new HashMap<>();
        if (existingDates != null) {
            for (String dk : existingDates) {
                if (dk != null && dk.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
                    String yr = dk.substring(0, 4);
                    Set<String> yrSet = byYear.get(yr);
                    if (yrSet == null) {
                        yrSet = new HashSet<>();
                        byYear.put(yr, yrSet);
                    }
                    yrSet.add(dk);
                }
            }
        }
        Map<String, Set<String>> incomingByYear = new HashMap<>();
        if (incomingDates != null) {
            for (String dk : incomingDates) {
                if (dk != null && dk.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
                    String yr = dk.substring(0, 4);
                    Set<String> yrSet = incomingByYear.get(yr);
                    if (yrSet == null) {
                        yrSet = new HashSet<>();
                        incomingByYear.put(yr, yrSet);
                    }
                    yrSet.add(dk);
                }
            }
        }
        for (Map.Entry<String, Set<String>> entry : incomingByYear.entrySet()) {
            if (!entry.getValue().isEmpty()) {
                byYear.put(entry.getKey(), entry.getValue());
            }
        }
        Set<String> merged = new HashSet<>();
        for (Set<String> yrSet : byYear.values()) {
            merged.addAll(yrSet);
        }
        return merged;
    }

    private static double astroSinD(double deg) {
        return Math.sin(deg * ASTRO_DEG_TO_RAD);
    }

    private static double astroCosD(double deg) {
        return Math.cos(deg * ASTRO_DEG_TO_RAD);
    }

    private static double astroNorm360(double deg) {
        return ((deg % 360.0) + 360.0) % 360.0;
    }

    private static double trueMoonPhaseJd(int k, double phase) {
        double kf = k + phase;
        double T = kf / 1236.85;
        double T2 = T * T;
        double T3 = T2 * T;
        double T4 = T3 * T;
        double jde =
            2451550.09766
                + 29.530588861 * kf
                + 0.00015437 * T2
                - 0.00000015 * T3
                + 0.00000000073 * T4;
        double E = 1.0 - 0.002516 * T - 0.0000074 * T2;
        double M = astroNorm360(2.5534 + 29.1053567 * kf - 0.0000014 * T2 - 0.00000011 * T3);
        double Mp = astroNorm360(
            201.5643 + 385.81693528 * kf + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4
        );
        double F = astroNorm360(
            160.7108 + 390.67050284 * kf - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4
        );
        double Om = astroNorm360(124.7746 - 1.56375588 * kf + 0.0020672 * T2 + 0.00000215 * T3);

        double corr = phase == 0.0
            ? -0.4072 * astroSinD(Mp)
                + 0.17241 * E * astroSinD(M)
                + 0.01608 * astroSinD(2.0 * Mp)
                + 0.01039 * astroSinD(2.0 * F)
                + 0.00739 * E * astroSinD(Mp - M)
                - 0.00514 * E * astroSinD(Mp + M)
                + 0.00208 * E * E * astroSinD(2.0 * M)
                - 0.00111 * astroSinD(Mp - 2.0 * F)
                - 0.00057 * astroSinD(Mp + 2.0 * F)
                + 0.00056 * E * astroSinD(2.0 * Mp + M)
                - 0.00042 * astroSinD(3.0 * Mp)
                + 0.00042 * E * astroSinD(M + 2.0 * F)
                + 0.00038 * E * astroSinD(M - 2.0 * F)
                - 0.00024 * E * astroSinD(2.0 * Mp - M)
                - 0.00017 * astroSinD(Om)
                - 0.00007 * astroSinD(Mp + 2.0 * M)
            : -0.40614 * astroSinD(Mp)
                + 0.17302 * E * astroSinD(M)
                + 0.01614 * astroSinD(2.0 * Mp)
                + 0.01043 * astroSinD(2.0 * F)
                + 0.00734 * E * astroSinD(Mp - M)
                - 0.00515 * E * astroSinD(Mp + M)
                + 0.00209 * E * E * astroSinD(2.0 * M)
                - 0.00111 * astroSinD(Mp - 2.0 * F)
                - 0.00057 * astroSinD(Mp + 2.0 * F)
                + 0.00056 * E * astroSinD(2.0 * Mp + M)
                - 0.00042 * astroSinD(3.0 * Mp)
                + 0.00042 * E * astroSinD(M + 2.0 * F)
                + 0.00038 * E * astroSinD(M - 2.0 * F)
                - 0.00024 * E * astroSinD(2.0 * Mp - M)
                - 0.00017 * astroSinD(Om)
                - 0.00007 * astroSinD(Mp + 2.0 * M);

        return jde + corr - (69.0 / 86400.0);
    }

    private static int jdToZInTz(double jd, int tzHours) {
        return (int) Math.floor(jd + 0.5 + (tzHours / 24.0));
    }

    private static int[] zToCalendarYmd(int z) {
        int alpha = (int) Math.floor((z - 1867216.25) / 36524.25);
        int A = z + 1 + alpha - (int) Math.floor(alpha / 4.0);
        int B = A + 1524;
        int C = (int) Math.floor((B - 122.1) / 365.25);
        int D = (int) Math.floor(365.25 * C);
        int E = (int) Math.floor((B - D) / 30.6001);
        int day = B - D - (int) Math.floor(30.6001 * E);
        int month = E < 14 ? E - 1 : E - 13;
        int year = month > 2 ? C - 4716 : C - 4715;
        return new int[] { year, month, day };
    }

    private static String zToDateKey(int z) {
        int[] ymd = zToCalendarYmd(z);
        return String.format(Locale.US, "%04d-%02d-%02d", ymd[0], ymd[1], ymd[2]);
    }

    private static int calendarToZ(int year, int month, int day) {
        int y = year;
        int m = month;
        if (m <= 2) {
            y -= 1;
            m += 12;
        }
        int A = (int) Math.floor(y / 100.0);
        int B = 2 - A + (int) Math.floor(A / 4.0);
        return (int) Math.floor(365.25 * (y + 4716))
            + (int) Math.floor(30.6001 * (m + 1))
            + day
            + B
            - 1524;
    }

    private static double sunEclipticLonDeg(double jd) {
        double T = (jd - 2451545.0) / 36525.0;
        double L0 = astroNorm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
        double M = astroNorm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
        double C =
            (1.914602 - 0.004817 * T) * astroSinD(M)
                + (0.019993 - 0.000101 * T) * astroSinD(2.0 * M)
                + 0.000289 * astroSinD(3.0 * M);
        return astroNorm360(L0 + C);
    }

    private static double moonSunElongationDeg(double jd) {
        double T = (jd - 2451545.0) / 36525.0;
        double D = astroNorm360(
            297.8501921
                + 445267.1114034 * T
                - 0.0018819 * T * T
                + (T * T * T) / 545868.0
                - (T * T * T * T) / 113065000.0
        );
        double M = astroNorm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
        double Mp = astroNorm360(
            134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + (T * T * T) / 69699.0
        );
        double F = astroNorm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T);

        double moonLonOffset =
            6.288774 * astroSinD(Mp)
                + 1.274027 * astroSinD(2.0 * D - Mp)
                + 0.658314 * astroSinD(2.0 * D)
                + 0.213618 * astroSinD(2.0 * Mp)
                - 0.185116 * astroSinD(M)
                - 0.114332 * astroSinD(2.0 * F);
        double sunEqCenter = 1.914602 * astroSinD(M) + 0.019993 * astroSinD(2.0 * M);
        double dLon = D + moonLonOffset - sunEqCenter;
        double moonLat =
            5.128122 * astroSinD(F)
                + 0.280602 * astroSinD(Mp + F)
                + 0.277693 * astroSinD(Mp - F);
        double cosPsi = astroCosD(dLon) * astroCosD(moonLat);
        return Math.acos(Math.max(-1.0, Math.min(1.0, cosPsi))) / ASTRO_DEG_TO_RAD;
    }

    private static int getHijriMonthStartWibZ(int hijriYear, int hijriMonth) {
        int monthsSince1449_01 = (hijriYear - 1449) * 12 + (hijriMonth - 1);
        double estJd = 2461563.5 + monthsSince1449_01 * 29.530588861;
        int k = (int) Math.round((estJd - 2451550.09766) / 29.530588861) - 1;
        double nmJd = trueMoonPhaseJd(k, 0.0);
        double targetWindowJd = estJd - 15.0;
        while (nmJd < targetWindowJd) {
            k += 1;
            nmJd = trueMoonPhaseJd(k, 0.0);
        }
        int zWib = jdToZInTz(nmJd, 7);
        double sunsetJd = zWib - 0.5 + (11.0 / 24.0);
        if (nmJd < sunsetJd && moonSunElongationDeg(sunsetJd) >= 6.35) {
            return zWib + 1;
        }
        return zWib + 2;
    }

    private static int computeEasterZ(int year) {
        int a = year % 19;
        int b = year / 100;
        int c = year % 100;
        int d = b / 4;
        int e = b % 4;
        int f = (b + 8) / 25;
        int g = (b - f + 1) / 3;
        int h = (19 * a + b - d - g + 15) % 30;
        int i = c / 4;
        int k = c % 4;
        int l = (32 + 2 * e + 2 * i - h - k) % 7;
        int m = (a + 11 * h + 22 * l) / 451;
        int month = (h + l - 7 * m + 114) / 31;
        int day = ((h + l - 7 * m + 114) % 31) + 1;
        return calendarToZ(year, month, day);
    }

    private static String computeChineseNewYearDateKey(int year) {
        int prevSolsticeZ = calendarToZ(year - 1, 12, 21);
        int kBase = (int) Math.floor((year - 2000) * 12.3685) - 4;
        int count = 19;
        double[] nmJds = new double[count];
        int[] nmZ8s = new int[count];
        for (int idx = 0; idx < count; idx++) {
            double jd = trueMoonPhaseJd(kBase + idx, 0.0);
            nmJds[idx] = jd;
            nmZ8s[idx] = jdToZInTz(jd, 8);
        }

        int m11Idx = -1;
        for (int i = 0; i < count - 1; i++) {
            int startZ = nmZ8s[i];
            int endZ = nmZ8s[i + 1];
            if (prevSolsticeZ >= startZ - 2 && prevSolsticeZ < endZ) {
                boolean hasSolstice = false;
                for (int z = startZ; z < endZ; z++) {
                    double lonStart = sunEclipticLonDeg(z - 0.5 - (8.0 / 24.0));
                    double lonEnd = sunEclipticLonDeg(z + 0.5 - (8.0 / 24.0));
                    if (lonStart <= 270.0 && lonEnd >= 270.0) {
                        hasSolstice = true;
                        break;
                    }
                }
                if (hasSolstice) {
                    m11Idx = i;
                    break;
                }
            }
        }
        if (m11Idx < 0) {
            for (int i = 0; i < count; i++) {
                int[] ymd = zToCalendarYmd(nmZ8s[i]);
                if (ymd[0] == year && ymd[1] <= 2) {
                    return zToDateKey(nmZ8s[i]);
                }
            }
            return year + "-02-01";
        }

        int m11NextIdx = -1;
        int nextSolsticeZ = calendarToZ(year, 12, 21);
        for (int i = m11Idx + 12; i < count - 1; i++) {
            int startZ = nmZ8s[i];
            int endZ = nmZ8s[i + 1];
            if (nextSolsticeZ >= startZ - 2 && nextSolsticeZ < endZ) {
                m11NextIdx = i;
                break;
            }
        }

        int offset = 2;
        if (m11NextIdx - m11Idx == 13) {
            boolean leap1 = (int) Math.floor(sunEclipticLonDeg(nmJds[m11Idx + 1]) / 30.0)
                == (int) Math.floor(sunEclipticLonDeg(nmJds[m11Idx + 2]) / 30.0);
            boolean leap2 = (int) Math.floor(sunEclipticLonDeg(nmJds[m11Idx + 2]) / 30.0)
                == (int) Math.floor(sunEclipticLonDeg(nmJds[m11Idx + 3]) / 30.0);
            if (leap1 || leap2) {
                offset = 3;
            }
        }
        return zToDateKey(nmZ8s[m11Idx + offset]);
    }

    private static String computeNyepiDateKey(int year) {
        int kStart = (int) Math.floor((year - 2000) * 12.3685) - 2;
        for (int k = kStart; k <= kStart + 10; k++) {
            double nmJd = trueMoonPhaseJd(k, 0.0);
            int z = jdToZInTz(nmJd, 7);
            int[] ymd = zToCalendarYmd(z);
            if (ymd[0] == year && ymd[1] == 3) {
                return zToDateKey(z + 1);
            }
        }
        return year + "-03-21";
    }

    private static String computeWaisakDateKey(int year) {
        int kStart = (int) Math.floor((year - 2000) * 12.3685);
        String lastMayKey = null;
        for (int k = kStart; k <= kStart + 10; k++) {
            double fmJd = trueMoonPhaseJd(k, 0.5);
            int z = jdToZInTz(fmJd, 7);
            int[] ymd = zToCalendarYmd(z);
            if (ymd[0] == year && ymd[1] == 5) {
                lastMayKey = zToDateKey(z);
            }
        }
        return lastMayKey != null ? lastMayKey : (year + "-05-15");
    }

    public static Set<String> generateNativeHolidayDateSetForYear(int year) {
        if (year < WidgetStorage.MIN_YEAR) {
            return new HashSet<>();
        }
        if (year == 2027) {
            return new HashSet<>(SKB_2027_HOLIDAY_DATES);
        }
        Set<String> cached = NATIVE_HOLIDAY_DATE_CACHE.get(year);
        if (cached != null) {
            return new HashSet<>(cached);
        }
        String yrPrefix = year + "-";
        Set<String> dates = new HashSet<>();
        for (String mmdd : FIXED_GREGORIAN_MONTH_DAYS) {
            dates.add(yrPrefix + mmdd);
        }

        int easterZ = computeEasterZ(year);
        for (int z : new int[] { easterZ - 2, easterZ, easterZ + 39 }) {
            String dk = zToDateKey(z);
            if (dk.startsWith(yrPrefix)) dates.add(dk);
        }

        String imlek = computeChineseNewYearDateKey(year);
        if (imlek.startsWith(yrPrefix)) dates.add(imlek);

        String nyepi = computeNyepiDateKey(year);
        if (nyepi.startsWith(yrPrefix)) dates.add(nyepi);

        String waisak = computeWaisakDateKey(year);
        if (waisak.startsWith(yrPrefix)) dates.add(waisak);

        int approxHijriYear = (int) Math.floor((year - 622) * 1.03069) + 1;
        for (int hy = approxHijriYear - 3; hy <= approxHijriYear + 2; hy++) {
            int idulfitri1Z = getHijriMonthStartWibZ(hy, 10);
            int[] hijriZs = {
                getHijriMonthStartWibZ(hy, 7) + 26,
                idulfitri1Z,
                idulfitri1Z + 1,
                getHijriMonthStartWibZ(hy, 12) + 9,
                getHijriMonthStartWibZ(hy, 1),
                getHijriMonthStartWibZ(hy, 3) + 11
            };
            for (int hz : hijriZs) {
                String dk = zToDateKey(hz);
                if (dk.startsWith(yrPrefix)) {
                    dates.add(dk);
                }
            }
        }

        NATIVE_HOLIDAY_DATE_CACHE.put(year, dates);
        return new HashSet<>(dates);
    }

    public static boolean isHolidayDateKey(String dateKey, Set<String> gasHolidayDates) {
        if (dateKey == null || !dateKey.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
            return false;
        }
        String yearPrefix = dateKey.substring(0, 5); // "YYYY-"
        if (gasHolidayDates != null && !gasHolidayDates.isEmpty()) {
            boolean hasYearGas = false;
            for (String dk : gasHolidayDates) {
                if (dk != null && dk.startsWith(yearPrefix)) {
                    hasYearGas = true;
                    break;
                }
            }
            if (hasYearGas) {
                return gasHolidayDates.contains(dateKey);
            }
        }
        int year;
        try {
            year = Integer.parseInt(dateKey.substring(0, 4));
        } catch (Exception e) {
            return false;
        }
        return generateNativeHolidayDateSetForYear(year).contains(dateKey);
    }

    public static String formatTimestampNoWib(String input) {
        if (input == null || input.trim().isEmpty()) {
            return "-";
        }
        String str = input.trim()
            .replaceFirst("(?i)\\s+WIB$", "")
            .replaceFirst("(?i)^Diubah\\s+", "")
            .trim();
        Matcher dmyMatcher = DMY_TIME_PATTERN.matcher(str);
        if (dmyMatcher.find()) {
            return dmyMatcher.group(1);
        }
        String[] patterns = {
            "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
            "yyyy-MM-dd'T'HH:mm:ss'Z'",
            "yyyy-MM-dd HH:mm:ss",
            "yyyy-MM-dd HH:mm"
        };
        for (String pat : patterns) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(pat, Locale.US);
                sdf.setTimeZone(pat.endsWith("'Z'") ? TimeZone.getTimeZone("UTC") : WIB_TZ);
                Date parsed = sdf.parse(str);
                if (parsed != null) {
                    SimpleDateFormat outFmt = new SimpleDateFormat("dd/MM/yyyy HH:mm", Locale.US);
                    outFmt.setTimeZone(WIB_TZ);
                    return outFmt.format(parsed);
                }
            } catch (Exception ignored) {
            }
        }
        return str.isEmpty() ? "-" : str;
    }

    public static final class ParsedShift {
        public final String code;
        public final String category;
        public final boolean isGold;
        public final boolean isOffMasuk;

        public ParsedShift(String code, String category) {
            this(code, category, false, false);
        }

        public ParsedShift(String code, String category, boolean isGold) {
            this(code, category, isGold, false);
        }

        public ParsedShift(String code, String category, boolean isGold, boolean isOffMasuk) {
            this.code = code;
            this.category = category;
            this.isGold = isGold;
            this.isOffMasuk = isOffMasuk;
        }
    }

    public static String canonicalizeRoleKey(String raw) {
        if (raw == null) {
            return null;
        }
        String upper = raw.toUpperCase(Locale.US)
            .replaceAll("[()\\[\\]*]+", " ")
            .replaceAll("\\s+", " ")
            .trim();
        if (upper.isEmpty() || "MAGANG".equals(upper) || upper.startsWith("MGG")) {
            return null;
        }
        for (CanonicalRoleRule rule : CANONICAL_ROLE_RULES) {
            if (rule.pattern.matcher(upper).find()) {
                return rule.key;
            }
        }
        return null;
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

    private static String normalizeCellSynonyms(String upperRaw) {
        String s = PELATIHAN_WORD_PATTERN.matcher(upperRaw).replaceAll("TRAINING");
        s = DISPENSASI_WORD_PATTERN.matcher(s).replaceAll("DISPEN");
        s = DISPENT_WORD_PATTERN.matcher(s).replaceAll("DISPEN");
        s = OPNAME_WORD_PATTERN.matcher(s).replaceAll("OPNAM");
        return s;
    }

    private static String resolveStandardCategory(String code) {
        if (isRegularOrOvertimeShift(code)) {
            return code;
        }
        if ("ND".equals(code)) {
            return "ND";
        }
        if (SAKIT_CODES.contains(code)) {
            return "SAKIT";
        }
        if (CYAN_CODES.contains(code)) {
            return "CYAN";
        }
        if ("OFF".equals(code) || "CUTI".equals(code) || "CUBES".equals(code) || "IZIN".equals(code)) {
            return "OFF";
        }
        return null;
    }

    private static String[] splitAttachedShiftToken(String token) {
        if (token == null) {
            return null;
        }
        String clean = token.trim();
        if (clean.isEmpty()
            || "OFF".equals(clean)
            || "OM".equals(clean)
            || "ND".equals(clean)
            || "CUTI".equals(clean)
            || "CUBES".equals(clean)
            || "SAKIT".equals(clean)
            || "OPNAM".equals(clean)
            || "IZIN".equals(clean)
            || CYAN_CODES.contains(clean)
            || isRegularOrOvertimeShift(clean)) {
            return null;
        }
        Matcher m = ATTACHED_SHIFT_ROLE_PATTERN.matcher(clean);
        if (!m.matches()) {
            return null;
        }
        String rest = m.group(2);
        if (canonicalizeRoleKey(rest) != null) {
            return new String[] { m.group(1), rest };
        }
        return null;
    }

    private static boolean shouldShowOverrideStar(String extractedCanonicalRole, String personCanonicalKey, boolean hasExplicitStar) {
        if (hasExplicitStar) {
            if (extractedCanonicalRole != null && personCanonicalKey != null) {
                return !extractedCanonicalRole.equals(personCanonicalKey);
            }
            return true;
        }
        if (extractedCanonicalRole == null) {
            return false;
        }
        if (personCanonicalKey == null) {
            return true;
        }
        return !extractedCanonicalRole.equals(personCanonicalKey);
    }

    private static String extractFourHourBaseShift(String upper) {
        Matcher leadMatch = FOUR_HOUR_LEAD_PATTERN.matcher(upper);
        if (leadMatch.matches()) {
            return leadMatch.group(1);
        }
        if (upper.contains("/")) {
            String[] parts = upper.split("/");
            for (String rawPart : parts) {
                String cleanPart = rawPart.replaceAll("[*()\\[\\]\\-–—_]+", " ").replaceAll("\\s+", " ").trim();
                if (PURE_SHIFT_PATTERN.matcher(cleanPart).matches()) {
                    return cleanPart;
                }
                String[] attached = splitAttachedShiftToken(cleanPart);
                if (attached != null) {
                    return attached[0];
                }
            }
        }
        Matcher endMatch = FOUR_HOUR_END_SHIFT_PATTERN.matcher(upper);
        if (endMatch.find()) {
            return endMatch.group(1);
        }
        return "P";
    }

    private static String[] extractRoleAndShiftUnordered(String text) {
        if (text == null) {
            return null;
        }
        String scan = text.replaceAll("[*()\\[\\]\\-–—_]+", " ").replaceAll("\\s+", " ").trim();
        if (scan.isEmpty()) {
            return null;
        }
        String[] attached = splitAttachedShiftToken(scan);
        if (attached != null) {
            return attached;
        }
        Matcher lead = UNORDERED_LEAD_PATTERN.matcher(scan);
        if (lead.matches()) {
            return new String[] { lead.group(1), lead.group(2).trim() };
        }
        Matcher trail = UNORDERED_TRAIL_PATTERN.matcher(scan);
        if (trail.matches()) {
            return new String[] { trail.group(2), trail.group(1).trim() };
        }
        if (PURE_SHIFT_PATTERN.matcher(scan).matches()) {
            return new String[] { scan, "" };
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
        String canonical = canonicalizeRoleKey(code);
        if (canonical != null && CANONICAL_ROLE_LABELS.containsKey(canonical)) {
            return CANONICAL_ROLE_LABELS.get(canonical);
        }
        return code;
    }

    private static String normalizeShiftCompareToken(String val) {
        if (val == null) {
            return "";
        }
        String s = val.trim().replaceAll("\\s+", " ").toUpperCase(Locale.US);
        if (s.isEmpty() || "-".equals(s) || "—".equals(s)) {
            return "";
        }
        return s;
    }

    public static boolean evaluateIsGoldShift(
        ParsedShift parsed,
        ParsedShift parsedBaseline,
        String baselineRaw,
        boolean isHoliday
    ) {
        if (parsed == null || !isWorkingShiftCategory(parsed.category)) {
            return false;
        }
        if (isHoliday || parsed.isOffMasuk) {
            return true;
        }
        if (parsedBaseline != null && ("OFF".equals(parsedBaseline.code) || parsedBaseline.isOffMasuk)) {
            return true;
        }
        String baseTok = normalizeShiftCompareToken(baselineRaw);
        return "OFF".equals(baseTok) || "OM".equals(baseTok);
    }

    public static ParsedShift parseCell(String rawInput) {
        return parseCell(rawInput, null, null, false);
    }

    public static ParsedShift parseCell(String rawInput, String baselineRaw, String personRoleCode) {
        return parseCell(rawInput, baselineRaw, personRoleCode, false);
    }

    public static ParsedShift parseCell(
        String rawInput,
        String baselineRaw,
        String personRoleCode,
        boolean isHoliday
    ) {
        ParsedShift core = parseCellCore(rawInput, personRoleCode);
        String cleanBase = baselineRaw == null ? "" : baselineRaw.trim();
        ParsedShift parsedBaseline = cleanBase.isEmpty() ? null : parseCellCore(cleanBase, personRoleCode);
        boolean isGold = evaluateIsGoldShift(core, parsedBaseline, cleanBase, isHoliday);
        if (core.isGold == isGold) {
            return core;
        }
        return new ParsedShift(core.code, core.category, isGold, core.isOffMasuk);
    }

    private static ParsedShift parseOffMasukInner(String innerRaw, String personRoleCode) {
        String cleanInner = innerRaw == null ? "" : innerRaw.trim();
        if (cleanInner.isEmpty()) {
            return null;
        }
        String personCanonicalKey = canonicalizeRoleKey(personRoleCode);

        Matcher fourShiftMatcher = FOUR_SHIFT_INNER_PATTERN.matcher(cleanInner);
        if (fourShiftMatcher.matches()) {
            String tail = fourShiftMatcher.group(2) == null ? "" : fourShiftMatcher.group(2).trim();
            String rewritten = tail.isEmpty()
                ? (fourShiftMatcher.group(1) + " 4J")
                : (fourShiftMatcher.group(1) + " 4J " + tail);
            ParsedShift parsedFour = parseCellCore(rewritten, personRoleCode);
            return new ParsedShift(parsedFour.code, parsedFour.category, false, true);
        }

        Matcher fourRoleMatcher = FOUR_ROLE_INNER_PATTERN.matcher(cleanInner);
        if (fourRoleMatcher.matches() && canonicalizeRoleKey(fourRoleMatcher.group(1)) != null) {
            ParsedShift parsedFourRole = parseCellCore("4J " + fourRoleMatcher.group(1), personRoleCode);
            return new ParsedShift(parsedFourRole.code, parsedFourRole.category, false, true);
        }

        ParsedShift innerResult = parseCellCore(cleanInner, personRoleCode);
        if ("NONE".equals(innerResult.category)
            && !"—".equals(innerResult.code)
            && !"OM".equals(innerResult.code)) {
            String extractedRole = canonicalizeRoleKey(cleanPositionLabel(cleanInner));
            if (extractedRole != null) {
                boolean hasStar = shouldShowOverrideStar(extractedRole, personCanonicalKey, cleanInner.contains("*"));
                return new ParsedShift(hasStar ? "P*" : "P", "P", false, true);
            }
        }
        return new ParsedShift(innerResult.code, innerResult.category, false, true);
    }

    private static ParsedShift parseCellCore(String rawInput, String personRoleCode) {
        if (rawInput == null) {
            return new ParsedShift("—", "NONE");
        }
        String raw = rawInput.trim();
        if (raw.isEmpty() || "-".equals(raw) || "—".equals(raw)) {
            return new ParsedShift("—", "NONE");
        }

        String personCanonicalKey = canonicalizeRoleKey(personRoleCode);
        String upperRaw = raw.toUpperCase(Locale.US).replaceAll("\\s+", " ").trim();
        String upper = normalizeCellSynonyms(upperRaw);

        // P0. Kode + eksplisit (mis. "P+", "M+", "I+", "II+")
        Matcher plusMatcher = PLUS_BADGE_PATTERN.matcher(upper);
        if (plusMatcher.matches()) {
            String base = plusMatcher.group(1);
            return new ParsedShift(base + "+", base);
        }

        // P1a. CUTI / CUBES diprioritaskan SEBELUM pecah "/"
        if (CUBES_WORD_PATTERN.matcher(upper).find()) {
            return new ParsedShift("CUBES", "OFF");
        }
        if (CUTI_WORD_PATTERN.matcher(upper).find()) {
            return new ParsedShift("CUTI", "OFF");
        }

        // P1b. SAKIT / IZIN SAKIT / OPNAM diprioritaskan SEBELUM pecah "/" -> kategori SAKIT (merah)
        Matcher sakitMatcher = SAKIT_WORD_PATTERN.matcher(upper);
        if (sakitMatcher.find()) {
            String badge = "OPNAM".equals(sakitMatcher.group(1)) ? "OPNAM" : "SAKIT";
            return new ParsedShift(badge, "SAKIT");
        }

        // P2a. OM (OFF Masuk) mandiri -> badge "OM", category "NONE"
        if ("OM".equals(upper)) {
            return new ParsedShift("OM", "NONE", false, true);
        }

        // P2b. OM dikombinasikan dengan shift/kode lain -> perlakukan OM sebagai OFF (bukan role)
        if (OM_WORD_PATTERN.matcher(upper).find()) {
            String withoutOm = OM_WORD_PATTERN.matcher(upper)
                .replaceAll(" ")
                .replaceAll("^\\s*/\\s*|\\s*/\\s*$", " ")
                .replaceAll("\\s+", " ")
                .trim();
            if (!withoutOm.isEmpty()) {
                ParsedShift inner = parseOffMasukInner(withoutOm, personRoleCode);
                if (inner != null) return inner;
            }
        }

        // P2c. Prefiks OFF Masuk: O(<Shift/Role>), O/<Shift>, O <Shift>, dan OP/OS/OI/OII menempel
        Matcher oParenMatcher = O_PAREN_PATTERN.matcher(upper);
        if (oParenMatcher.matches()) {
            String tail = oParenMatcher.group(2) == null ? "" : oParenMatcher.group(2).trim();
            String joined = (oParenMatcher.group(1).trim() + (tail.isEmpty() ? "" : " " + tail)).trim();
            ParsedShift inner = parseOffMasukInner(joined, personRoleCode);
            if (inner != null) return inner;
        }

        Matcher oPrefixMatcher = O_PREFIX_PATTERN.matcher(upper);
        if (oPrefixMatcher.matches()) {
            ParsedShift inner = parseOffMasukInner(oPrefixMatcher.group(1).trim(), personRoleCode);
            if (inner != null) return inner;
        }

        Matcher oAttachedMatcher = O_ATTACHED_PATTERN.matcher(upper);
        if (oAttachedMatcher.matches()) {
            String tail = oAttachedMatcher.group(2) == null ? "" : oAttachedMatcher.group(2);
            ParsedShift inner = parseOffMasukInner((oAttachedMatcher.group(1) + tail).trim(), personRoleCode);
            if (inner != null) return inner;
        }

        // P2d. OFF + shift/keterangan (tanpa '/'), mis. "OFF KORLAP I", "OFF I"
        Matcher offSpaceMatcher = OFF_SPACE_PATTERN.matcher(upper);
        if (offSpaceMatcher.matches()) {
            String tailStr = offSpaceMatcher.group(1).trim();
            if (CYAN_EVENT_PATTERN.matcher(tailStr).find()
                || FOUR_IN_PAREN_PATTERN.matcher(tailStr).find()
                || FOUR_HOUR_WORD_PATTERN.matcher(tailStr).find()) {
                ParsedShift inner = parseCellCore(tailStr, personRoleCode);
                return new ParsedShift(inner.code, inner.category, false, true);
            }
            String[] unordered = extractRoleAndShiftUnordered(tailStr);
            if (unordered != null) {
                String activeCode = unordered[0];
                String extractedRole = canonicalizeRoleKey(cleanPositionLabel(unordered[1]));
                boolean hasStar = shouldShowOverrideStar(extractedRole, personCanonicalKey, upper.contains("*"));
                return new ParsedShift(hasStar ? (activeCode + "*") : activeCode, activeCode, false, true);
            }
        }

        // P3. Lembur 4 jam: "4 JAM", "4jam", "4J", atau "(4...)" di dalam kurung
        if (FOUR_HOUR_WORD_PATTERN.matcher(upper).find() || FOUR_IN_PAREN_PATTERN.matcher(upper).find()) {
            String baseCode = extractFourHourBaseShift(upper);
            return new ParsedShift(baseCode + "+", baseCode);
        }

        // P4. Kelompok Cyan di mana saja
        Matcher cyanAnywhere = CYAN_EVENT_PATTERN.matcher(upper);
        if (cyanAnywhere.find()) {
            return new ParsedShift(cyanAnywhere.group(1), "CYAN");
        }

        // P5. Kode bersegmen "/"
        int slashIdx = upper.indexOf('/');
        if (slashIdx >= 0) {
            String leftRaw = upper.substring(0, slashIdx).trim();
            String rightRaw = upper.substring(slashIdx + 1).trim();
            Matcher leftMatch = LEFT_SHIFT_PATTERN.matcher(leftRaw);
            String leftCode = leftMatch.matches() ? leftMatch.group(1) : "";
            String leftAttachedRole = "";
            if (leftCode.isEmpty()) {
                String[] attachedLeft = splitAttachedShiftToken(leftRaw);
                if (attachedLeft != null) {
                    leftCode = attachedLeft[0];
                    leftAttachedRole = attachedLeft[1];
                }
            }

            boolean rightHasStar = rightRaw.contains("*");
            String rightScan = rightRaw
                .replaceAll("[*()\\[\\]\\-–—_]+", " ")
                .replaceAll("\\s+", " ")
                .trim();

            if (!leftCode.isEmpty()
                || LEAVE_RIGHT_PATTERN.matcher(rightScan).matches()
                || RIGHT_SHIFT_START_PATTERN.matcher(rightScan).find()) {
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
                            String leaveBadge = "CUTI BESAR".equals(rawLeave)
                                ? "CUBES"
                                : ("IZIN SAKIT".equals(rawLeave) ? "SAKIT" : rawLeave);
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

                String roleSource = !restRoleRaw.isEmpty() ? restRoleRaw : leftAttachedRole;
                String extractedRole = canonicalizeRoleKey(cleanPositionLabel(roleSource));
                boolean hasStar = shouldShowOverrideStar(extractedRole, personCanonicalKey, rightHasStar);
                boolean isDifferentSwap = !leftCode.isEmpty() && !leftCode.equals(activeCode) && !"OFF".equals(leftCode);
                boolean isOffMasuk = "OFF".equals(leftCode);

                if (hasStar) {
                    String badge = (isDifferentSwap && !isOvertime)
                        ? (leftCode + "/" + activeCode + "*")
                        : (activeCode + "*");
                    return new ParsedShift(badge, activeCode, false, isOffMasuk);
                }

                if (isDifferentSwap) {
                    return new ParsedShift(leftCode + "/" + activeCode, activeCode, false, false);
                }

                return new ParsedShift(activeCode, activeCode, false, isOffMasuk);
            }
        }

        // P6. Kode standar shift & kategori cuti/ND/OFF/SAKIT/CYAN
        if ("CUTI BESAR".equals(upper) || "CUBES".equals(upper)) {
            return new ParsedShift("CUBES", "OFF");
        }

        String stdCat = resolveStandardCategory(upper);
        if (stdCat != null) {
            return new ParsedShift(upper, stdCat);
        }

        // P7. Alih tugas / lembur posisi tanpa garis miring (termasuk bentuk menempel "IOP2")
        String[] attachedNoSlash = splitAttachedShiftToken(upper);
        if (attachedNoSlash != null) {
            String baseCode = attachedNoSlash[0];
            String extractedRole = canonicalizeRoleKey(attachedNoSlash[1]);
            boolean hasStar = shouldShowOverrideStar(extractedRole, personCanonicalKey, upper.contains("*"));
            return new ParsedShift(hasStar ? (baseCode + "*") : baseCode, baseCode);
        }

        Matcher roleOverride = ROLE_OVERRIDE_PATTERN.matcher(upper);
        if (roleOverride.matches()) {
            String baseCode = roleOverride.group(1);
            String rawTail = roleOverride.group(2) == null ? "" : roleOverride.group(2);
            String cleanTail = cleanPositionLabel(
                rawTail.replaceAll("[*()\\[\\]\\-–—_]+", " ").replaceAll("\\s+", " ").trim()
            );
            String extractedRole = canonicalizeRoleKey(cleanTail);
            boolean hasStar = shouldShowOverrideStar(extractedRole, personCanonicalKey, upper.contains("*"));
            return new ParsedShift(hasStar ? (baseCode + "*") : baseCode, baseCode);
        }

        // P8. Kategori cuti/izin/ND/OFF dengan keterangan tambahan
        Matcher tailMatcher = LEAVE_RIGHT_PATTERN.matcher(upper);
        if (tailMatcher.matches()) {
            String kw = tailMatcher.group(1);
            String badge = "CUTI BESAR".equals(kw)
                ? "CUBES"
                : ("IZIN SAKIT".equals(kw) ? "SAKIT" : kw);
            String cat = resolveStandardCategory(badge);
            return new ParsedShift(badge, cat != null ? cat : "OFF");
        }

        // P9. Fallback aman untuk teks bebas / custom (misal LIBURAN, FORKLIFT, ARSIP)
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

    private static long parseEditedAtMs(String editedAt) {
        if (editedAt == null || editedAt.trim().isEmpty() || "-".equals(editedAt.trim())) {
            return Long.MAX_VALUE;
        }
        String clean = editedAt.trim().replace(" WIB", "").replace("Diubah ", "").trim();
        String[] patterns = {
            "dd/MM/yyyy HH:mm:ss",
            "dd/MM/yyyy HH:mm",
            "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
            "yyyy-MM-dd'T'HH:mm:ss'Z'",
            "yyyy-MM-dd HH:mm:ss",
            "yyyy-MM-dd HH:mm"
        };
        for (String pat : patterns) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(pat, Locale.US);
                sdf.setTimeZone(pat.endsWith("'Z'") ? TimeZone.getTimeZone("UTC") : WIB_TZ);
                Date d = sdf.parse(clean);
                if (d != null) {
                    return d.getTime();
                }
            } catch (Exception ignored) {
            }
        }
        return Long.MAX_VALUE;
    }

    public static Map<String, JSONObject> buildSnapshotsFromGasPayload(
        JSONObject payload,
        String activeNik,
        String activeName,
        Set<String> readKeys
    ) {
        return buildSnapshotsFromGasPayload(payload, activeNik, activeName, readKeys, null);
    }

    public static Map<String, JSONObject> buildSnapshotsFromGasPayload(
        JSONObject payload,
        String activeNik,
        String activeName,
        Set<String> readKeys,
        Set<String> storedHolidays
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
        Set<String> payloadHolidays = extractHolidayDateKeys(payload);
        Set<String> effectiveHolidays = mergeHolidaySetsByYear(storedHolidays, payloadHolidays);

        // 1. Kumpulkan assignment per period: [group, roleLabel, rawRoleCode]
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
                    String rawRoleCode = r.optString("roleCode", r.optString("jabatan", "")).trim();
                    String rawRoleLabel = r.optString("roleLabel", "").trim();
                    assignByPeriod.put(period, new String[] {
                        r.optString("group", r.optString("grup", "")).trim(),
                        resolveRoleDisplay(rawRoleLabel, rawRoleCode),
                        !rawRoleCode.isEmpty() ? rawRoleCode : rawRoleLabel
                    });
                }
            }
        }

        // 2. Kumpulkan log perubahan per dateKey (unread + baseline paling awal)
        Map<String, Boolean> unreadDates = new HashMap<>();
        Map<String, String> oldestBaselineByDate = new HashMap<>();
        Map<String, Long> oldestTimestampByDate = new HashMap<>();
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

                String rawEditedAt = log.optString("editedAt", log.optString("timestamp", log.optString("editedAtWib", ""))).trim();
                String editedAt = formatTimestampNoWib(rawEditedAt);
                long ts = parseEditedAtMs(rawEditedAt);
                Long prevTs = oldestTimestampByDate.get(dateKey);
                if (prevTs == null || ts < prevTs) {
                    oldestTimestampByDate.put(dateKey, ts);
                    oldestBaselineByDate.put(dateKey, oldTok);
                }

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

                String[] assign = assignByPeriod.get(period);
                String itemRoleCode = item.optString("roleCode", item.optString("jabatan", "")).trim();
                String itemRoleLabel = item.optString("roleLabel", "").trim();
                String groupVal = (assign != null && !assign[0].isEmpty())
                    ? assign[0]
                    : item.optString("group", item.optString("grup", "")).trim();
                String roleVal = (assign != null && !assign[1].isEmpty())
                    ? assign[1]
                    : resolveRoleDisplay(itemRoleLabel, itemRoleCode);
                String periodRoleCode = (assign != null && assign.length > 2 && !assign[2].isEmpty())
                    ? assign[2]
                    : (!itemRoleCode.isEmpty() ? itemRoleCode : itemRoleLabel);

                JSONArray daysArr = new JSONArray();
                for (int d = 1; d <= daysInMonth; d++) {
                    String rawVal = rawDaysArr != null
                        ? rawDaysArr.optString(d - 1, "")
                        : rawDaysObj.optString(String.valueOf(d), "");
                    String dateKey = makeDateKey(year, monthIndex, d);
                    String baselineRaw = oldestBaselineByDate.get(dateKey);
                    boolean isHoliday = isHolidayDateKey(dateKey, effectiveHolidays);
                    ParsedShift parsed = parseCell(rawVal, baselineRaw, periodRoleCode, isHoliday);
                    boolean isUnread = Boolean.TRUE.equals(unreadDates.get(dateKey));
                    try {
                        JSONObject dayObj = new JSONObject();
                        dayObj.put("d", d);
                        dayObj.put("code", parsed.code);
                        dayObj.put("cat", parsed.category);
                        dayObj.put("unread", isUnread);
                        dayObj.put("holiday", isHoliday);
                        dayObj.put("gold", parsed.isGold);
                        daysArr.put(dayObj);
                    } catch (Exception ignored) {
                    }
                }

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

                String[] assign = assignByPeriod.get(period);
                String periodRoleCode = (assign != null && assign.length > 2) ? assign[2] : "";

                JSONArray daysArr = new JSONArray();
                for (int d = 1; d <= daysInMonth; d++) {
                    String rawVal = rawCells.optString(String.valueOf(d), "");
                    String dateKey = makeDateKey(year, monthIndex, d);
                    String baselineRaw = oldestBaselineByDate.get(dateKey);
                    boolean isHoliday = isHolidayDateKey(dateKey, effectiveHolidays);
                    ParsedShift parsed = parseCell(rawVal, baselineRaw, periodRoleCode, isHoliday);
                    boolean isUnread = Boolean.TRUE.equals(unreadDates.get(dateKey));
                    try {
                        JSONObject dayObj = new JSONObject();
                        dayObj.put("d", d);
                        dayObj.put("code", parsed.code);
                        dayObj.put("cat", parsed.category);
                        dayObj.put("unread", isUnread);
                        dayObj.put("holiday", isHoliday);
                        dayObj.put("gold", parsed.isGold);
                        daysArr.put(dayObj);
                    } catch (Exception ignored) {
                    }
                }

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
