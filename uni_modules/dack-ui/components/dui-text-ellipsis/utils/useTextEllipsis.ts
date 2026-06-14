// @ts-nocheck
// #ifndef UNI-APP-X
import { ref, nextTick, onMounted, watch, getCurrentInstance } from '@/uni_modules/dack-ui/libs/utils/vue';
import type { Ref } from '@/uni_modules/dack-ui/libs/utils/vue';
// #endif
import type { TextEllipsisProps } from '../types/index.uts';


/**
 * 文本省略Hook的返回类型接口
 */
export type UseTextEllipsisReturn = {
	/**
	 * 处理后的文本内容
	 */
	text : Ref<string>;
	/**
	 * 是否已展开
	 */
	expanded : Ref<boolean>;
	/**
	 * 是否有展开/收起按钮
	 */
	hasAction : Ref<boolean>;
	/**
	 * 是否显示容器
	 */
	containerShow : Ref<boolean>;
	/**
	 * 容器内容
	 */
	container : Ref<string>;
	/**
	 * 点击展开/收起按钮的事件处理函数
	 */
	onClickAction : (event : UniPointerEvent) => void;
}

/**
 * 文本省略Hook
 * @param props 组件属性
 * @param updateContainer 更新容器的回调函数，用于获取文本高度
 * @param onUpdateDisplay 文本显示/隐藏状态更新回调函数
 * @returns Hook的返回值
 */
export function useTextEllipsis(props : TextEllipsisProps, updateContainer : () => Promise<number>, onUpdateDisplay?: (display: boolean) => void) : UseTextEllipsisReturn {
	// 处理后的文本
	const text = ref('');

	// 是否已展开
	const expanded = ref(false);

	// 是否有展开/收起按钮
	const hasAction = ref(false);

	// 容器内容
	const container = ref(props.content);

	// 是否显示容器
	const containerShow = ref(false);
	const context = getCurrentInstance()?.proxy
	/**
	 * 计算省略文本
	 * @param maxHeight 最大高度
	 * @returns 省略后的文本
	 */
	const calcEllipsisText = async (maxHeight : number) : Promise<string> => {
		const dots = props.dots;
		const content = props.content ?? '';
		const expandText = props.expandText ?? '';
		const position = props.position;
		const end = content.length;
		const middle = (0 + end) >> 1;

		// 中间省略处理
		if (position == 'middle') {
			let leftRange : number[] = [0, middle];
			let rightRange : number[] = [middle, end];

			// 二分法寻找最佳省略位置
			while (leftRange[1] - leftRange[0] > 1 || rightRange[1] - rightRange[0] > 1) {
				const leftMidIndex = Math.floor((leftRange[0] + leftRange[1]) / 2);
				const rightMidIndex = Math.ceil((rightRange[0] + rightRange[1]) / 2);
				
				container.value = content.slice(0, leftMidIndex) +
					dots +
					content.slice(rightMidIndex, end) +
					expandText;
					
				const height = await updateContainer();

				if (height >= maxHeight) {
					// 如果高度超出，缩小左右范围
					leftRange = [leftRange[0], leftMidIndex];
					rightRange = [rightMidIndex, rightRange[1]];
				} else {
					// 如果高度未超出，扩大左右范围
					leftRange = [leftMidIndex, leftRange[1]];
					rightRange = [rightRange[0], rightMidIndex];
				}
			}

			containerShow.value = false;
			return (
				content.slice(0, leftRange[0]) +
				dots +
				content.slice(rightRange[1], end)
			);
		} else {
			// 开始或结束省略处理
			const isPositionStart = position == 'start';
			let left : number = 0;
			let right : number = end;
			let res : number = -1;

			// 二分法寻找最佳省略位置
			while (left <= right) {
				const mid : number = Math.floor((left + right) / 2);
				container.value = isPositionStart
						? dots + content.slice(mid, end) + expandText
						: content.slice(0, mid) + dots + expandText
						
				const height = await updateContainer();

				if (height <= maxHeight) {
					if (isPositionStart) {
						right = mid - 1;
					} else {
						left = mid + 1;
					}
					res = mid;
				} else {
					if (isPositionStart) {
						left = mid + 1;
					} else {
						right = mid - 1;
					}
				}
			}

			containerShow.value = false;
			return isPositionStart ? dots + content.slice(res) : content.slice(0, res) + dots;
		}
	};

	/**
	 * 计算文本是否需要省略
	 */
	const calcEllipsised = async () => {
		if (props.content.length == 0 ) return;
		// 计算开始时隐藏文本
		onUpdateDisplay?.(false);
		containerShow.value = true;

		// 先获取一行的高度
		container.value = props.content.slice(0, 5)
		const height = await updateContainer();
		// 计算最大高度（行数+0.5是为了留有余地）
		const maxHeight = (props.rows + 0.5) * height;
		// 再获取总高度
		container.value = props.content
		const offsetHeight = await updateContainer();
		// 如果总高度超过最大高度，需要省略
		if (maxHeight < offsetHeight) {
			hasAction.value = true;
			text.value = await calcEllipsisText(maxHeight);
		} else {
			hasAction.value = false;
			text.value = props.content;
		}
		// 计算完成后显示文本
		onUpdateDisplay?.(true);
		containerShow.value = false
	};

	/**
	 * 点击展开/收起按钮的事件处理函数
	 * @param event 点击事件
	 */
	const onClickAction = (event : UniPointerEvent) => {
		if (!hasAction.value) return;
		expanded.value = !expanded.value;
		context?.$emit('clickAction', event);
	};

	/**
	 * 组件挂载后执行
	 */
	onMounted(() => {
		nextTick(() => {
			calcEllipsised();
		});
	});

	/**
	 * 监听属性变化，重新计算
	 */
	watch(
		[() => [props.content, props.rows, props.position]],
		() => {
			calcEllipsised();
		}
	);

	// 返回Hook结果并使用类型断言
	return {
		text,
		expanded,
		hasAction,
		containerShow,
		container,
		onClickAction
	} as UseTextEllipsisReturn;
}