package com.urea1b.myshift.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import com.urea1b.myshift.MainActivity;
import com.urea1b.myshift.R;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class ShiftMonthlyWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_PREV_MONTH = "com.urea1b.myshift.widget.PREV_MONTH";
    public static final String ACTION_NEXT_MONTH = "com.urea1b.myshift.widget.NEXT_MONTH";
    public static final String ACTION_TODAY_MONTH = "com.urea1b.myshift.widget.TODAY_MONTH";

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
        R.id.widget_wd_0, R.id.widget_wd_1, R.id.widget_wd_2, R.id.widget_wd_3,
        R.id.widget_wd_4, R.id.widget_wd_5, R.id.widget_wd_6
    };

    private static final class DayEntry {
        final String code;
        final String category;
        final boolean unread;
        final boolean holiday;
        final boolean gold;

        DayEntry(String code, String category, boolean unread, boolean holiday, boolean gold) {
            this.code = code;
            this.category = category;
            this.unread = unread;
            this.holiday = holiday;
            this.gold = gold;
        }
    }

    protected int getWidgetLayoutResId() {
        return R.layout.widget_shift_monthly;
    }

    protected boolean isCompactVariant() {
        return false;
    }

    public static void refreshAllWidgets(Context context) {
        if (context == null) {
            return;
        }
        Context appCtx = context.getApplicationContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(appCtx);
        refreshProviderWidgets(appCtx, manager, ShiftMonthlyWidgetProvider.class, R.layout.widget_shift_monthly, false);
        refreshProviderWidgets(appCtx, manager, ShiftMonthlyCompactWidgetProvider.class, R.layout.widget_shift_monthly_4x3, true);
    }

    private static void refreshProviderWidgets(
        Context appCtx,
        AppWidgetManager manager,
        Class<? extends ShiftMonthlyWidgetProvider> providerCls,
        int layoutResId,
        boolean isCompact
    ) {
        if (appCtx == null || manager == null) {
            return;
        }
        ComponentName component = new ComponentName(appCtx, providerCls);
        int[] ids = manager.getAppWidgetIds(component);
        if (ids == null || ids.length == 0) {
            return;
        }
        for (int widgetId : ids) {
            try {
                updateSingleWidget(appCtx, manager, widgetId, providerCls, layoutResId, isCompact);
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        ShiftWidgetSyncWorker.schedulePeriodic(context);
        ShiftWidgetSyncWorker.enqueueDebounced(context, "onEnabled");
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        Context appCtx = context.getApplicationContext();
        AppWidgetManager manager = AppWidgetManager.getInstance(appCtx);
        int[] mainIds = manager.getAppWidgetIds(new ComponentName(appCtx, ShiftMonthlyWidgetProvider.class));
        int[] compactIds = manager.getAppWidgetIds(new ComponentName(appCtx, ShiftMonthlyCompactWidgetProvider.class));
        boolean hasAny = (mainIds != null && mainIds.length > 0) || (compactIds != null && compactIds.length > 0);
        if (!hasAny) {
            ShiftWidgetSyncWorker.cancelPeriodic(appCtx);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (context == null || appWidgetManager == null || appWidgetIds == null || appWidgetIds.length == 0) {
            return;
        }
        Context appCtx = context.getApplicationContext();
        for (int widgetId : appWidgetIds) {
            try {
                updateSingleWidget(appCtx, appWidgetManager, widgetId, getClass(), getWidgetLayoutResId(), isCompactVariant());
            } catch (Exception ignored) {
            }
        }
        ShiftWidgetSyncWorker.schedulePeriodic(appCtx);
        ShiftWidgetSyncWorker.enqueueDebounced(appCtx, "onUpdate");
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) {
            return;
        }
        String action = intent.getAction();
        Context appCtx = context.getApplicationContext();

        if (ACTION_PREV_MONTH.equals(action)) {
            WidgetStorage.stepViewMonth(appCtx, -1);
            refreshAllWidgets(appCtx);
            ShiftWidgetSyncWorker.enqueueDebounced(appCtx, ACTION_PREV_MONTH);
        } else if (ACTION_NEXT_MONTH.equals(action)) {
            WidgetStorage.stepViewMonth(appCtx, 1);
            refreshAllWidgets(appCtx);
            ShiftWidgetSyncWorker.enqueueDebounced(appCtx, ACTION_NEXT_MONTH);
        } else if (ACTION_TODAY_MONTH.equals(action)) {
            WidgetStorage.resetViewToToday(appCtx);
            refreshAllWidgets(appCtx);
            ShiftWidgetSyncWorker.enqueueDebounced(appCtx, ACTION_TODAY_MONTH);
        }
    }

    private static PendingIntent createActionPendingIntent(
        Context ctx,
        Class<? extends ShiftMonthlyWidgetProvider> providerCls,
        String action,
        int requestCode
    ) {
        Intent intent = new Intent(ctx, providerCls);
        intent.setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getBroadcast(ctx, requestCode, intent, flags);
    }

    private static PendingIntent createOpenAppPendingIntent(Context ctx) {
        Intent intent = new Intent(ctx, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getActivity(ctx, 100, intent, flags);
    }

    private static PendingIntent createOpenDatePendingIntent(
        Context ctx,
        int requestCode,
        String dateKey,
        String activeNik
    ) {
        Intent intent = new Intent(ctx, MainActivity.class);
        intent.setAction(Intent.ACTION_VIEW);
        Uri.Builder uriBuilder = Uri.parse("myshift://widget/open")
            .buildUpon()
            .appendQueryParameter("openDate", dateKey)
            .appendQueryParameter("dateKey", dateKey)
            .appendQueryParameter("count", "1");
        if (activeNik != null && !activeNik.isEmpty()) {
            uriBuilder.appendQueryParameter("nik", activeNik);
        }
        intent.setData(uriBuilder.build());
        intent.putExtra("openDate", dateKey);
        intent.putExtra("dateKey", dateKey);
        intent.putExtra("date", dateKey);
        intent.putExtra("count", "1");
        if (activeNik != null && !activeNik.isEmpty()) {
            intent.putExtra("nik", activeNik);
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getActivity(ctx, requestCode, intent, flags);
    }

    private static void updateSingleWidget(
        Context context,
        AppWidgetManager manager,
        int appWidgetId,
        Class<? extends ShiftMonthlyWidgetProvider> providerCls,
        int layoutResId,
        boolean isCompact
    ) {
        RemoteViews views = new RemoteViews(context.getPackageName(), layoutResId);
        boolean isDark = WidgetStorage.isEffectiveDarkTheme(context);

        int textPrimary = Color.parseColor(isDark ? "#F8FAFC" : "#0F172A");
        int textSecondary = Color.parseColor(isDark ? "#94A3B8" : "#475569");
        int textMuted = Color.parseColor(isDark ? "#64748B" : "#738398");
        int textAdjacent = Color.parseColor(isDark ? "#475569" : "#94A3B8");
        int holidayText = Color.parseColor(isDark ? "#FB7185" : "#E11D48");
        int emeraldText = Color.parseColor(isDark ? "#10B981" : "#059669");
        int btnTintActive = Color.parseColor(isDark ? "#E2E8F0" : "#0F172A");
        int btnTintDisabled = Color.parseColor(isDark ? "#475569" : "#94A3B8");

        views.setInt(
            R.id.widget_root,
            "setBackgroundResource",
            isDark ? R.drawable.widget_bg_dark : R.drawable.widget_bg_light
        );

        int[] viewPeriod = WidgetStorage.getViewPeriod(context);
        int year = viewPeriod[0];
        int monthIndex = viewPeriod[1];
        boolean isAtMin = (year <= WidgetStorage.MIN_YEAR && monthIndex <= 0);
        boolean isAtMax = (year >= WidgetStorage.MAX_YEAR && monthIndex >= 11);

        int btnBgRes = isDark ? R.drawable.widget_btn_bg_dark : R.drawable.widget_btn_bg_light;
        views.setInt(R.id.widget_btn_prev, "setBackgroundResource", btnBgRes);
        views.setInt(R.id.widget_btn_next, "setBackgroundResource", btnBgRes);

        views.setInt(R.id.widget_btn_prev, "setColorFilter", isAtMin ? btnTintDisabled : btnTintActive);
        views.setInt(R.id.widget_btn_next, "setColorFilter", isAtMax ? btnTintDisabled : btnTintActive);

        views.setTextViewText(R.id.widget_month_title, WidgetShiftParser.formatMonthHeaderLabel(year, monthIndex));
        views.setTextColor(R.id.widget_month_title, textPrimary);

        views.setTextColor(WEEKDAY_IDS[0], holidayText);
        for (int i = 1; i <= 5; i++) {
            views.setTextColor(WEEKDAY_IDS[i], textMuted);
        }
        views.setTextColor(WEEKDAY_IDS[6], holidayText);

        views.setOnClickPendingIntent(
            R.id.widget_btn_prev,
            createActionPendingIntent(context, providerCls, ACTION_PREV_MONTH, 101)
        );
        views.setOnClickPendingIntent(
            R.id.widget_btn_next,
            createActionPendingIntent(context, providerCls, ACTION_NEXT_MONTH, 102)
        );
        views.setOnClickPendingIntent(
            R.id.widget_month_title,
            createActionPendingIntent(context, providerCls, ACTION_TODAY_MONTH, 103)
        );

        PendingIntent openAppPi = createOpenAppPendingIntent(context);
        views.setOnClickPendingIntent(R.id.widget_grid_container, openAppPi);
        views.setOnClickPendingIntent(R.id.widget_empty_state, openAppPi);
        views.setOnClickPendingIntent(R.id.widget_loading_state, openAppPi);

        String activeNik = WidgetStorage.getActiveNik(context);
        String periodKey = WidgetShiftParser.makeMonthKey(year, monthIndex);
        JSONObject snapshot = activeNik.isEmpty() ? null : WidgetStorage.getPeriodSnapshot(context, periodKey);
        boolean goldEnabled = WidgetStorage.isGoldShiftEnabled(context);

        if (activeNik.isEmpty()) {
            views.setViewVisibility(R.id.widget_grid_container, View.GONE);
            views.setViewVisibility(R.id.widget_loading_state, View.GONE);
            views.setViewVisibility(R.id.widget_empty_state, View.VISIBLE);
            views.setImageViewResource(
                R.id.widget_empty_icon,
                isDark ? R.drawable.ic_widget_calendar_empty_dark : R.drawable.ic_widget_calendar_empty_light
            );
            views.setTextColor(R.id.widget_empty_title, textPrimary);
            views.setTextColor(R.id.widget_empty_desc, textSecondary);
            views.setTextViewText(R.id.widget_empty_title, "Profil Belum Dipilih");
            views.setTextViewText(
                R.id.widget_empty_desc,
                "Ketuk untuk membuka myShift dan memilih personil Anda."
            );
        } else if (snapshot == null) {
            views.setViewVisibility(R.id.widget_grid_container, View.GONE);
            if (WidgetStorage.isSyncing(context)) {
                views.setViewVisibility(R.id.widget_empty_state, View.GONE);
                views.setViewVisibility(R.id.widget_loading_state, View.VISIBLE);
                views.setImageViewResource(
                    R.id.widget_loading_icon,
                    isDark ? R.drawable.ic_widget_calendar_loading_dark : R.drawable.ic_widget_calendar_loading_light
                );
                views.setTextColor(R.id.widget_loading_title, textPrimary);
                views.setTextColor(R.id.widget_loading_desc, textSecondary);
                views.setTextViewText(R.id.widget_loading_title, "Memuat Jadwal");
                views.setTextViewText(R.id.widget_loading_desc, "Menyiapkan data shift terbaru...");
            } else {
                views.setViewVisibility(R.id.widget_loading_state, View.GONE);
                views.setViewVisibility(R.id.widget_empty_state, View.VISIBLE);
                views.setImageViewResource(
                    R.id.widget_empty_icon,
                    isDark ? R.drawable.ic_widget_calendar_empty_dark : R.drawable.ic_widget_calendar_empty_light
                );
                views.setTextColor(R.id.widget_empty_title, textPrimary);
                views.setTextColor(R.id.widget_empty_desc, textSecondary);
                String shortLabel = WidgetShiftParser.formatShortMonthName(monthIndex) + " " + year;
                views.setTextViewText(R.id.widget_empty_title, "Jadwal " + shortLabel + " Belum Tersedia");
                views.setTextViewText(
                    R.id.widget_empty_desc,
                    "Ketuk judul bulan untuk kembali ke bulan ini."
                );
            }
        } else {
            views.setViewVisibility(R.id.widget_grid_container, View.VISIBLE);
            views.setViewVisibility(R.id.widget_empty_state, View.GONE);
            views.setViewVisibility(R.id.widget_loading_state, View.GONE);

            Set<String> storedHolidayDates = WidgetStorage.getHolidayDateSet(context);
            Map<Integer, DayEntry> currentDays = parseSnapshotDays(snapshot, year, monthIndex, storedHolidayDates);

            int prevYear = monthIndex == 0 ? year - 1 : year;
            int prevMonth = monthIndex == 0 ? 11 : monthIndex - 1;
            boolean canShowPrev = prevYear >= WidgetStorage.MIN_YEAR;
            int prevDaysInMonth = WidgetShiftParser.getDaysInMonth(prevYear, prevMonth);
            Map<Integer, DayEntry> prevDays = canShowPrev
                ? parseSnapshotDays(
                    WidgetStorage.getPeriodSnapshot(context, WidgetShiftParser.makeMonthKey(prevYear, prevMonth)),
                    prevYear,
                    prevMonth,
                    storedHolidayDates
                )
                : new HashMap<>();

            int nextYear = monthIndex == 11 ? year + 1 : year;
            int nextMonth = monthIndex == 11 ? 0 : monthIndex + 1;
            Map<Integer, DayEntry> nextDays = parseSnapshotDays(
                WidgetStorage.getPeriodSnapshot(context, WidgetShiftParser.makeMonthKey(nextYear, nextMonth)),
                nextYear,
                nextMonth,
                storedHolidayDates
            );

            int firstWeekday = WidgetShiftParser.getFirstWeekdayIndex(year, monthIndex);
            int daysInMonth = WidgetShiftParser.getDaysInMonth(year, monthIndex);
            int[] wibNow = WidgetShiftParser.getWibToday();
            String todayDateKey = WidgetShiftParser.makeDateKey(wibNow[0], wibNow[1], wibNow[2]);
            boolean useLocalUnreadDates = WidgetStorage.hasApkUnreadState(context);
            Set<String> localUnreadDates = useLocalUnreadDates
                ? WidgetStorage.getUnreadDates(context)
                : Collections.emptySet();

            for (int cellIdx = 0; cellIdx < 42; cellIdx++) {
                int cellId = CELL_IDS[cellIdx];
                int numId = NUM_IDS[cellIdx];
                int pillId = PILL_IDS[cellIdx];
                int dotId = DOT_IDS[cellIdx];
                int requestCode = 2000 + cellIdx;

                if (cellIdx < firstWeekday) {
                    if (!canShowPrev) {
                        views.setViewVisibility(cellId, View.INVISIBLE);
                        views.setInt(cellId, "setBackgroundResource", 0);
                        views.setOnClickPendingIntent(cellId, openAppPi);
                    } else {
                        int prevDay = prevDaysInMonth - firstWeekday + 1 + cellIdx;
                        DayEntry entry = prevDays.get(prevDay);
                        bindAdjacentCell(
                            views,
                            cellId,
                            numId,
                            pillId,
                            dotId,
                            prevDay,
                            entry,
                            goldEnabled,
                            isDark,
                            isCompact,
                            textAdjacent
                        );
                        String prevDateKey = WidgetShiftParser.makeDateKey(prevYear, prevMonth, prevDay);
                        views.setOnClickPendingIntent(
                            cellId,
                            createOpenDatePendingIntent(context, requestCode, prevDateKey, activeNik)
                        );
                    }
                } else if (cellIdx < firstWeekday + daysInMonth) {
                    int dayNum = cellIdx - firstWeekday + 1;
                    DayEntry entry = currentDays.get(dayNum);
                    String cellDateKey = WidgetShiftParser.makeDateKey(year, monthIndex, dayNum);
                    boolean isToday = todayDateKey.equals(cellDateKey);
                    boolean isHoliday = entry != null
                        ? entry.holiday
                        : WidgetShiftParser.isHolidayDateKey(cellDateKey, storedHolidayDates);
                    boolean showUnread = entry != null && (useLocalUnreadDates
                        ? localUnreadDates.contains(cellDateKey)
                        : entry.unread);
                    bindActiveCell(
                        views,
                        cellId,
                        numId,
                        pillId,
                        dotId,
                        dayNum,
                        entry,
                        showUnread,
                        isToday,
                        isHoliday,
                        goldEnabled,
                        isDark,
                        isCompact,
                        textPrimary,
                        emeraldText,
                        holidayText
                    );
                    views.setOnClickPendingIntent(
                        cellId,
                        createOpenDatePendingIntent(context, requestCode, cellDateKey, activeNik)
                    );
                } else {
                    int nextDay = cellIdx - (firstWeekday + daysInMonth) + 1;
                    DayEntry entry = nextDays.get(nextDay);
                    bindAdjacentCell(
                        views,
                        cellId,
                        numId,
                        pillId,
                        dotId,
                        nextDay,
                        entry,
                        goldEnabled,
                        isDark,
                        isCompact,
                        textAdjacent
                    );
                    if (nextYear <= WidgetStorage.MAX_YEAR) {
                        String nextDateKey = WidgetShiftParser.makeDateKey(nextYear, nextMonth, nextDay);
                        views.setOnClickPendingIntent(
                            cellId,
                            createOpenDatePendingIntent(context, requestCode, nextDateKey, activeNik)
                        );
                    } else {
                        views.setOnClickPendingIntent(cellId, openAppPi);
                    }
                }
            }
        }

        manager.updateAppWidget(appWidgetId, views);
    }

    private static Map<Integer, DayEntry> parseSnapshotDays(
        JSONObject snapshot,
        int year,
        int monthIndex,
        Set<String> storedHolidayDates
    ) {
        Map<Integer, DayEntry> map = new HashMap<>();
        if (snapshot == null) {
            return map;
        }
        JSONArray daysArr = snapshot.optJSONArray("days");
        if (daysArr == null) {
            return map;
        }
        for (int i = 0; i < daysArr.length(); i++) {
            JSONObject obj = daysArr.optJSONObject(i);
            if (obj == null) continue;
            int d = obj.optInt("d", 0);
            if (d < 1 || d > 31) continue;
            String code = obj.optString("code", "—");
            String cat = obj.optString("cat", "NONE");
            boolean unread = obj.optBoolean("unread", false);
            String dateKey = WidgetShiftParser.makeDateKey(year, monthIndex, d);
            boolean holiday = obj.has("holiday")
                ? obj.optBoolean("holiday", false)
                : WidgetShiftParser.isHolidayDateKey(dateKey, storedHolidayDates);
            boolean gold = obj.has("gold")
                ? obj.optBoolean("gold", false)
                : (holiday && WidgetShiftParser.isWorkingShiftCategory(cat));
            gold = gold && WidgetShiftParser.isWorkingShiftCategory(cat);
            map.put(d, new DayEntry(code, cat, unread, holiday, gold));
        }
        return map;
    }

    private static void bindAdjacentCell(
        RemoteViews views,
        int cellId,
        int numId,
        int pillId,
        int dotId,
        int dayNum,
        DayEntry entry,
        boolean goldEnabled,
        boolean isDark,
        boolean isCompact,
        int textAdjacent
    ) {
        views.setViewVisibility(cellId, View.VISIBLE);
        views.setInt(cellId, "setBackgroundResource", 0);
        views.setTextViewText(numId, String.valueOf(dayNum));
        views.setTextColor(numId, textAdjacent);
        views.setViewVisibility(dotId, View.GONE);
        views.setViewVisibility(pillId, View.VISIBLE);

        if (entry != null && entry.code != null && !"—".equals(entry.code)) {
            boolean isGold = goldEnabled && entry.gold && WidgetShiftParser.isWorkingShiftCategory(entry.category);
            int pillColor = resolvePillTextColor(entry.category, isDark, isGold);
            views.setTextViewText(pillId, formatPillTextWithRightFade(entry.code, pillColor, isCompact));
            views.setTextViewTextSize(pillId, TypedValue.COMPLEX_UNIT_SP, resolvePillFontSizeSp(entry.code, isCompact));
            views.setInt(pillId, "setBackgroundResource", resolvePillBg(entry.category, isDark, isGold));
            views.setTextColor(pillId, pillColor);
        } else {
            views.setTextViewText(pillId, "—");
            views.setTextViewTextSize(pillId, TypedValue.COMPLEX_UNIT_SP, resolvePillFontSizeSp("—", isCompact));
            views.setInt(pillId, "setBackgroundResource", resolvePillBg("NONE", isDark, false));
            views.setTextColor(pillId, textAdjacent);
        }
    }

    private static void bindActiveCell(
        RemoteViews views,
        int cellId,
        int numId,
        int pillId,
        int dotId,
        int dayNum,
        DayEntry entry,
        boolean showUnread,
        boolean isToday,
        boolean isHoliday,
        boolean goldEnabled,
        boolean isDark,
        boolean isCompact,
        int textPrimary,
        int emeraldText,
        int holidayText
    ) {
        views.setViewVisibility(cellId, View.VISIBLE);
        if (isToday) {
            views.setInt(
                cellId,
                "setBackgroundResource",
                isDark ? R.drawable.widget_cell_today_dark : R.drawable.widget_cell_today_light
            );
        } else {
            views.setInt(cellId, "setBackgroundResource", 0);
        }

        views.setTextViewText(numId, String.valueOf(dayNum));
        views.setTextColor(numId, isHoliday ? holidayText : (isToday ? emeraldText : textPrimary));

        views.setViewVisibility(dotId, showUnread ? View.VISIBLE : View.GONE);
        views.setViewVisibility(pillId, View.VISIBLE);

        String code = entry != null && entry.code != null ? entry.code : "—";
        String cat = entry != null && entry.category != null ? entry.category : "NONE";
        boolean isGold = goldEnabled && entry != null && entry.gold && WidgetShiftParser.isWorkingShiftCategory(cat);
        int pillColor = resolvePillTextColor(cat, isDark, isGold);
        views.setTextViewText(pillId, formatPillTextWithRightFade(code, pillColor, isCompact));
        views.setTextViewTextSize(pillId, TypedValue.COMPLEX_UNIT_SP, resolvePillFontSizeSp(code, isCompact));
        views.setInt(pillId, "setBackgroundResource", resolvePillBg(cat, isDark, isGold));
        views.setTextColor(pillId, pillColor);
    }

    /**
     * Terapkan efek fade-out di ujung kanan KHUSUS teks kode shift panjang (>= 6 karakter,
     * mis. TRAINING, SERTIFIKASI, SINERGI, PATIGENI, DISPENSASI, atau custom kode panjang).
     * Kode pendek (P, S, M, ND, II*, I*, P/M, S/P, OFF, SPPD, CUBES) tetap utuh & solid 100%.
     * Menggunakan SpannableString + ForegroundColorSpan agar hanya warna teks yang memudar
     * sementara latar belakang pil tetap solid & kompatibel penuh dengan RemoteViews.
     */
    private static CharSequence formatPillTextWithRightFade(String code, int textColor, boolean isCompact) {
        if (code == null || code.length() <= 5) {
            return code == null ? "—" : code;
        }
        int maxDisplayChars = isCompact ? 6 : 7;
        String display = code.length() > maxDisplayChars ? code.substring(0, maxDisplayChars) : code;
        int len = display.length();
        if (len <= 5) {
            return display;
        }

        SpannableString span = new SpannableString(display);
        int rgb = textColor & 0x00FFFFFF;
        if (!isCompact && code.length() == 6) {
            int[] alphas = { 172, 72 };
            for (int i = 0; i < alphas.length; i++) {
                int idx = len - alphas.length + i;
                if (idx >= 0 && idx < len) {
                    span.setSpan(
                        new ForegroundColorSpan((alphas[i] << 24) | rgb),
                        idx,
                        idx + 1,
                        Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                    );
                }
            }
        } else {
            int[] alphas = { 192, 110, 38 };
            for (int i = 0; i < alphas.length; i++) {
                int idx = len - alphas.length + i;
                if (idx >= 0 && idx < len) {
                    span.setSpan(
                        new ForegroundColorSpan((alphas[i] << 24) | rgb),
                        idx,
                        idx + 1,
                        Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
                    );
                }
            }
        }
        return span;
    }

    private static float resolvePillFontSizeSp(String code, boolean isCompact) {
        if (code == null) return isCompact ? 11.0f : 12.0f;
        int len = code.length();
        if (isCompact) {
            if (len >= 6) return 8.5f;
            if (len == 5) return 9.0f;
            if (len == 4) return 10.0f;
            return 11.0f;
        }
        if (len >= 6) return 9.0f;
        if (len == 5) return 9.5f;
        if (len == 4) return 10.5f;
        return 12.0f;
    }

    private static int resolvePillBg(String category, boolean isDark, boolean isGold) {
        if (isGold && WidgetShiftParser.isWorkingShiftCategory(category)) {
            return isDark ? R.drawable.widget_pill_gold_dark : R.drawable.widget_pill_gold_light;
        }
        if ("P".equals(category)) return isDark ? R.drawable.widget_pill_p_dark : R.drawable.widget_pill_p_light;
        if ("I".equals(category)) return isDark ? R.drawable.widget_pill_i_dark : R.drawable.widget_pill_i_light;
        if ("S".equals(category)) return isDark ? R.drawable.widget_pill_s_dark : R.drawable.widget_pill_s_light;
        if ("M".equals(category)) return isDark ? R.drawable.widget_pill_m_dark : R.drawable.widget_pill_m_light;
        if ("II".equals(category)) return isDark ? R.drawable.widget_pill_ii_dark : R.drawable.widget_pill_ii_light;
        if ("OFF".equals(category)) return isDark ? R.drawable.widget_pill_off_dark : R.drawable.widget_pill_off_light;
        if ("SAKIT".equals(category)) return isDark ? R.drawable.widget_pill_sakit_dark : R.drawable.widget_pill_sakit_light;
        if ("ND".equals(category)) return isDark ? R.drawable.widget_pill_nd_dark : R.drawable.widget_pill_nd_light;
        if ("CYAN".equals(category)) return isDark ? R.drawable.widget_pill_cyan_dark : R.drawable.widget_pill_cyan_light;
        return isDark ? R.drawable.widget_pill_none_dark : R.drawable.widget_pill_none_light;
    }

    private static int resolvePillTextColor(String category, boolean isDark, boolean isGold) {
        if (isGold && WidgetShiftParser.isWorkingShiftCategory(category)) {
            return Color.parseColor(isDark ? "#FDE68A" : "#5C3D00");
        }
        if ("P".equals(category)) return Color.parseColor(isDark ? "#A7F3D0" : "#065F46");
        if ("I".equals(category)) return Color.parseColor(isDark ? "#ECFDF5" : "#064E3B");
        if ("S".equals(category)) return Color.parseColor(isDark ? "#FFEDD5" : "#92400E");
        if ("M".equals(category)) return Color.parseColor(isDark ? "#F3E8FF" : "#581C87");
        if ("II".equals(category)) return Color.parseColor(isDark ? "#F5F3FF" : "#3B0764");
        if ("OFF".equals(category)) return Color.parseColor(isDark ? "#FFE4E6" : "#9F1239");
        if ("SAKIT".equals(category)) return Color.parseColor(isDark ? "#FECACA" : "#991B1B");
        if ("ND".equals(category)) return Color.parseColor(isDark ? "#BFDBFE" : "#1E40AF");
        if ("CYAN".equals(category)) return Color.parseColor(isDark ? "#A5F3FC" : "#155E75");
        return Color.parseColor(isDark ? "#64748B" : "#738398");
    }
}
