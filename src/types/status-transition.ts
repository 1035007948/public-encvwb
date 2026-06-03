import type { ComplaintStatus } from './enums'

export interface StatusTransition {
  id: string
  entityType: 'complaint' | 'sampling_point' | 'noise_reading' | 'evidence' | 'rectification' | 'retest'
  entityId: string
  fromStatus: ComplaintStatus | string
  toStatus: ComplaintStatus | string
  transitionType: 'create' | 'update' | 'submit' | 'review' | 'approve' | 'reject' | 'archive' | 'supplement'
  operator: string
  operatorRole: string
  reason: string
  remark: string
  batchNo: string
  createdAt: string
}

export interface StatusTransitionRule {
  id: string
  entityType: string
  fromStatus: string
  toStatus: string
  allowedRoles: string[]
  requiresReason: boolean
  requiresEvidence: boolean
  autoActions: string[]
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface AllowedTransition {
  toStatus: string
  label: string
  requiresReason: boolean
  requiresEvidence: boolean
}
