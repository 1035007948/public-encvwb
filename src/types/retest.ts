import type { RetestStatus } from './enums'

export interface RetestRecord {
  id: string
  retestNo: string
  retestName: string
  status: RetestStatus
  complaintId: string
  rectificationId: string
  samplingPointId: string
  retestTime: string
  retestDuration: number
  beforeLevel: number
  afterLevel: number
  reductionValue: number
  reductionRate: number
  standardLimit: number
  isCompliant: boolean
  conclusion: string
  operator: string
  operatorContact: string
  measurementDevice: string
  batchNo: string
  remark: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  evidenceIds: string[]
}

export interface RetestFilter {
  keyword?: string
  status?: RetestStatus[]
  complaintId?: string
  rectificationId?: string
  isCompliant?: boolean
  dateRange?: [string, string]
}

export interface RetestConclusion {
  complaintId: string
  totalRetests: number
  passedCount: number
  failedCount: number
  passRate: number
  averageReduction: number
  finalConclusion: string
  recommendation: string
}
