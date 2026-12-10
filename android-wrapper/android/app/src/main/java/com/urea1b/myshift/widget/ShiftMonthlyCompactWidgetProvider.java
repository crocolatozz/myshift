package com.urea1b.myshift.widget;

import com.urea1b.myshift.R;

public class ShiftMonthlyCompactWidgetProvider extends ShiftMonthlyWidgetProvider {
    @Override
    protected int getWidgetLayoutResId() {
        return R.layout.widget_shift_monthly_4x3;
    }

    @Override
    protected boolean isCompactVariant() {
        return true;
    }
}
