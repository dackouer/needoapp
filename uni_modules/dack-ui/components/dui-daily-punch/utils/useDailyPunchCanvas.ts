// @ts-nocheck
import { Calendar } from './calender'
import { unitConvert } from '@/uni_modules/dack-ui/libs/utils/unitConvert';
import type { LimeDailyPunchDay, LimeDailyPunchOptions, LimeDailyPunchYearMonth } from '../types/index.uts';
import type { DailyPunchProps } from '../types/index.uts'
import { stringifyStyle } from '@/uni_modules/dack-ui/libs/utils/stringifyStyle';
import { useToken } from './useToken'
type UseDailyPunchCanvasReturn = {
	dailyRef: Ref<UniElement|null>,
	onClick: (e : UniPointerEvent) => void
	rootStyles: ComputedRef<string>
}
export function useDailyPunchCanvas(props: DailyPunchProps):UseDailyPunchCanvasReturn {
	const instance = getCurrentInstance()
	const token = useToken(props)
	
	let calender : Calendar | null = null

	const rootStyles = computed(() : string => {
		return stringifyStyle({
			height: `${6 * unitConvert(props.dayHeight) + props.weekHeight + props.monthTitleHeight}px`
		})
	})

	const onClick = (e : UniPointerEvent) => {
		calender?.touch(e)
	}

	const date = new Date();
	const year = date.getFullYear();
	const month = (date.getMonth() + 1).toString().padStart(2, '0'); 
	
	const setOpt = () => {
		const opt : LimeDailyPunchOptions = {
			canSupplement: props.canSupplement,
			isFullCalendar: props.isFullCalendar,
			yearMonth: props.yearMonth ?? `${year}-${month}`,
			signedDates: [...props.signedDates],
			dayHeight: unitConvert(props.dayHeight),
			week: props.week as string[],
			weekStartsOn: props.weekStartsOn,
			weekColor:  token.value.dailyPunchWeekColor,
			weekFontSize: props.weekFontSize,
			weekHeight: props.weekHeight,
			selectedDayBgColor: token.value.dailyPunchSelectedBgColor,
			dayFontSize: props.dayFontSize,
			textColor: token.value.dailyPunchTextColor ,//`${props.textColor ?? textColor}`,
			disabledColor: token.value.dailyPunchDisabledColor,//`${props.disabledColor ?? disabledColor}`,
			monthTitleHeight: props.monthTitleHeight,
			monthTitleFontSize: props.monthTitleFontSize,
			color: token.value.dailyPunchColor,//`${props.color}`,
			unsignedColor: token.value.dailyPunchUnsignedColor,//`${props.unsignedColor}`,
			disableFutureDays: props.disableFutureDays,
			select: (e : LimeDailyPunchDay) => {
				instance?.emit('select', e)
			},
			panelChange: (e : LimeDailyPunchYearMonth) => {
				instance?.emit('panelChange', e)
			}
		}
		if (calender == null) return
		calender!.setOptions(opt)
	}
	let checkinDays = 0;
	watchEffect(() => {
		// if(themeVars.value != {}){}
		setOpt()
		if (calender == null) return
		calender!.render()
		if (calender!.checkinDays != checkinDays) {
			checkinDays = calender!.checkinDays
			instance?.emit('streak', checkinDays)
		}
	})

	// #ifndef APP-IOS || APP-HARMONY
	const dailyRef = ref<UniElement | null>(null)
	let canvas : UniCanvasElement | null = null;
	// 异步调用方式, 跨平台写法
	uni.createCanvasContextAsync({
		id: 'l-daily-punch',
		component: instance!.proxy!,
		success: (context : CanvasContext) => {
			const canvasContext = context.getContext('2d')!;
			canvas = canvasContext.canvas;
			calender = new Calendar()
			setOpt()
			calender!.setCanvas(canvas!)
			calender!.render()
			instance?.emit('streak', calender!.checkinDays)
		},
		fail(err) {
			console.log(`【lime-daily-punch】createCanvasContextAsync`, err)
		}
	})
	// #endif
	// #ifdef APP-IOS || APP-HARMONY
	// IOS hbx4.52 / HOS HBX4.63
	const dailyRef = ref<UniElement | null>(null)
	let canvas : UniCanvasElement | null = null;
	onMounted(() => {
		nextTick(() => {
			// 在鸿蒙获取时机不能确定
			setTimeout(() => {
				dailyRef.value?.getBoundingClientRectAsync()?.then(res => {
					canvas = dailyRef.value
					calender = new Calendar()
					setOpt()
					calender!.setCanvas(dailyRef.value)
					calender!.render()
					instance?.emit('streak', calender!.checkinDays)
				})
			}, 100);
		})
	})
	// #endif

	// #ifdef APP
	const resizeObserver = new UniResizeObserver((entries : Array<UniResizeObserverEntry>) => {
		setOpt()
		calender!.setCanvas(canvas!)
		calender!.render()
	})

	const stopWatch = watch(() : UniElement | null => dailyRef.value, (el : UniElement | null) => {
		if (el == null) return
		resizeObserver.observe(el)
	})

	onUnmounted(() => {
		stopWatch()
		resizeObserver.disconnect()
	})
	// #endif
	
	
	return {
		dailyRef,
		rootStyles,
		onClick
	}
}