// @ts-nocheck
// #ifndef UNI-APP-X
import { computed, inject } from '@/uni_modules/dack-ui/libs/utils/vue';
// #endif

import { themeTokens } from '@/uni_modules/dack-ui/libs/css';
import { coalesce } from '@/uni_modules/dack-ui/libs/utils/coalesce';
import type { DailyPunchProps } from '../types/index.uts';
import { ComputedRef } from '@/uni_modules/dack-ui/libs/utils/vue';

export type DailyPunchThemeVars = {
	// dailyPunchMonthTitleHeight ?: string
	// dailyPunchMonthTitleFontSize ?: string
	dailyPunchMonthTitleColor ?: string
	// dailyPunchWeekHeight ?: string
	// dailyPunchWeekFontSize ?: string
	dailyPunchWeekColor ?: string
	// dailyPunchDayHeight ?: string
	// dailyPunchDayFontSize ?: string
	dailyPunchDisabledColor ?: string
	dailyPunchTextColor ?: string
	dailyPunchSelectedBgColor ?: string
	dailyPunchUnsignedColor ?: string
	dailyPunchColor ?: string
}

export function useToken(props : DailyPunchProps) : ComputedRef<DailyPunchThemeVars> {
	const themeVars = inject('limeConfigProviderThemeVars', computed(() => ({})))
	return computed(() => {
		const vars = themeVars.value;
		const tokens = themeTokens.value;
		return {
			// 优先级：props > 主题变量 > 默认值
			dailyPunchMonthTitleColor: coalesce<string>(
				props.textColor,
				vars['dailyPunchMonthTitleColor']
				// #ifdef UNI-APP-X && APP
				,tokens['textColor1']
				// #endif
			),
			dailyPunchWeekColor: coalesce<string>(
				props.weekColor,
				vars['dailyPunchWeekColor']
				// #ifdef UNI-APP-X && APP
				, tokens['textColor3'] as string | null
				// #endif
			),
			dailyPunchDisabledColor: coalesce<string>(
				props.disabledColor,
				vars['dailyPunchDisabledColor']
				// #ifdef UNI-APP-X && APP
				, tokens['textColor3'] as string | null
				// #endif
			),
			dailyPunchTextColor: coalesce<string>(
				props.textColor,
				vars['dailyPunchTextColor']
				// #ifdef UNI-APP-X && APP
				, tokens['textColor1'] as string | null
				// #endif
			),
			dailyPunchSelectedBgColor: coalesce<string>(
				props.selectedDayBgColor,
				vars['dailyPunchSelectedBgColor']
				// #ifdef UNI-APP-X && APP
				, tokens['fill2'] as string | null
				// #endif
			),
			dailyPunchUnsignedColor: coalesce<string>(
				props.unsignedColor,
				vars['dailyPunchUnsignedColor']
				// #ifdef UNI-APP-X && APP
				, '#F1A33A'
				// #endif
			),
			dailyPunchColor: coalesce<string>(
				props.color,
				vars['dailyPunchColor']
				// #ifdef UNI-APP-X && APP
				, tokens['primaryColor6'] as string | null
				// #endif
			),
		} as DailyPunchThemeVars
	})
}