// @ts-nocheck
// #ifndef UNI-APP-X
import { shallowRef, ref, watchEffect, onMounted, computed, getCurrentInstance } from '@/uni_modules/dack-ui/libs/utils/vue';
// #endif
import { Calendar } from './calender'
import { unitConvert } from '@/uni_modules/dack-ui/libs/utils/unitConvert';
import { addUnit } from '@/uni_modules/dack-ui/libs/utils/addUnit';
import { stringifyStyle } from '@/uni_modules/dack-ui/libs/utils/stringifyStyle';
import type { LimeDailyPunchOptions } from '../types/index.uts';

// import { classNames } from '@/uni_modules/dack-ui/libs/utils/classNames';
// import { createBem } from '@/uni_modules/dack-ui/libs/utils/bem';


export function useDailyPunchTemplate(props) {
	const instance = getCurrentInstance()
	const calender = new Calendar()
	const currentMonth = ref([])
	const currentDays = ref([])
	const selectDate = shallowRef(null)

	const calcWeek = computed(() => {
		const normalWeek = props.week
		const weekStartsOn = props.weekStartsOn
		const sIndex = weekStartsOn < 0 ? 0 : weekStartsOn >= normalWeek.length ? normalWeek.length - 1 : weekStartsOn
		normalWeek.unshift(...normalWeek.slice(-sIndex))
		normalWeek.length = 7
		return normalWeek
	})
	const headerStyle = computed(() => {
		return stringifyStyle({
			'--l-daily-punch-month-title-height': addUnit(props.monthTitleHeight),
			'--l-daily-punch-month-title-font-size': addUnit(props.monthTitleFontSize),
			'--l-daily-punch-month-title-color': props.textColor
		})
	})
	const weekStyle = computed(() => {
		return stringifyStyle({
			'--l-daily-punch-week-height': addUnit(props.weekHeight),
			'--l-daily-punch-week-font-size': addUnit(props.weekFontSize),
			'--l-daily-punch-week-color': props.weekColor
		})
	})

	const daysStyle = computed(() => {
		return stringifyStyle({
			'--l-daily-punch-day-height': addUnit(props.dayHeight),
			'--l-daily-punch-day-font-size': addUnit(props.dayFontSize),
			'--l-daily-punch-disabled-color': props.disabledColor,
			'--l-daily-punch-text-color': props.textColor,
			'--l-daily-punch-selected-bg-color': props.selectedDayBgColor,
			'--l-daily-punch-unsigned-color': props.unsignedColor,
			'--l-daily-punch-color': props.color,
		})
	})
	
	const date = new Date();
	const year = date.getFullYear();
	const month = (date.getMonth() + 1).toString().padStart(2, '0'); 
	
	const setOpt = () => {
		const opt : LimeDailyPunchOptions = {
			canSupplement: props.canSupplement,
			isFullCalendar: props.isFullCalendar,
			yearMonth: props.yearMonth || `${year}-${month}`,
			signedDates: props.signedDates,
			dayHeight: unitConvert(props.dayHeight),
			week: props.week as string[],
			weekStartsOn: props.weekStartsOn,
			weekColor: props.weekColor,
			weekFontSize: props.weekFontSize,
			weekHeight: props.weekHeight,
			selectedDayBgColor: props.selectedDayBgColor,
			dayFontSize: props.dayFontSize,
			textColor: props.textColor,
			disabledColor: props.disabledColor,
			monthTitleHeight: props.monthTitleHeight,
			monthTitleFontSize: props.monthTitleFontSize,
			color: props.color,
			unsignedColor: props.unsignedColor
		}
		calender.setOptions(opt)
	}
	const update = () => {
		currentMonth.value = calender.generateMonthDateCache()
		currentDays.value = [...currentMonth.value.days]
	}
	const select = (day) => {
		if (day.type != 'current') return
		calender.selectDate = day
		selectDate.value = day
		instance?.emit('select', day)
		update()
	}
	const last = () => {
		calender.last()
		update()
		instance?.emit('panelChange', { year: calender.year, month: calender.month })
	}
	const next = () => {
		calender.next()
		update()
		instance?.emit('panelChange', { year: calender.year, month: calender.month })
	}
	watchEffect(() => {
		setOpt()
		update()
		instance?.emit('streak', calender.checkinDays)
	})

	onMounted(() => {
		setOpt()
		update()
	})


	return {
		currentMonth,
		currentDays,
		calcWeek,
		select,
		last,
		next,
		selectDate,
		weekStyle,
		headerStyle,
		daysStyle
	}
}