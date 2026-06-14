<template>
  <view class="layne-color-picker-mask" v-if="visible" @click="handleMaskClick">
    <view class="layne-color-picker-container" :style="{ backgroundColor: bgColor}" @click.stop>
      <!-- 头部 -->
      <view class="layne-color-picker-header">
        <text class="layne-color-picker-title" :style="{ color: titleColor}">选择颜色</text>
        <text class="layne-color-picker-close" :style="{ color: closeColor}" @click="close">✕</text>
      </view>

      <!-- 预览 -->
      <view class="layne-color-picker-preview" :style="{ backgroundColor: currentHex, opacity: alpha }"></view>

      <!-- 色盘 (Saturation & Brightness) -->
      <view class="layne-color-picker-saturation" 
            ref="saturationRef"
            :style="{ backgroundColor: hueBackgroundColor }"
            @touchstart="onSaturationStart" 
            @touchmove="onSaturationMove">
        <view class="layne-color-picker-saturation-white"></view>
        <view class="layne-color-picker-saturation-black"></view>
        <view class="layne-color-picker-cursor" :style="{ top: cursorTop + 'px', left: cursorLeft + 'px' }"></view>
      </view>

      <!-- 色相滑块 (Hue) -->
      <view class="layne-color-picker-hue" 
            ref="hueRef"
            @touchstart="onHueStart" 
            @touchmove="onHueMove">
        <view class="layne-color-picker-hue-slider" :style="{ left: hueSliderLeft + '%' }"></view>
      </view>

      <!-- 透明度滑块 (Alpha) - 修复重点 -->
      <view class="layne-color-picker-alpha" 
            ref="alphaRef"
            @touchstart="onAlphaStart" 
            @touchmove="onAlphaMove">
        <!-- 动态绑定背景渐变 -->
        <view class="layne-color-picker-alpha-bg" :style="{ background: alphaBackground }"></view>
        <view class="layne-color-picker-alpha-slider" :style="{ left: alphaSliderLeft + '%' }"></view>
      </view>

      <!-- 预设颜色 -->
      <view class="layne-color-picker-presets">
        <view 
          v-for="(color, index) in presetColors" 
          :key="index"
          class="layne-color-picker-preset-item"
          :style="{ backgroundColor: color }"
          @click="selectPreset(color)">
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="layne-color-picker-footer">
        <button class="layne-color-picker-btn layne-color-picker-btn-cancel" :style="btnCancleStyleString || ''" @click="close">取消</button>
        <button class="layne-color-picker-btn layne-color-picker-btn-confirm" :style="btnConfirmStyleString || ''" @click="confirm">确定</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="uts">
	import { ColorPickerProps } from './types/index.uts';
	import { hexToRgb, rgbToHex, rgbToHsb, hsbToRgb, parseStyleToString } from './utils/index.uts'
	
	const name = 'dui-color-picker'
	const colors = [
        '#FF3B30', // 鲜艳红
        '#FF9500', // 活力橙
        '#FFCC00', // 明亮黄
        '#4CD964', // 清新绿
        '#5AC8FA', // 天空蓝
        '#007AFF', // 科技蓝
        '#5856D6', // 靛青色
        '#FF2D55', // 玫红
        '#A2845E', // 金棕色
        '#8E8E93', // 中灰色
        '#E6E6E6', // 浅银灰
        '#333333', // 深灰色
        '#FFFFFF', // 纯白
        '#000000', // 纯黑
        '#FF6B6B', // 珊瑚红
        '#4ECDC4', // 蒂芙尼蓝
        '#45B7D1', // 海洋蓝
        '#96CEB4'  // 鼠尾草绿
    ]
	
	const props = withDefaults(defineProps<ColorPickerProps>(),{
		presetColors: () => colors,
		bgColor: '#FFFFFF',
		titleColor: '#333333',
		closeColor: '#999999',
		btnCancleStyle: {background: '#F5F5F5',color: '#666'},
		btnConfirmStyle: {background: '#007AFF',color: '#FFFFFF'},
		color: '#000',
		show: false
	})
	
	const visible = ref(false)
	const currentHex = ref('#000000')
	const hsb = ref({ h: 0, s: 100, b: 100 })
	const alpha = ref(1)
	
	const hueBackgroundColor = ref('rgb(0, 0, 0)')
	const alphaBackground = ref('') // 初始化背景变量
	
	const cursorTop = ref(0)
	const cursorLeft = ref(0)
	const hueSliderLeft = ref(0)
	const alphaSliderLeft = ref(100)
	
	const saturationWidth = ref(300) 
	const saturationHeight = ref(180)
	
	const emits = defineEmits(['confirmPicker','closePicker'])
	
	const btnCancleStyleString = () => {
		return parseStyleToString(props.btnCancleStyle);
	}
	
	const btnConfirmStyleString = () => {
		return parseStyleToString(props.btnConfirmStyle);
	}
	
	watch(() => props.show,(val:boolean) => {
		visible.value = val
		if (val) {
		  updateColor(props.color);
		}
	})
	
	watch(() => props.color,(val:string) => {
		if (!visible.value) updateColor(val);
	})
	
	
	const updateColor = (hex:string) => {
		if (!hex) return;
		
		// 1. 获取 RGB 和 Alpha (如果 hex 是 8位，a 会被解析出来)
		const rgba = hexToRgb(hex);
		
		// 2. 更新 HSB 颜色数据
		hsb.value = rgbToHsb(rgba.r, rgba.g, rgba.b);
		
		// 3. 更新透明度 (如果传入的是 6位 Hex，rgba.a 默认为 1)
		alpha.value = rgba.a;
		
		// 4. 更新基础 Hex 颜色 (不带透明度，用于色盘显示)
		currentHex.value = rgbToHex(rgba.r, rgba.g, rgba.b);
		
		// 5. 更新 UI 和 滑块位置
		updateUIFromHsb();
		updateAlphaBg();
		alphaSliderLeft.value = alpha.value * 100; // 确保透明度滑块位置正确
	}
	
	const updateUIFromHsb = () => {
      const { h, s, b } = hsb.value
      
      const rgbHue = hsbToRgb(h, 100, 100);
      hueBackgroundColor.value = `rgb(${rgbHue.r}, ${rgbHue.g}, ${rgbHue.b})`;
      
      cursorLeft.value = (s / 100) * saturationWidth.value;
      cursorTop.value = (1 - b / 100) * saturationHeight.value;
      
      hueSliderLeft.value = (h / 360) * 100;
    }
	
	// --- 交互逻辑 ---
	
	const onSaturationStart = (e:any) => { updateSaturation(e.changedTouches[0]); }
	const onSaturationMove = (e:any) => { updateSaturation(e.changedTouches[0]); }
	const updateSaturation = (touch:any) => {
	  const query = uni.createSelectorQuery().in(this);
	  query.select('.layne-color-picker-saturation').boundingClientRect(data => {
	    if (!data) return;
	    saturationWidth.value = data.width;
	    saturationHeight.value = data.height;
	
	    let x = touch.clientX - data.left;
	    let y = touch.clientY - data.top;
	    x = Math.max(0, Math.min(x, data.width));
	    y = Math.max(0, Math.min(y, data.height));
	
	    hsb.value.s = (x / data.width) * 100;
	    hsb.value.b = 100 - ((y / data.height) * 100);
	    applyHsb();
	  }).exec();
	}
	
	const onHueStart = (e:any) => { updateHue(e.changedTouches[0]); }
	const onHueMove = (e:any) => { updateHue(e.changedTouches[0]); }
	const updateHue = (touch:any) => {
	  const query = uni.createSelectorQuery().in(this);
	  query.select('.layne-color-picker-hue').boundingClientRect(data => {
	    if (!data) return;
	    let x = touch.clientX - data.left;
	    x = Math.max(0, Math.min(x, data.width));
	    
	    hsb.value.h = (x / data.width) * 360;
	    applyHsb();
	  }).exec();
	}
	
	const onAlphaStart = (e:any) => { updateAlpha(e.changedTouches[0]); }
	const onAlphaMove = (e:any) => { updateAlpha(e.changedTouches[0]); }
	const updateAlpha = (touch:any) => {
	  const query = uni.createSelectorQuery().in(this);
	  query.select('.layne-color-picker-alpha').boundingClientRect(data => {
	    if (!data) return;
	    let x = touch.clientX - data.left;
	    x = Math.max(0, Math.min(x, data.width));
	    
	    alpha.value = x / data.width;
	    alphaSliderLeft.value = alpha.value * 100;
	    // 拖动透明度时不需要重新计算背景色，只需要移动滑块
	  }).exec();
	}
	
	const applyHsb = () => {
	  const rgb = hsbToRgb(this.hsb.h, this.hsb.s, this.hsb.b);
	  currentHex.value = rgbToHex(rgb.r, rgb.g, rgb.b);
	  updateUIFromHsb();
	  
	  // 关键修复：每次颜色变化(HSB)时，实时更新透明度滑块的背景
	  updateAlphaBg();
	}
	
	const updateAlphaBg = () => {
	  // 根据当前的 HSB 算出 RGB，用于生成渐变
	  const rgb = hsbToRgb(this.hsb.h, this.hsb.s, this.hsb.b);
	  const colorStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
	  // 设置渐变：从透明 到 当前颜色
	  alphaBackground.value = `linear-gradient(to right, transparent, ${colorStr})`;
	}
	
	const selectPreset = (color:string) => {
	  updateColor(color)
	  alpha.value = 1;
	  alphaSliderLeft.value = 100;
	}
	
	const confirm = () => {
	  // this.$emit('input', this.currentHex);
	  // this.$emit('confirm', { hex: this.currentHex, alpha: this.alpha }); 
	  
	  // 将透明度 (0-1) 转换为 0-255 的整数
	  const alphaDecimal = Math.round(this.alpha * 255);
	  
	  // 转换为 2位十六进制字符串 (例如 128 -> "80")
	  // .toString(16) 转十六进制, .padStart(2, '0') 确保是两位数 (例如 15 -> "0f")
	  const alphaHex = alphaDecimal.toString(16).padStart(2, '0');
	  
	  // 拼接成 #RRGGBBAA 格式 (大写)
	  const hexWithAlpha = (currentHex.value + alphaHex).toUpperCase();
	
	  // console.log('带透明度的Hex:', hexWithAlpha); // 例如: #FF000080 (半透明红)
	  emits('confirmPicker', hexWithAlpha); 
	  close();
	}
	
	const close = () => {
	  emits('closePicker', false);
	}
	
	const handleMaskClick = () => {
	  close()
	}
</script>

<style scoped>
/* 样式保持不变，确保透明度滑块可见 */
.layne-color-picker-mask {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5); z-index: 999;
  display: flex; align-items: center; justify-content: center;
}
.layne-color-picker-container {
  width: 90%; max-width: 320px; background: #fff;
  border-radius: 16rpx; padding: 30rpx;
  box-shadow: 0 10rpx 40rpx rgba(0,0,0,0.2); box-sizing: border-box;
}
.layne-color-picker-header { display: flex; flex-direction: row; /* 必须显式指定横向 */ justify-content: space-between; margin-bottom: 20rpx; }
.layne-color-picker-title { font-size: 32rpx; font-weight: bold; color: #333; }
.layne-color-picker-close { font-size: 40rpx; color: #999; }
.layne-color-picker-preview { width: 100%; height: 80rpx; border-radius: 8rpx; margin-bottom: 30rpx; border: 1px solid #eee; }

.layne-color-picker-saturation { position: relative; width: 100%; height: 360rpx; border-radius: 8rpx; overflow: hidden; margin-bottom: 20rpx; touch-action: none; }
.layne-color-picker-saturation-white { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(to right, #fff, transparent); }
.layne-color-picker-saturation-black { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(to bottom, transparent, #000); }
.layne-color-picker-cursor { position: absolute; width: 30rpx; height: 30rpx; border: 4rpx solid #fff; border-radius: 50%; box-shadow: 0 0 4rpx rgba(0,0,0,0.5); transform: translate(-50%, -50%); pointer-events: none; }

.layne-color-picker-hue { position: relative; width: 100%; height: 20rpx; border-radius: 10rpx; background: linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%); margin-bottom: 20rpx; touch-action: none;  border: 2rpx solid #cecece;}
.layne-color-picker-hue-slider { position: absolute; top: -4rpx; width: 28rpx; height: 28rpx; background: #fff; border-radius: 50%; box-shadow: 0 2rpx 6rpx rgba(0,0,0,0.3); transform: translateX(-50%); pointer-events: none; }

.layne-color-picker-alpha { position: relative; width: 100%; height: 20rpx; border-radius: 10rpx; margin-bottom: 30rpx; touch-action: none; border: 2rpx solid #cecece; }
.layne-color-picker-alpha-bg { width: 100%; height: 100%; }
.layne-color-picker-alpha-slider { position: absolute; top: -4rpx; width: 28rpx; height: 28rpx; background: #fff; border-radius: 50%; box-shadow: 0 2rpx 6rpx rgba(0,0,0,0.3); transform: translateX(-50%); pointer-events: none; }

.layne-color-picker-presets { 
  display: flex; flex-wrap: wrap; flex-direction: row; /* 必须显式指定横向 */
  /* #ifndef APP */
  gap: 20rpx; 
  /* #endif */
  /* #ifdef MP */
  gap: 22rpx; 
  /* #endif */
  margin-bottom: 30rpx; 
}
.layne-color-picker-preset-item { 
  width: 40rpx; height: 40rpx; border-radius: 50%; border: 2rpx solid #eee; 
  /* #ifdef APP */
  margin-right: 18rpx;
  margin-bottom: 18rpx;
  /* #endif */
}
.layne-color-picker-preset-item:nth-child(9) {
  /* #ifdef APP */
  margin-right: 0;
  /* #endif */
}
.layne-color-picker-preset-item:nth-child(18) {
  /* #ifdef APP */
  margin-right: 0;
  /* #endif */
}
.layne-color-picker-footer { display: flex; flex-direction: row; /* 必须显式指定横向 */ gap: 20rpx; }
.layne-color-picker-btn { flex: 1; height: 80rpx; line-height: 80rpx; text-align: center; border-radius: 40rpx; font-size: 28rpx; border: none; }
.layne-color-picker-btn-cancel { background: #f5f5f5; color: #666; }
.layne-color-picker-btn-confirm { background: #007AFF; color: #fff; }
</style>