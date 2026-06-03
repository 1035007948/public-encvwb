import { cloneDeep, isEqual, orderBy, groupBy, keyBy, uniq, uniqBy, difference, intersection, union, merge, pick, omit, throttle, debounce } from 'lodash-es'

export {
  cloneDeep,
  isEqual,
  orderBy,
  groupBy,
  keyBy,
  uniq,
  uniqBy,
  difference,
  intersection,
  union,
  merge,
  pick,
  omit,
  throttle,
  debounce,
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function formatNumber(num: number, decimals = 2): string {
  return num.toFixed(decimals)
}

export function formatPercent(value: number, decimals = 1): string {
  return (value * 100).toFixed(decimals) + '%'
}

export function truncate(str: string, length: number, suffix = '...'): string {
  if (str.length <= length) return str
  return str.substring(0, length - suffix.length) + suffix
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
}

export function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

export function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((o, key) => (o as Record<string, unknown>)?.[key], obj)
}

export function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const keys = path.split('.')
  const result = cloneDeep(obj)
  let current = result
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    if (!(key in current)) {
      current[key] = {}
    }
    current = current[key] as Record<string, unknown>
  }
  current[keys[keys.length - 1]] = value
  return result
}

export function arrayToTree<T extends { id: string; parentId?: string }>(
  items: T[],
  parentId?: string
): (T & { children?: T[] })[] {
  const result: (T & { children?: T[] })[] = []
  for (const item of items) {
    if (item.parentId === parentId) {
      const children = arrayToTree(items, item.id)
      result.push({ ...item, children: children.length > 0 ? children : undefined })
    }
  }
  return result
}

export function flattenTree<T extends { children?: T[] }>(
  items: T[],
  depth = 0
): (T & { depth: number })[] {
  const result: (T & { depth: number })[] = []
  for (const item of items) {
    result.push({ ...item, depth })
    if (item.children && item.children.length > 0) {
      result.push(...flattenTree(item.children, depth + 1))
    }
  }
  return result
}

export function generateColorFromString(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const color = Math.abs(hash).toString(16).substring(0, 6)
  return '#' + '000000'.substring(0, 6 - color.length) + color
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}
