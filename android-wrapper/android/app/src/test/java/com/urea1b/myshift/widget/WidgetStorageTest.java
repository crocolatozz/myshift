package com.urea1b.myshift.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.ContextWrapper;
import android.content.SharedPreferences;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;

public class WidgetStorageTest {

    private FakeSharedPreferences fakePrefs;
    private Context testContext;

    @Before
    public void setUp() {
        fakePrefs = new FakeSharedPreferences();
        testContext = new ContextWrapper(null) {
            @Override
            public Context getApplicationContext() {
                return this;
            }

            @Override
            public SharedPreferences getSharedPreferences(String name, int mode) {
                return fakePrefs;
            }
        };
    }

    @Test
    public void getUnreadDates_returnsEmptySet_whenCorruptJsonStored() {
        fakePrefs.edit().putString("unread_dates", "{corrupt-json").apply();
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());

        fakePrefs.edit().putString("unread_dates", "12345").apply();
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());

        fakePrefs.edit().putString("unread_dates", "null").apply();
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());
    }

    @Test
    public void getUnreadDates_returnsEmptySet_whenMissingOrEmpty() {
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());

        fakePrefs.edit().putString("unread_dates", "").apply();
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());

        fakePrefs.edit().putString("unread_dates", "[]").apply();
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());
    }

    @Test
    public void getUnreadDates_filtersInvalidDatesAndRetainsValidIsoDates() {
        fakePrefs.edit()
            .putString("unread_dates", "[\"2027-01-05\", \"invalid\", \"2027-02\", \" 2027-03-11 \"]")
            .apply();

        Set<String> result = WidgetStorage.getUnreadDates(testContext);
        assertEquals(2, result.size());
        assertTrue(result.contains("2027-01-05"));
        assertTrue(result.contains("2027-03-11"));
    }

    @Test
    public void setActiveProfile_resetsUnreadDatesAndReadKeys_whenNikChanges() {
        WidgetStorage.setActiveProfile(testContext, "2170057", "M. Aulia Fikri", "C", "Op. Lap. 1");
        WidgetStorage.setReadKeys(testContext, new HashSet<>(Arrays.asList("2170057|2027-01-05|P|S|01/01/2027 08:00")));
        WidgetStorage.setUnreadDates(testContext, new HashSet<>(Arrays.asList("2027-01-05", "2027-01-09")));

        assertTrue(WidgetStorage.hasApkUnreadState(testContext));
        assertEquals(2, WidgetStorage.getUnreadDates(testContext).size());
        assertEquals(1, WidgetStorage.getReadKeys(testContext).size());

        // Ganti ke NIK berbeda -> state unread dan readKeys milik NIK sebelumnya harus direset
        WidgetStorage.setActiveProfile(testContext, "2170071", "Achmad Ubaidillah", "A", "Op. Lap. 2");

        assertFalse(WidgetStorage.hasApkUnreadState(testContext));
        assertTrue(WidgetStorage.getUnreadDates(testContext).isEmpty());
        assertTrue(WidgetStorage.getReadKeys(testContext).isEmpty());
    }

    @Test
    public void parserAndCanonicalRoles_handleV102Rules() {
        assertEquals("AST. SPV", WidgetShiftParser.canonicalizeRoleKey("FMDCS"));
        assertEquals("KORLAP", WidgetShiftParser.canonicalizeRoleKey("FL"));
        assertNull(WidgetShiftParser.canonicalizeRoleKey("FORKLIFT"));

        WidgetShiftParser.ParsedShift sakit = WidgetShiftParser.parseCell("IZIN SAKIT");
        assertEquals("SAKIT", sakit.code);
        assertEquals("SAKIT", sakit.category);

        WidgetShiftParser.ParsedShift cutiAnak = WidgetShiftParser.parseCell("cuti/anak sakit");
        assertEquals("CUTI", cutiAnak.code);
        assertEquals("OFF", cutiAnak.category);

        WidgetShiftParser.ParsedShift sameRole = WidgetShiftParser.parseCell("I(KORLAP)", "OFF", "KL");
        assertEquals("I", sameRole.code);
        assertEquals("I", sameRole.category);

        WidgetShiftParser.ParsedShift diffRole = WidgetShiftParser.parseCell("I(KORLAP)", "OFF", "DCS 1");
        assertEquals("I*", diffRole.code);
        assertEquals("I", diffRole.category);
        assertTrue(diffRole.isGold);
    }

    @Test
    public void v110Rules_handleOffMasukIsGoldAndHolidays() throws Exception {
        // OFF Masuk variants -> working shift + isGold=true
        for (String code : Arrays.asList("O/P", "OP", "OS", "OI", "OII", "O P", "O(P)", "O(4P)", "O(KORLAP)", "OM I", "OFF KORLAP I", "OFF/I DCS 2")) {
            WidgetShiftParser.ParsedShift parsed = WidgetShiftParser.parseCell(code, "", "OP 1", false);
            assertTrue("Expected working category for " + code, WidgetShiftParser.isWorkingShiftCategory(parsed.category));
            assertTrue("Expected isGold=true for " + code, parsed.isGold);
        }

        // Exclusions -> isGold=false even on holiday or OFF baseline
        assertFalse(WidgetShiftParser.parseCell("OFF", "OFF", "OP 1", true).isGold);
        assertFalse(WidgetShiftParser.parseCell("ND", "OFF", "OP 1", true).isGold);
        assertFalse(WidgetShiftParser.parseCell("TRAINING", "OFF", "OP 1", true).isGold);
        assertFalse(WidgetShiftParser.parseCell("SAKIT", "OFF", "OP 1", true).isGold);
        assertFalse(WidgetShiftParser.parseCell("ARSIP", "OFF", "OP 1", true).isGold);
        assertFalse(WidgetShiftParser.parseCell("OM", "OFF", "OP 1", true).isGold);

        // Regular shift on holiday vs non-holiday
        assertTrue(WidgetShiftParser.parseCell("P", "P", "OP 1", true).isGold);
        assertFalse(WidgetShiftParser.parseCell("P", "P", "OP 1", false).isGold);

        // Baseline OFF -> P must trigger isGold=true
        assertTrue(WidgetShiftParser.parseCell("P", "OFF", "OP 1", false).isGold);

        // Holidays storage & Cuti Bersama exclusion in GAS payload
        JSONObject payload = new JSONObject();
        JSONArray holidays = new JSONArray();
        holidays.put(new JSONObject().put("dateKey", "2027-01-01").put("name", "Tahun Baru 2027"));
        holidays.put(new JSONObject().put("dateKey", "2027-01-02").put("name", "Cuti Bersama Tahun Baru"));
        payload.put("holidays", holidays);

        JSONArray roles = new JSONArray();
        roles.put(new JSONObject().put("period", "2027-01").put("nik", "2170057").put("group", "C").put("roleCode", "LAP 1"));
        payload.put("roles", roles);

        JSONArray days = new JSONArray();
        days.put("P");    // Day 1: holiday -> gold=true
        days.put("OFF");  // Day 2: OFF on non-holiday -> gold=false
        days.put("O(4P)"); // Day 3: OFF Masuk -> gold=true
        for (int d = 4; d <= 31; d++) {
            days.put("P");
        }
        JSONArray schedules = new JSONArray();
        schedules.put(new JSONObject().put("period", "2027-01").put("nik", "2170057").put("group", "C").put("roleCode", "LAP 1").put("days", days));
        payload.put("schedules", schedules);

        JSONArray logs = new JSONArray();
        logs.put(new JSONObject().put("nik", "2170057").put("dateKey", "2027-01-05").put("oldCode", "P").put("newCode", "S").put("editedAt", "01/01/2027 08:00 WIB"));
        logs.put(new JSONObject().put("nik", "2170057").put("dateKey", "2027-01-05").put("oldCode", "S").put("newCode", "M").put("editedAt", "02/01/2027 09:00 WIB"));
        payload.put("logs", logs);

        WidgetStorage.setActiveProfile(testContext, "2170057", "M. Aulia Fikri", "C", "Op. Lap. 1");
        // Only the older edit is in readKeys; the newer edit on 2027-01-05 must keep dateKey unread
        WidgetStorage.setReadKeys(testContext, new HashSet<>(Arrays.asList("2170057|2027-01-05|P|S|01/01/2027 08:00")));
        WidgetStorage.applyGasHubPayload(testContext, payload);

        Set<String> storedHolidays = WidgetStorage.getHolidayDateSet(testContext);
        assertTrue(storedHolidays.contains("2027-01-01"));
        assertFalse(storedHolidays.contains("2027-01-02"));

        Set<String> unreadDates = WidgetStorage.getUnreadDates(testContext);
        assertTrue(unreadDates.contains("2027-01-05"));
        assertEquals(1, unreadDates.size());

        JSONObject snap = WidgetStorage.getPeriodSnapshot(testContext, "2027-01");
        JSONArray snapDays = snap.getJSONArray("days");
        assertTrue(snapDays.getJSONObject(0).getBoolean("holiday"));
        assertTrue(snapDays.getJSONObject(0).getBoolean("gold"));
        assertFalse(snapDays.getJSONObject(1).getBoolean("holiday"));
        assertFalse(snapDays.getJSONObject(1).getBoolean("gold"));
        assertFalse(snapDays.getJSONObject(2).getBoolean("holiday"));
        assertTrue(snapDays.getJSONObject(2).getBoolean("gold"));
    }

    @Test
    public void v120_goldShiftDefaultOffAndStaleSyncingGuard() {
        assertFalse(WidgetStorage.isGoldShiftEnabled(testContext));
        WidgetStorage.setGoldShiftEnabled(testContext, true);
        assertTrue(WidgetStorage.isGoldShiftEnabled(testContext));
        WidgetStorage.setGoldShiftEnabled(testContext, false);
        assertFalse(WidgetStorage.isGoldShiftEnabled(testContext));

        assertFalse(WidgetStorage.isSyncing(testContext));
        WidgetStorage.setSyncing(testContext, true);
        assertTrue(WidgetStorage.isSyncing(testContext));

        // Simulate stale syncing flag > 30s -> must self-clear and return false
        fakePrefs.edit().putLong("syncing_started_at", System.currentTimeMillis() - 60_000L).commit();
        assertFalse(WidgetStorage.isSyncing(testContext));
        assertFalse(fakePrefs.getBoolean("is_syncing", true));

        WidgetStorage.setSyncing(testContext, false);
        assertFalse(WidgetStorage.isSyncing(testContext));
    }

    @Test
    public void v121_holidayMergeCrossYearAndStandardNaming() throws Exception {
        // 1. Store 2027 Hub holiday, then sync 2028 payload -> 2027 must NOT be deleted
        WidgetStorage.setHolidays(testContext, new HashSet<>(Arrays.asList("2027-07-07")));
        JSONObject payload2028 = new JSONObject();
        JSONArray h2028 = new JSONArray();
        h2028.put(new JSONObject().put("dateKey", "2028-02-27").put("name", "Hari Raya Idul Fitri 1449 Hijriah (Hari 1)"));
        h2028.put(new JSONObject().put("dateKey", "2028-02-28").put("name", "Cuti Bersama Idulfitri"));
        payload2028.put("holidays", h2028);
        payload2028.put("roles", new JSONArray());
        payload2028.put("schedules", new JSONArray());
        WidgetStorage.applyGasHubPayload(testContext, payload2028);

        Set<String> merged = WidgetStorage.getHolidayDateSet(testContext);
        assertTrue(merged.contains("2027-07-07"));
        assertTrue(merged.contains("2028-02-27"));
        assertFalse(merged.contains("2028-02-28"));

        // 2. SKB 2027 & cross-year native calculator checks (2027-2031)
        assertTrue(WidgetShiftParser.isHolidayDateKey("2027-01-05", null));
        assertTrue(WidgetShiftParser.isHolidayDateKey("2027-05-20", null));
        assertFalse(WidgetShiftParser.isHolidayDateKey("2027-12-26", null));
        assertTrue(WidgetShiftParser.isHolidayDateKey("2028-02-27", null));
        assertTrue(WidgetShiftParser.isHolidayDateKey("2029-05-28", null));
        assertTrue(WidgetShiftParser.isHolidayDateKey("2030-02-04", null));
        assertTrue(WidgetShiftParser.isHolidayDateKey("2031-01-25", null));
        assertTrue(WidgetShiftParser.isHolidayDateKey("2031-12-25", null));

        // 3. Standardized holiday naming <= 31 chars including trailing *
        String tentativeLong = WidgetShiftParser.cleanHolidayName("Tahun Baru Imlek 2579 Kongzili", true);
        assertEquals("Tahun Baru Imlek 2579 Kongzili*", tentativeLong);
        assertTrue(tentativeLong.length() <= 31);
        String compactIdulfitri = WidgetShiftParser.cleanHolidayName("Hari Raya Idul Fitri 1449 Hijriah (Hari 1)", true);
        assertEquals("Idulfitri 1449 H (Hari 1)*", compactIdulfitri);
        assertTrue(compactIdulfitri.length() <= 31);
        String hubNoStar = WidgetShiftParser.cleanHolidayName("Isra Mikraj Nabi Muhammad SAW*", false);
        assertFalse(hubNoStar.endsWith("*"));
        assertTrue(hubNoStar.length() <= 31);
    }

    private static final class FakeSharedPreferences implements SharedPreferences {
        private final Map<String, Object> data = new HashMap<>();

        @Override
        public Map<String, ?> getAll() {
            return new HashMap<>(data);
        }

        @Override
        public String getString(String key, String defValue) {
            Object v = data.get(key);
            return v instanceof String ? (String) v : defValue;
        }

        @Override
        @SuppressWarnings("unchecked")
        public Set<String> getStringSet(String key, Set<String> defValues) {
            Object v = data.get(key);
            return v instanceof Set<?> ? new HashSet<>((Set<String>) v) : defValues;
        }

        @Override
        public int getInt(String key, int defValue) {
            Object v = data.get(key);
            return v instanceof Integer ? (Integer) v : defValue;
        }

        @Override
        public long getLong(String key, long defValue) {
            Object v = data.get(key);
            return v instanceof Long ? (Long) v : defValue;
        }

        @Override
        public float getFloat(String key, float defValue) {
            Object v = data.get(key);
            return v instanceof Float ? (Float) v : defValue;
        }

        @Override
        public boolean getBoolean(String key, boolean defValue) {
            Object v = data.get(key);
            return v instanceof Boolean ? (Boolean) v : defValue;
        }

        @Override
        public boolean contains(String key) {
            return data.containsKey(key);
        }

        @Override
        public Editor edit() {
            return new FakeEditor();
        }

        @Override
        public void registerOnSharedPreferenceChangeListener(OnSharedPreferenceChangeListener listener) {}

        @Override
        public void unregisterOnSharedPreferenceChangeListener(OnSharedPreferenceChangeListener listener) {}

        private final class FakeEditor implements Editor {
            private final Map<String, Object> pending = new HashMap<>();
            private final Set<String> removals = new HashSet<>();
            private boolean clearAll = false;

            @Override
            public Editor putString(String key, String value) {
                removals.remove(key);
                pending.put(key, value);
                return this;
            }

            @Override
            public Editor putStringSet(String key, Set<String> values) {
                removals.remove(key);
                pending.put(key, values == null ? null : new HashSet<>(values));
                return this;
            }

            @Override
            public Editor putInt(String key, int value) {
                removals.remove(key);
                pending.put(key, value);
                return this;
            }

            @Override
            public Editor putLong(String key, long value) {
                removals.remove(key);
                pending.put(key, value);
                return this;
            }

            @Override
            public Editor putFloat(String key, float value) {
                removals.remove(key);
                pending.put(key, value);
                return this;
            }

            @Override
            public Editor putBoolean(String key, boolean value) {
                removals.remove(key);
                pending.put(key, value);
                return this;
            }

            @Override
            public Editor remove(String key) {
                pending.remove(key);
                removals.add(key);
                return this;
            }

            @Override
            public Editor clear() {
                clearAll = true;
                pending.clear();
                removals.clear();
                return this;
            }

            @Override
            public boolean commit() {
                apply();
                return true;
            }

            @Override
            public void apply() {
                if (clearAll) {
                    data.clear();
                }
                for (String k : removals) {
                    data.remove(k);
                }
                for (Map.Entry<String, Object> e : pending.entrySet()) {
                    if (e.getValue() == null) {
                        data.remove(e.getKey());
                    } else {
                        data.put(e.getKey(), e.getValue());
                    }
                }
            }
        }
    }
}
