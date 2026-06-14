// @ts-nocheck
import type { CustomValidator,  ValueType } from '../../dui-form/types/index.uts';

import { isNumber } from '@/uni_modules/dack-ui/libs/utils/isNumber';
// import { isNumeric } from '@/uni_modules/dack-ui/libs/utils/isNumeric';
import { isBoolean } from '@/uni_modules/dack-ui/libs/utils/isBoolean';
import { isObject } from '@/uni_modules/dack-ui/libs/utils/isObject';
import { isEmpty } from '@/uni_modules/dack-ui/libs/utils/isEmpty';
import { isEmail } from '@/uni_modules/dack-ui/libs/utils/isEmail';
import { isDate, type IsDateOptions } from '@/uni_modules/dack-ui/libs/utils/isDate';
import { isURL, type IsURLOptions } from '@/uni_modules/dack-ui/libs/utils/isURL';
/**
 * 计算字符串字符的长度并可以截取字符串。
 * @param str 传入字符串
 * @param maxCharacter 规定最大字符串长度
 * @returns 当没有传入maxCharacter时返回字符串字符长度，当传入maxCharacter时返回截取之后的字符串和长度。
 */
function getCharacterLength(str : string, maxCharacter : number | null = null):number {
	const hasMaxCharacter = maxCharacter != null;
	if (str == '' || str.length == 0) {
		// if (hasMaxCharacter) {
		// 	return {
		// 		length: 0,
		// 		characters: str,
		// 	};
		// }
		return 0;
	}
	let len = 0;
	for (let i = 0; i < str.length; i++) {
		let currentStringLength:number;
		let charCode = str.charCodeAt(i) ?? 0
		if (charCode > 127 || charCode == 94) {
			currentStringLength = 2;
		} else {
			currentStringLength = 1;
		}
		if (hasMaxCharacter && len + currentStringLength > maxCharacter!) {
			// return {
			// 	length: len,
			// 	characters: str.slice(0, i),
			// };
			return len
		}
		len += currentStringLength;
	}
	if (hasMaxCharacter) {
		// return {
		// 	length: len,
		// 	characters: str,
		// };
		return len
	}
	return len;
}

// `{} / [] / '' / undefined / null` 等内容被认为是空； 0 和 false 被认为是正常数据，部分数据的值就是 0 或者 false
export function isValueEmpty(val : ValueType|null) : boolean {
	if(val instanceof Date) {
		return false;
	}
	// #ifndef APP-ANDROID
	if(val == undefined) return true
	// #endif
	if(val == '') return true
	if(val == null) return true
	if(val == 0) return false
	if(val == false) return false
	return isEmpty(val);
}

export const date = (val : ValueType, options: IsDateOptions | null) => isDate(val, options)
export const url = (val : ValueType,  options: IsURLOptions | null) => isURL(`${val}`, options)
export const email = (val : ValueType) : boolean  => isEmail(`${val}`)
export const required = (val : ValueType) : boolean => !isValueEmpty(val);
export const whitespace = (val : ValueType) : boolean => !(/^\s+$/.test(`${val}`) || val == '');
export const checkBoolean = (val : ValueType) : boolean => isBoolean(val);
export const max = (val : ValueType, num : number) : boolean => isNumber(val) ? (val as number) <= num : (getCharacterLength(`${val}`)) <= num;
export const min = (val : ValueType, num : number) : boolean => isNumber(val) ? (val as number) >= num : (getCharacterLength(`${val}`)) >= num;
export const len = (val : ValueType, num : number) : boolean => getCharacterLength(`${val}`) == num;
export const checkNumber = (val : ValueType) : boolean => isNumber(val);
export const checkEnum = (val : ValueType, strs : Array<string>) : boolean => strs.includes(`${val}`);
export const idcard = (val : ValueType) : boolean => /^(\d{18,18}|\d{15,15}|\d{17,17}x)$/i.test(`${val}`);
export const telnumber = (val : ValueType) : boolean => /^1[3-9]\d{9}$/.test(`${val}`);
export const pattern = (val : ValueType, regexp : RegExp | null) : boolean => regexp != null && regexp.test(`${val}`);
 // 自定义校验规则，可能是异步校验
export const validator = (val : ValueType, validate : CustomValidator) => validate(val);

