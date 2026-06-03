import type { RectificationStatus } from './enums'

export interface RectificationMeasure {
  id: string
  rectificationNo: string
  rectificationName: string
  status: RectificationStatus
  complaintId: string
  enterpriseName: string
  responsiblePerson: string
  responsiblePersonContact: string
  measureType: string
  measureDescription: string
  plannedStartTime: string
  plannedEndTime: string
  actualStartTime: string
  actualEndTime: string
  estimatedCost: number
  actualCost: number
  effectiveness: 'effective' | 'partial' | 'ineffective' | 'unknown'
  effectivenessDescription: string
  batchNo: string
  remark: string
  rejectionReason: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  evidenceIds: string[]
  retestIds: string[]
}

export interface RectificationFilter {
  keyword?: string
  status?: RectificationStatus[]
  complaintId?: string
  responsiblePerson?: string
  effectiveness?: ('effective' | 'partial' | 'ineffective' | 'unknown')[]
  dateRange?: [string, string]
}

export interface RectificationStatistics {
  total: number
  byStatus: Record<RectificationStatus, number>
  completionRate: number
  verificationRate: number
  averageDuration: number
  totalCost: number
}
