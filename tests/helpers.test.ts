import { describe, it, expect } from 'vitest'
import { formatFileSize, formatNumber, formatPercent, truncate, getInitials } from '../src/utils/helpers'

describe('Helpers', () => {
  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(500)).toBe('500 B')
    })

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB')
    })

    it('should format megabytes', () => {
      expect(formatFileSize(1048576)).toBe('1 MB')
    })
  })

  describe('formatNumber', () => {
    it('should format number with default decimals', () => {
      expect(formatNumber(3.14159)).toBe('3.14')
    })

    it('should format number with custom decimals', () => {
      expect(formatNumber(3.14159, 4)).toBe('3.1416')
    })
  })

  describe('formatPercent', () => {
    it('should format percentage', () => {
      expect(formatPercent(0.756)).toBe('75.6%')
    })
  })

  describe('truncate', () => {
    it('should truncate long string', () => {
      expect(truncate('Hello World', 8)).toBe('Hello...')
    })

    it('should not truncate short string', () => {
      expect(truncate('Hello', 10)).toBe('Hello')
    })
  })

  describe('getInitials', () => {
    it('should get initials from name', () => {
      expect(getInitials('张三')).toBe('张三')
    })

    it('should get initials from full name', () => {
      expect(getInitials('Zhang San')).toBe('ZS')
    })
  })
})
