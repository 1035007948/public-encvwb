import type { EvidenceStatus } from './enums'

export type EvidenceType = 'photo' | 'video' | 'audio' | 'document' | 'report' | 'other'

export interface EvidenceAttachment {
  id: string
  evidenceNo: string
  evidenceName: string
  status: EvidenceStatus
  evidenceType: EvidenceType
  complaintId: string
  samplingPointId: string
  fileName: string
  fileSize: number
  fileType: string
  fileUrl: string
  thumbnailUrl: string
  captureTime: string
  captureLocation: string
  description: string
  tags: string[]
  isCritical: boolean
  verificationStatus: 'pending' | 'verified' | 'rejected'
  verificationRemark: string
  verifiedBy: string
  verifiedAt: string
  batchNo: string
  responsiblePerson: string
  remark: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

export interface EvidenceFilter {
  keyword?: string
  status?: EvidenceStatus[]
  evidenceType?: EvidenceType[]
  complaintId?: string
  samplingPointId?: string
  isCritical?: boolean
  verificationStatus?: 'pending' | 'verified' | 'rejected'
  dateRange?: [string, string]
}

export interface EvidenceCompleteness {
  complaintId: string
  totalRequired: number
  totalProvided: number
  criticalRequired: number
  criticalProvided: number
  completenessRate: number
  missingTypes: EvidenceType[]
  missingCritical: boolean
}
