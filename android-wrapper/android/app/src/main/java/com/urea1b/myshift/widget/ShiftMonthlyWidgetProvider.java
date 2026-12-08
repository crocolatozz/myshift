package com.urea1b.myshift.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import com.urea1b.myshift.MainActivity;
import com.urea1b.myshift.R;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

public class ShiftMonthlyWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_PREV_MONTH = "com.urea1b.myshift.widget.ACTION_PREV_MONTH";
    public static final String ACTION_NEXT_MONTH = "com.urea1b.myshift.widget.ACTION_NEXT_MONTH";
    public static final String ACTION_CURRENT_MONTH = "com.urea1b.myshift.widget.ACTION_CURRENT_MONTH";
    public static final String ACTION_REFRESH = "com.urea1b.myshift.widget.ACTION_REFRESH";

    private static final int[] CELL_IDS = {
        R.id.w_cell_0, R.id.w_cell_1, R.id.w_cell_2, R.id.w_cell_3, R.id.w_cell_4, R.id.w_cell_5, R.id.w_cell_6,
        R.id.w_cell_7, R.id.w_cell_8, R.id.w_cell_9, R.id.w_cell_10, R.id.w_cell_11, R.id.w_cell_12, R.id.w_cell_13,
        R.id.w_cell_14, R.id.w_cell_15, R.id.w_cell_16, R.id.w_cell_17, R.id.w_cell_18, R.id.w_cell_19, R.id.w_cell_20,
        R.id.w_cell_21, R.id.w_cell_22, R.id.w_cell_23, R.id.w_cell_24, R.id.w_cell_25, R.id.w_cell_26, R.id.w_cell_27,
        R.id.w_cell_28, R.id.w_cell_29, R.id.w_cell_30, R.id.w_cell_31, R.id.w_cell_32, R.id.w_cell_33, R.id.w_cell_34,
        R.id.w_cell_35, R.id.w_cell_36, R.id.w_cell_37, R.id.w_cell_38, R.id.w_cell_39, R.id.w_cell_40, R.id.w_cell_41
    };

    private static final int[] NUM_IDS = {
        R.id.w_num_0, R.id.w_num_1, R.id.w_num_2, R.id.w_num_3, R.id.w_num_4, R.id.w_num_5, R.id.w_num_6,
        R.id.w_num_7, R.id.w_num_8, R.id.w_num_9, R.id.w_num_10, R.id.w_num_11, R.id.w_num_12, R.id.w_num_13,
        R.id.w_num_14, R.id.w_num_15, R.id.w_num_16, R.id.w_num_17, R.id.w_num_18, R.id.w_num_19, R.id.w_num_20,
        R.id.w_num_21, R.id.w_num_22, R.id.w_num_23, R.id.w_num_24, R.id.w_num_25, R.id.w_num_26, R.id.w_num_27,
        R.id.w_num_28, R.id.w_num_29, R.id.w_num_30, R.id.w_num_31, R.id.w_num_32, R.id.w_num_33, R.id.w_num_34,
        R.id.w_num_35, R.id.w_num_36, R.id.w_num_37, R.id.w_num_38, R.id.w_num_39, R.id.w_num_40, R.id.w_num_41
    };

    private static final int[] PILL_IDS = {
        R.id.w_pill_0, R.id.w_pill_1, R.id.w_pill_2, R.id.w_pill_3, R.id.w_pill_4, R.id.w_pill_5, R.id.w_pill_6,
        R.id.w_pill_7, R.id.w_pill_8, R.id.w_pill_9, R.id.w_pill_10, R.id.w_pill_11, R.id.w_pill_12, R.id.w_pill_13,
        R.id.w_pill_14, R.id.w_pill_15, R.id.w_pill_16, R.id.w_pill_17, R.id.w_pill_18, R.id.w_pill_19, R.id.w_pill_20,
        R.id.w_pill_21, R.id.w_pill_22, R.id.w_pill_23, R.id.w_pill_24, R.id.w_pill_25, R.id.w_pill_26, R.id.w_pill_27,
        R.id.w_pill_28, R.id.w_pill_29, R.id.w_pill_30, R.id.w_pill_31, R.id.w_pill_32, R.id.w_pill_33, R.id.w_pill_34,
        R.id.w_pill_35, R.id.w_pill_36, R.id.w_pill_37, R.id.w_pill_38, R.id.w_pill_39, R.id.w_pill_40, R.id.w_pill_41
    };

    private static final int[] DOT_IDS = {
        R.id.w_dot_0, R.id.w_dot_1, R.id.w_dot_2, R.id.w_dot_3, R.id.w_dot_4, R.id.w_dot_5, R.id.w_dot_6,
        R.id.w_dot_7, R.id.w_dot_8, R.id.w_dot_9, R.id.w_dot_10, R.id.w_dot_11, R.id.w_dot_12, R.id.w_dot_13,
        R.id.w_dot_14, R.id.w_dot_15, R.id.w_dot_16, R.id.w_dot_17, R.id.w_dot_18, R.id.w_dot_19, R.id.w_dot_20,
        R.id.w_dot_21, R.id.w_dot_22, R.id.w_dot_23, R.id.w_dot_24, R.id.w_dot_25, R.id.w_dot_26, R.id.w_dot_27,
        R.id.w_dot_28, R.id.w_dot_29, R.id.w_dot_30, R.id.w_dot_31, R.id.w_dot_32, R.id.w_dot_33, R.id.w_dot_34,
        R.id.w_dot_35, R.id.w_dot_36, R.id.w_dot_37, R.id.w_dot_38, R.id.w_dot_39, R.id.w_dot_40, R.id.w_dot_41
    };

    private static final int[] WEEKDAY_IDS = {
        R.id.widget_wd_0, R.id.widget_wd_1, R.id.widget_wd_2,
        R.id.widget_wd_3, R.id.widget_wd_4, R.id.widget_wd_5, R.id.widget_wd_6
    };

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        ShiftWidgetSyncWorker.schedulePeriodic(context);
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        ShiftWidgetSyncWorker.cancelPeriodic(context);
    }

    @Override
    public void onDeleted(Context context, int[] appWidgetIds) {
        super.onDeleted(context, appWidgetIds);
        if (appWidgetIds != null) {
            for (int id : appWidgetIds) {
                WidgetStorage.removeWidgetState(context, id);
            }
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (appWidgetIds == null || appWidgetIds.length == 0) return;
        ShiftWidgetSyncWorker.schedulePeriodic(context);
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;

        String action = intent.getAction();
        int widgetId = intent.getIntExtra(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID
        );

        if (ACTION_PREV_MONTH.equals(action) && widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            shiftWidgetMonth(context, widgetId, -1);
        } else if (ACTION_NEXT_MONTH.equals(action) && widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            shiftWidgetMonth(context, widgetId, 1);
        } else if (ACTION_CURRENT_MONTH.equals(action) && widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            int realYear = WidgetShiftParser.getRealCurrentYear();
            int realMonth = WidgetShiftParser.getRealCurrentMonth();
            WidgetStorage.setWidgetYearMonth(context, widgetId, realYear, realMonth);
            updateSingleWidget(context, AppWidgetManager.getInstance(context), widgetId);
        } else if (ACTION_REFRESH.equals(action)) {
            WidgetStorage.setSyncing(context, true);
            refreshAllWidgets(context);
            ShiftWidgetSyncWorker.enqueueImmediate(context);
        } else if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(action) ||
            Intent.ACTION_DATE_CHANGED.equals(action) ||
            Intent.ACTION_TIMEZONE_CHANGED.equals(action)) {
            refreshAllWidgets(context);
        }
    }

    public static void refreshAllWidgets(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            ComponentName provider = new ComponentName(context, ShiftMonthlyWidgetProvider.class);
            int[] ids = manager.getAppWidgetIds(provider);
            if (ids != null && ids.length > 0) {
                for (int id : ids) {
                    updateSingleWidget(context, manager, id);
                }
            }
        } catch (Exception ignored) {
        }
    }

    private static void shiftWidgetMonth(Context context, int widgetId, int delta) {
        int[] ym = WidgetStorage.getWidgetYearMonth(context, widgetId);
        int targetYear = ym[0];
        int targetMonth = ym[1] + delta;

        if (targetMonth < 0) {
            targetYear -= 1;
            targetMonth = 11;
        } else if (targetMonth > 11) {
            targetYear += 1;
            targetMonth = 0;
        }

        int[] clamped = WidgetStorage.clampYearMonth(targetYear, targetMonth);
        WidgetStorage.setWidgetYearMonth(context, widgetId, clamped[0], clamped[1]);
        updateSingleWidget(context, AppWidgetManager.getInstance(context), widgetId);
    }

    private static void updateSingleWidget(Context context, AppWidgetManager manager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_shift_monthly);
        boolean isDark = WidgetStorage.resolveIsDark(context);

        int[] ym = WidgetStorage.getWidgetYearMonth(context, appWidgetId);
        int year = ym[0];
        int monthIndex = ym[1];
        String period = WidgetShiftParser.makeMonthKey(year, monthIndex);

        boolean isAtMin = (year == WidgetStorage.MIN_YEAR && monthIndex == WidgetStorage.MIN_MONTH);
        boolean isAtMax = (year == WidgetStorage.MAX_YEAR && monthIndex == 11);

        // Apply Theme Colors & Drawables
        int textPrimary = isDark ? Color.parseColor("#F8FAFC") : Color.parseColor("#0F172A");
        int textSecondary = isDark ? Color.parseColor("#94A3B8") : Color.parseColor("#475569");
        int textMuted = isDark ? Color.parseColor("#64748B") : Color.parseColor("#738398");
        int textAdjacent = isDark ? Color.parseColor("#475569") : Color.parseColor("#94A3B8");
        int weekendText = isDark ? Color.parseColor("#FB7185") : Color.parseColor("#E11D48");
        int emeraldText = isDark ? Color.parseColor("#10B981") : Color.parseColor("#059669");
        int btnTintActive = textPrimary;
        int btnTintDisabled = isDark ? Color.parseColor("#475569") : Color.parseColor("#94A3B8");

        views.setInt(R.id.widget_root, "setBackgroundResource", isDark ? R.drawable.widget_bg_dark : R.drawable.widget_bg_light);
        int btnBgRes = isDark ? R.drawable.widget_btn_bg_dark : R.drawable.widget_btn_bg_light;
        views.setInt(R.id.widget_btn_prev, "setBackgroundResource", btnBgRes);
        views.setInt(R.id.widget_btn_next, "setBackgroundResource", btnBgRes);
        views.setInt(R.id.widget_btn_refresh, "setBackgroundResource", btnBgRes);

        views.setInt(R.id.widget_btn_prev, "setColorFilter", isAtMin ? btnTintDisabled : btnTintActive);
        views.setInt(R.id.widget_btn_next, "setColorFilter", isAtMax ? btnTintDisabled : btnTintActive);
        views.setInt(
            R.id.widget_btn_refresh,
            "setColorFilter",
            WidgetStorage.isSyncing(context) ? emeraldText : btnTintActive
        );

        views.setTextViewText(R.id.widget_month_title, WidgetShiftParser.formatMonthHeaderLabel(year, monthIndex));
        views.setTextColor(R.id.widget_month_title, textPrimary);

        for (int i = 0; i < 7; i++) {
            boolean isWeekend = (i == 0 || i == 6);
            views.setTextColor(WEEKDAY_IDS[i], isWeekend ? weekendText : textMuted);
        }

        // Bind PendingIntents (unique requestCode + explicit Uri per action/widgetId)
        views.setOnClickPendingIntent(
            R.id.widget_btn_prev,
            createWidgetBroadcastPendingIntent(context, appWidgetId, 1, ACTION_PREV_MONTH)
        );
        views.setOnClickPendingIntent(
            R.id.widget_btn_next,
            createWidgetBroadcastPendingIntent(context, appWidgetId, 2, ACTION_NEXT_MONTH)
        );
        views.setOnClickPendingIntent(
            R.id.widget_month_title,
            createWidgetBroadcastPendingIntent(context, appWidgetId, 3, ACTION_CURRENT_MONTH)
        );
        views.setOnClickPendingIntent(
            R.id.widget_btn_refresh,
            createWidgetBroadcastPendingIntent(context, appWidgetId, 4, ACTION_REFRESH)
        );

        PendingIntent openAppPi = createOpenAppPendingIntent(context, appWidgetId);
        views.setOnClickPendingIntent(R.id.widget_grid_container, openAppPi);
        views.setOnClickPendingIntent(R.id.widget_empty_state, openAppPi);
        views.setOnClickPendingIntent(R.id.widget_footer_bar, openAppPi);

        // Load Snapshots & Build Grid / Empty State
        String activeNik = WidgetStorage.getActiveNik(context);
        JSONObject snapshot = WidgetStorage.getPeriodSnapshot(context, period);
        boolean published = snapshot != null && snapshot.optBoolean("published", false);

        if (activeNik.isEmpty() || !published) {
            views.setViewVisibility(R.id.widget_grid_container, View.GONE);
            views.setViewVisibility(R.id.widget_empty_state, View.VISIBLE);
            views.setTextColor(R.id.widget_empty_title, textPrimary);
            views.setTextColor(R.id.widget_empty_desc, textSecondary);

            if (activeNik.isEmpty()) {
                views.setTextViewText(R.id.widget_empty_title, "Profil Personil Belum Dipilih");
                views.setTextViewText(
                    R.id.widget_empty_desc,
                    "Buka aplikasi myShift dan selesaikan pengaturan awal untuk menampilkan jadwal."
                );
            } else {
                String shortLabel = WidgetShiftParser.formatShortMonthName(monthIndex) + " " + year;
                views.setTextViewText(R.id.widget_empty_title, "Jadwal " + shortLabel + " Belum Tersedia");
                views.setTextViewText(
                    R.id.widget_empty_desc,
                    "Ketuk judul bulan untuk kembali ke bulan ini atau ketuk ikon muat ulang."
                );
            }
        } else {
            views.setViewVisibility(R.id.widget_grid_container, View.VISIBLE);
            views.setViewVisibility(R.id.widget_empty_state, View.GONE);

            Map<Integer, DayEntry> currentDays = parseSnapshotDays(snapshot);

            int prevYear = monthIndex == 0 ? year - 1 : year;
            int prevMonth = monthIndex == 0 ? 11 : monthIndex - 1;
            boolean canShowPrev = prevYear >= WidgetStorage.MIN_YEAR;
            int prevDaysInMonth = WidgetShiftParser.getDaysInMonth(prevYear, prevMonth);
            Map<Integer, DayEntry> prevDays = canShowPrev
                ? parseSnapshotDays(WidgetStorage.getPeriodSnapshot(context, WidgetShiftParser.makeMonthKey(prevYear, prevMonth)))
                : new HashMap<>();

            int nextYear = monthIndex == 11 ? year + 1 : year;
            int nextMonth = monthIndex == 11 ? 0 : monthIndex + 1;
            Map<Integer, DayEntry> nextDays = parseSnapshotDays(
                WidgetStorage.getPeriodSnapshot(context, WidgetShiftParser.makeMonthKey(nextYear, nextMonth))
            );

            int firstWeekday = WidgetShiftParser.getFirstWeekdayIndex(year, monthIndex);
            int daysInMonth = WidgetShiftParser.getDaysInMonth(year, monthIndex);
            int[] wibNow = WidgetShiftParser.getWibToday();
            String todayDateKey = WidgetShiftParser.makeDateKey(wibNow[0], wibNow[1], wibNow[2]);

            for (int cellIdx = 0; cellIdx < 42; cellIdx++) {
                int cellId = CELL_IDS[cellIdx];
                int numId = NUM_IDS[cellIdx];
                int pillId = PILL_IDS[cellIdx];
                int dotId = DOT_IDS[cellIdx];

                if (cellIdx < firstWeekday) {
                    // Leading cells (Januari 2027 tidak menampilkan sisa Desember 2026)
                    if (!canShowPrev) {
                        views.setViewVisibility(cellId, View.INVISIBLE);
                    } else {
                        int prevDay = prevDaysInMonth - firstWeekday + 1 + cellIdx;
                        DayEntry entry = prevDays.get(prevDay);
                        bindAdjacentCell(views, cellId, numId, pillId, dotId, prevDay, entry, isDark, textAdjacent);
                    }
                } else if (cellIdx < firstWeekday + daysInMonth) {
                    int dayNum = cellIdx - firstWeekday + 1;
                    DayEntry entry = currentDays.get(dayNum);
                    String cellDateKey = WidgetShiftParser.makeDateKey(year, monthIndex, dayNum);
                    boolean isToday = todayDateKey.equals(cellDateKey);
                    bindActiveCell(
                        views,
                        cellId,
                        numId,
                        pillId,
                        dotId,
                        dayNum,
                        entry,
                        isToday,
                        isDark,
                        textPrimary,
                        emeraldText
                    );
                } else {
                    int nextDay = cellIdx - (firstWeekday + daysInMonth) + 1;
                    DayEntry entry = nextDays.get(nextDay);
                    bindAdjacentCell(views, cellId, numId, pillId, dotId, nextDay, entry, isDark, textAdjacent);
                }
            }
        }

        // Footer Meta
        String group = snapshot != null && !snapshot.optString("group", "").isEmpty()
            ? snapshot.optString("group", "")
            : WidgetStorage.getActiveGroup(context);
        String role = snapshot != null && !snapshot.optString("roleLabel", "").isEmpty()
            ? snapshot.optString("roleLabel", "")
            : WidgetStorage.getActiveRole(context);
        String footerPerson;
        if (activeNik.isEmpty()) {
            footerPerson = "myShift · Urea 1B";
        } else if (!group.isEmpty() && !role.isEmpty()) {
            footerPerson = "Grup " + group + " · " + role;
        } else if (!group.isEmpty()) {
            footerPerson = "Grup " + group;
        } else {
            footerPerson = WidgetStorage.getActiveName(context).isEmpty()
                ? ("NIK " + activeNik)
                : WidgetStorage.getActiveName(context);
        }
        views.setTextViewText(R.id.widget_footer_person, footerPerson);
        views.setTextColor(R.id.widget_footer_person, textSecondary);

        String syncStatus;
        if (WidgetStorage.isSyncing(context)) {
            syncStatus = "Memperbarui...";
        } else {
            String lastLabel = snapshot != null && !snapshot.optString("updatedAt", "").isEmpty()
                ? snapshot.optString("updatedAt", "")
                : WidgetStorage.getLastSyncLabel(context);
            syncStatus = lastLabel.isEmpty() ? "" : ("Sync " + lastLabel);
        }
        views.setTextViewText(R.id.widget_footer_sync, syncStatus);
        views.setTextColor(R.id.widget_footer_sync, WidgetStorage.isSyncing(context) ? emeraldText : textMuted);

        manager.updateAppWidget(appWidgetId, views);
    }

    private static void bindActiveCell(
        RemoteViews views,
        int cellId,
        int numId,
        int pillId,
        int dotId,
        int dayNum,
        DayEntry entry,
        boolean isToday,
        boolean isDark,
        int textPrimary,
        int emeraldText
    ) {
        views.setViewVisibility(cellId, View.VISIBLE);
        views.setInt(
            cellId,
            "setBackgroundResource",
            isToday
                ? (isDark ? R.drawable.widget_cell_today_dark : R.drawable.widget_cell_today_light)
                : 0
        );
        views.setTextViewText(numId, String.valueOf(dayNum));
        views.setTextColor(numId, isToday ? emeraldText : textPrimary);

        boolean unread = entry != null && entry.unread;
        views.setViewVisibility(dotId, unread ? View.VISIBLE : View.GONE);

        String code = entry != null && !entry.code.isEmpty() ? entry.code : "—";
        String cat = entry != null ? entry.category : "NONE";
        views.setTextViewText(pillId, code);
        views.setTextViewTextSize(pillId, TypedValue.COMPLEX_UNIT_SP, code.length() > 4 ? 7.5f : 9.5f);
        views.setInt(pillId, "setBackgroundResource", resolvePillBackground(cat, isDark));
        views.setTextColor(pillId, resolvePillTextColor(cat, isDark));
    }

    private static void bindAdjacentCell(
        RemoteViews views,
        int cellId,
        int numId,
        int pillId,
        int dotId,
        int dayNum,
        DayEntry entry,
        boolean isDark,
        int textAdjacent
    ) {
        views.setViewVisibility(cellId, View.VISIBLE);
        views.setInt(cellId, "setBackgroundResource", 0);
        views.setTextViewText(numId, String.valueOf(dayNum));
        views.setTextColor(numId, textAdjacent);
        views.setViewVisibility(dotId, View.GONE);

        String code = entry != null && !entry.code.isEmpty() ? entry.code : "";
        if (code.isEmpty()) {
            views.setTextViewText(pillId, "");
            views.setInt(pillId, "setBackgroundResource", 0);
        } else {
            views.setTextViewText(pillId, code);
            views.setTextViewTextSize(pillId, TypedValue.COMPLEX_UNIT_SP, code.length() > 4 ? 7f : 8.5f);
            views.setInt(pillId, "setBackgroundResource", isDark ? R.drawable.widget_pill_none_dark : R.drawable.widget_pill_none_light);
            views.setTextColor(pillId, textAdjacent);
        }
    }

    private static int resolvePillBackground(String cat, boolean isDark) {
        switch (cat == null ? "" : cat) {
            case "P":
                return isDark ? R.drawable.widget_pill_p_dark : R.drawable.widget_pill_p_light;
            case "I":
                return isDark ? R.drawable.widget_pill_i_dark : R.drawable.widget_pill_i_light;
            case "S":
                return isDark ? R.drawable.widget_pill_s_dark : R.drawable.widget_pill_s_light;
            case "M":
                return isDark ? R.drawable.widget_pill_m_dark : R.drawable.widget_pill_m_light;
            case "II":
                return isDark ? R.drawable.widget_pill_ii_dark : R.drawable.widget_pill_ii_light;
            case "OFF":
                return isDark ? R.drawable.widget_pill_off_dark : R.drawable.widget_pill_off_light;
            default:
                return isDark ? R.drawable.widget_pill_none_dark : R.drawable.widget_pill_none_light;
        }
    }

    private static int resolvePillTextColor(String cat, boolean isDark) {
        if (isDark) {
            switch (cat == null ? "" : cat) {
                case "P": return Color.parseColor("#A7F3D0");
                case "I": return Color.parseColor("#ECFDF5");
                case "S": return Color.parseColor("#FFEDD5");
                case "M": return Color.parseColor("#F3E8FF");
                case "II": return Color.parseColor("#F5F3FF");
                case "OFF": return Color.parseColor("#FFE4E6");
                default: return Color.parseColor("#94A3B8");
            }
        }
        switch (cat == null ? "" : cat) {
            case "P": return Color.parseColor("#065F46");
            case "I": return Color.parseColor("#064E3B");
            case "S": return Color.parseColor("#9A3412");
            case "M": return Color.parseColor("#581C87");
            case "II": return Color.parseColor("#3B0764");
            case "OFF": return Color.parseColor("#9F1239");
            default: return Color.parseColor("#475569");
        }
    }

    private static PendingIntent createWidgetBroadcastPendingIntent(
        Context context,
        int appWidgetId,
        int actionCode,
        String action
    ) {
        Intent intent = new Intent(context, ShiftMonthlyWidgetProvider.class);
        intent.setAction(action);
        intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        intent.setData(Uri.parse("myshift://widget/" + appWidgetId + "/" + actionCode));
        int requestCode = (appWidgetId * 10) + actionCode;
        return PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static PendingIntent createOpenAppPendingIntent(Context context, int appWidgetId) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        intent.setData(Uri.parse("myshift://widget/" + appWidgetId + "/open"));
        int requestCode = (appWidgetId * 10) + 5;
        return PendingIntent.getActivity(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static Map<Integer, DayEntry> parseSnapshotDays(JSONObject snapshot) {
        Map<Integer, DayEntry> map = new HashMap<>();
        if (snapshot == null) return map;
        JSONArray arr = snapshot.optJSONArray("days");
        if (arr == null) return map;
        for (int i = 0; i < arr.length(); i++) {
            JSONObject item = arr.optJSONObject(i);
            if (item == null) continue;
            int d = item.optInt("d", i + 1);
            String code = item.optString("code", "").trim();
            String cat = item.optString("cat", "NONE").trim();
            boolean unread = item.optBoolean("unread", false);
            map.put(d, new DayEntry(code, cat, unread));
        }
        return map;
    }

    private static final class DayEntry {
        final String code;
        final String category;
        final boolean unread;

        DayEntry(String code, String category, boolean unread) {
            this.code = code;
            this.category = category;
            this.unread = unread;
        }
    }
}
