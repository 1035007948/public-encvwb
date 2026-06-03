import { describe, it, expect } from 'vitest'
import { calculatePriority, calculateEvidenceCompleteness, isNoiseLevelCompliant, calculateExceedanceValue } from '../src/utils/rule-calculator'
import type { PriorityCalculationInput } from '../src/types'

describe('Rule Calculator', () => {
  describe('calculatePriority', () => {
    it('should return critical priority for high severity input', () => {
      const input: PriorityCalculationInput = {
        complaintLevel: 'level_4',
        timePeriodCompliance: false,
        readingDeviation: 10,
        evidenceCompleteness: 0.5,
        hasCriticalEvidence: false,
        daysOverdue: 5,
      }
      const result = calculatePriority(input)
      expect(result.priority).toBe('critical')
      expect(result.score).toBeGreaterThan(80)
    })

    it('should return low priority for minor issues', () => {
      const input: PriorityCalculationInput = {
        complaintLevel: 'level_1',
        timePeriodCompliance: true,
        readingDeviation: 0,
        evidenceCompleteness: 1,
        hasCriticalEvidence: true,
        daysOverdue: 0,
      }
      const result = calculatePriority(input)
      expect(result.priority).toBe('low')
      expect(result.score).toBeLessThan(40)
    })

    it('should include explanation in result', () => {
      const input: PriorityCalculationInput = {
        complaintLevel: 'level_2',
        timePeriodCompliance: true,
        readingDeviation: 2,
        evidenceCompleteness: 0.8,
        hasCriticalEvidence: true,
        daysOverdue: 0,
      }
      const result = calculatePriority(input)
      expect(result.explanation).toBeTruthy()
      expect(result.explanation.length).toBeGreaterThan(0)
    })
  })

  describe('calculateEvidenceCompleteness', () => {
    it('should calculate completeness correctly', () => {
      const result = calculateEvidenceCompleteness(4, 3, 2, 1)
      expect(result).toBeCloseTo(0.65, 2)
    })

    it('should return 1 when no evidence required', () => {
      const result = calculateEvidenceCompleteness(0, 0, 0, 0)
      expect(result).toBe(1)
    })
  })

  describe('isNoiseLevelCompliant', () => {
    it('should return true when level is below limit', () => {
      expect(isNoiseLevelCompliant(60, 65)).toBe(true)
    })

    it('should return false when level exceeds limit', () => {
      expect(isNoiseLevelCompliant(70, 65)).toBe(false)
    })

    it('should consider tolerance', () => {
      expect(isNoiseLevelCompliant(68, 65, 3)).toBe(true)
      expect(isNoiseLevelCompliant(69, 65, 3)).toBe(false)
    })
  })

  describe('calculateExceedanceValue', () => {
    it('should calculate positive exceedance', () => {
      expect(calculateExceedanceValue(70, 65)).toBe(5)
    })

    it('should return 0 when no exceedance', () => {
      expect(calculateExceedanceValue(60, 65)).toBe(0)
    })
  })
})
