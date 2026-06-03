import { describe, it, expect } from 'vitest'
import { canTransitionTo, getRequiredFieldsForTransition, requiresReasonForTransition, validateComplaint } from '../src/utils/validation'
import type { ComplaintStatus } from '../src/types'

describe('Validation', () => {
  describe('canTransitionTo', () => {
    it('should allow valid transitions', () => {
      expect(canTransitionTo('draft', 'pending_review')).toBe(true)
      expect(canTransitionTo('pending_review', 'confirmed')).toBe(true)
      expect(canTransitionTo('confirmed', 'archived')).toBe(true)
    })

    it('should block invalid transitions', () => {
      expect(canTransitionTo('draft', 'archived')).toBe(false)
      expect(canTransitionTo('archived', 'confirmed' as ComplaintStatus)).toBe(false)
    })

    it('should allow rejection from pending_review', () => {
      expect(canTransitionTo('pending_review', 'rejected')).toBe(true)
    })
  })

  describe('getRequiredFieldsForTransition', () => {
    it('should return required fields for pending_review', () => {
      const fields = getRequiredFieldsForTransition('pending_review')
      expect(fields).toContain('complaintNo')
      expect(fields).toContain('complainant')
    })

    it('should return empty array for draft', () => {
      const fields = getRequiredFieldsForTransition('draft')
      expect(fields).toHaveLength(0)
    })
  })

  describe('requiresReasonForTransition', () => {
    it('should require reason for rejection', () => {
      expect(requiresReasonForTransition('rejected')).toBe(true)
    })

    it('should not require reason for other statuses', () => {
      expect(requiresReasonForTransition('confirmed')).toBe(false)
      expect(requiresReasonForTransition('pending_review')).toBe(false)
    })
  })

  describe('validateComplaint', () => {
    it('should validate valid complaint', () => {
      const data = {
        complaintNo: 'TS20240115001',
        complaintName: '测试投诉',
        status: 'draft',
        complaintLevel: 'level_2',
        priority: 'medium',
        complainant: '张三',
        complainantContact: '13800138000',
        complaintAddress: '测试地址',
        complaintContent: '测试内容',
        enterpriseName: '测试企业',
        responsiblePerson: '李四',
        reportTime: '2024-01-15 10:00:00',
      }
      const result = validateComplaint(data)
      expect(result.success).toBe(true)
    })

    it('should reject invalid complaint', () => {
      const data = {
        complaintNo: '',
        complaintName: '',
      }
      const result = validateComplaint(data)
      expect(result.success).toBe(false)
    })
  })
})
