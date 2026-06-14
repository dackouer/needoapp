// @ts-nocheck
// #ifndef UNI-APP-X
import { ref, onMounted, onUnmounted, watchEffect, getCurrentInstance, computed } from '@/uni_modules/dack-ui/libs/utils/vue'
// #endif
import { tween, round } from './utils/index.uts'
import type { TweenProps, TweenControl } from './utils/index.uts'
import type { FormattedTypes, CountToProps } from '../types/index.uts'

// useCountTo 返回值类型
export type UseCountToReturn = {
	formattedValue : ComputedRef<FormattedTypes>, // 格式化后的数值（计算属性）
	play : () => void, // 播放动画
	stop : () => void  // 停止动画
}

// CountTo 组件的组合式函数
export function useCountTo(props : CountToProps) : UseCountToReturn {
	let animating = false // 是否正在动画中
	let tweenControl : TweenControl | null = null // 动画控制对象
	const instance = getCurrentInstance() // 获取当前组件实例

	const displayedValueRef = ref(props.from) // 当前显示的数值

	// 更新数值回调
	const onUpdate = (currentValue : number) : void => {
		displayedValueRef.value = currentValue
	}

	// 动画完成回调
	const onFinish = () : void => {
		displayedValueRef.value = props.to
		animating = false
		tweenControl = null
		instance?.emit('finish') // 触发完成事件
	}

	// 执行动画
	const animate = (from : number, to : number) => {
		animating = true
		displayedValueRef.value = props.from
		if (from != to) {
			tweenControl = tween({
				from,
				to,
				fps: props.fps,
				duration: props.duration,
				onUpdate,
				onFinish,
				timingFunction: props.timingFunction
			} as TweenProps)
		}
	}

	// 格式化数值（计算属性）
	const formattedValue = computed(() : FormattedTypes => {
		const formatted : string = round(displayedValueRef.value, props.precision).toFixed(props.precision)
		const splitValue = formatted.split('.')

		// 处理整数部分（添加千位分隔符）
		const integer = props.showSeparator
			? props.separator == 'group4'
				? splitValue[0].replace(/(?!^)(?=(\d{4})+$)/g, ',')
				: splitValue[0].replace(/(?!^)(?=(\d{3})+$)/g, ',')
			: splitValue[0]

		const decimal = splitValue.length > 1 ? splitValue[1] : ''

		return {
			integer,
			decimal,
			decimalSeparator: '.'
		} as FormattedTypes
	})

	// 播放动画
	const play = () => {
		if (animating) return
		animate(props.from, props.to)
	}

	// 停止动画
	const stop = () => {
		if (tweenControl != null) {
			tweenControl!.stop()
			tweenControl = null
			animating = false
		}
	}

	// 组件挂载时监听 active 属性变化
	onMounted(() => {
		watchEffect(() => {
			if (!props.active) return
			animate(props.from, props.to)
		})
	})

	// 组件卸载时停止动画
	onUnmounted(() => {
		stop()
	})

	return {
		formattedValue,
		play,
		stop
	} as UseCountToReturn
}