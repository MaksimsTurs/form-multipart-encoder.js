import { isArray, isRecord, isInstanceOf, isUndefined, isNull } from "@maksims/is.js";

/***
 *  @template T
 *  @param {T} object 
 *  @returns {FormData}
 */
export function formMultipartDecode(object) {
  if(isUndefined(window)) {
    throw new TypeError("You possibly trying to decode function in non browser enviroment!");
  }

  const formData = new FormData();

  for(let key in object) {
    const value = object[key];
    appendValue(formData, key, value);
  }

  return formData;
};
/**
 *  @param {FormData} formData
 *  @param {string} path
 *  @param {Record<any, any>} object
 *  @returns {void}
 */
function appendValueRecursively(formData, path, object) {
  for(let name in object) {
    const value = object[name];
    appendValue(formData, `${path}.${name}`, value);
  } 
};
/**
 *  @param {FormData} formData
 *  @param {string} path
 *  @param {FileList} fileList
 *  @returns {void}
 */
function appendFileList(formData, path, fileList) {
  for(let index = 0; index < fileList.length; index++) {
    const file = fileList.item(index);
    formData.append(path, file, file.name);
  }
};
/***
 *  @param {FormData} formData
 *  @param {string} path
 *  @param {any} value
 *  @returns {void}
 */
function appendValue(formData, path, value) {
  if(isArray(value)) {
    formData.append(path, JSON.stringify(value));
  } else if(isRecord(value)) {
    appendValueRecursively(formData, path, value);
  } else if(isInstanceOf(value, FileList)) {
    appendFileList(formData, path, value);
  } else {
    formData.append(path, value?.toString());
  }
};
/**
 *  @template T
 *  @param {Record<string, string>} object
 *  @returns {T}
 */
export function formMultipartEncode(object) {
  const res = {};

  for(let key in object) {
    const keys = key.split(".");
    const value = object[key];

    if(keys.length === 1) {
      res[key] = parseValue(value);
    } else {
      createShapeAndAddValue(keys, res, value);
    }
  }

  return res;
};
/**
 *  @param {string[]} keys
 *  @param {Record<any, any>} jsObj
 *  @param {any} value
 *  @returns {void}
 */
function createShapeAndAddValue(keys, current, value) {
  for(let index = 0; index < keys.length - 1; index++) {
    const key = keys[index];

    if(!Object.hasOwn(current, key)) {
      current[key] = {};
    }

    current = current[key];
  }

  current[keys[keys.length - 1]] = parseValue(value);
};
/**
 *  @param {string} value
 *  @returns {void}
 */
function parseValue(value) {
  if(!isUndefined(value) && !isNull(value)) {
    if(isStrArray(value)) {
      return JSON.parse(value);
    } else if(isStrFloat(value)) {
      return parseFloat(value);
    } else if(isStrInteger(value)) {
      return parseInt(value); 
    }
  }

  return value;
};
/**
 *  @param {string} value
 *  @returns {boolean}
 */
function isStrFloat(value) {
  return /^[-]?[0-9]*?[.][0-9]+$/.test(value);
};
/**
 *  @param {string} value
 *  @returns {boolean}
 */
function isStrInteger(value) {
  return /^[-]?[0-9]+$/.test(value);
};
/**
 *  @param {string} value
 *  @returns {boolean}
 */
/*
  Alternative, it may be slower but more secure
  try {
    const parsed = JSON.parse(value);
    return isArray(parsed);
  } catch {
    return false;
  }
  */
function isStrArray(value) {
  return value[0] === "[" && value[value.length - 1] === "]";
};
