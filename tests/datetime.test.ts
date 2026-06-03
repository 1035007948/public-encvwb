import { describe, it, expect } from 'vitest'
import { formatDate, formatDateTime, isTimePeriodCompliant, getTimePeriodType, calculateDaysOverdue } from '../src/utils/datetime'

describe('DateTime Utils', () => {
  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15T10:30:00')
      expect(formatDate(date)).toBe('2024-01-15')
    })
  })

  describe('formatDateTime', () => {
    it('should format datetime correctly', () => {
      const date = new Date('2024-01-15T10:30:00')
      expect(formatDateTime(date)).toBe('2024-01-15 10:30:00')
    })
  })

  describe('isTimePeriodCompliant', () => {
    it('should return true for daytime period', () => {
      const time = '2024-01-15 10:00:00'
      expect(isTimePeriodCompliant(time, 'daytime')).toBe(true)
    })

    it('should return false for wrong period', () => {
      const time = '2024-01-15 23:00:00'
      expect(isTimePeriodCompliant(time, 'daytime')).toBe(false)
    })

    it('should handle nighttime period', () => {
      const time = '2024-01-15 23:00:00'
      expect(isTimePeriodCompliant(time, 'nighttime')).toBe(true)
    })
  })

  describe('getTimePeriodType', () => {
    it('should return daytime for daytime hours', () => {
      expect(getTimePeriodType('2024-01-15 10:00:00')).toBe('daytime')
      expect(getTimePeriodType('2024-01-15 15:00:00')).toBe('daytime')
    })

    it('should return nighttime for nighttime hours', () => {
      expect(getTimePeriodType('2024-01-15 23:00:00')).toBe('nighttime')
      expect(getTimePeriodType('2024-01-15 03:00:00')).toBe('nighttime')
    })
  })

  describe('calculateDaysOverdue', () => {
    it('should calculate positive overdue days', () => {
      const deadline = new Date()
      deadline.setDate(deadline.getDate() - 3)
      expect(calculateDaysOverdue(deadline.toISOString())).toBe(3)
    })

    it('should return negative for future deadline', () => {
      const deadline = new Date()
      deadline.setDate(deadline.getDate() + 3)
      expect(calculateDaysOverdue(deadline.toISOString())).toBe(-3)
    })
  })
})
