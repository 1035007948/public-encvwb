import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import isBetween from 'dayjs/plugin/isBetween'
import weekday from 'dayjs/plugin/weekday'

dayjs.extend(customParseFormat)
dayjs.extend(isBetween)
dayjs.extend(weekday)

export const DATE_FORMAT = 'YYYY-MM-DD'
export const TIME_FORMAT = 'HH:mm:ss'
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'

export function formatDate(date: string | Date, format = DATE_FORMAT): string {
  return dayjs(date).format(format)
}

export function formatDateTime(date: string | Date): string {
  return dayjs(date).format(DATETIME_FORMAT)
}

export function parseDate(dateStr: string, format = DATE_FORMAT): dayjs.Dayjs {
  return dayjs(dateStr, format)
}

export function getNow(): dayjs.Dayjs {
  return dayjs()
}

export function getNowStr(): string {
  return dayjs().format(DATETIME_FORMAT)
}

export function getTodayStr(): string {
  return dayjs().format(DATE_FORMAT)
}

export function isTimePeriodCompliant(
  measurementTime: string,
  expectedPeriod: 'daytime' | 'nighttime'
): boolean {
  const time = dayjs(measurementTime)
  const hour = time.hour()
  const minute = time.minute()
  const totalMinutes = hour * 60 + minute

  if (expectedPeriod === 'daytime') {
    const daytimeStart = 6 * 60
    const daytimeEnd = 22 * 60
    return totalMinutes >= daytimeStart && totalMinutes < daytimeEnd
  } else {
    const nighttimeStart = 22 * 60
    const nighttimeEnd = 6 * 60
    return totalMinutes >= nighttimeStart || totalMinutes < nighttimeEnd
  }
}

export function getTimePeriodType(time: string): 'daytime' | 'nighttime' {
  const parsed = dayjs(time)
  const hour = parsed.hour()
  return hour >= 6 && hour < 22 ? 'daytime' : 'nighttime'
}

export function calculateDaysOverdue(deadline: string): number {
  const now = dayjs()
  const deadlineDate = dayjs(deadline)
  return now.diff(deadlineDate, 'day')
}

export function isOverdue(deadline: string): boolean {
  return calculateDaysOverdue(deadline) > 0
}

export function getTimeRangeDescription(
  startTime: string,
  endTime: string
): string {
  const start = dayjs(startTime)
  const end = dayjs(endTime)
  const duration = end.diff(start, 'minute')
  const hours = Math.floor(duration / 60)
  const minutes = duration % 60
  if (hours > 0 && minutes > 0) {
    return `${hours}小时${minutes}分钟`
  } else if (hours > 0) {
    return `${hours}小时`
  } else {
    return `${minutes}分钟`
  }
}

export function getDaysBetween(start: string, end: string): number {
  return dayjs(end).diff(dayjs(start), 'day')
}

export function addDays(date: string, days: number): string {
  return dayjs(date).add(days, 'day').format(DATE_FORMAT)
}

export function isDateInRange(
  date: string,
  start: string,
  end: string
): boolean {
  return dayjs(date).isBetween(start, end, null, '[]')
}
