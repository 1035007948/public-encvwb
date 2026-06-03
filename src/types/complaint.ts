import type {
  ComplaintStatus,
  ComplaintLevel,
  PriorityLevel,
} from './enums'

export interface Complaint {
  id: string
  complaintNo: string
  complaintName: string
  status: ComplaintStatus
  complaintLevel: ComplaintLevel
  priority: PriorityLevel
  complainant: string
  complainantContact: string
  complaintAddress: string
  complaintContent: string
  enterpriseName: string
  enterpriseContact: string
  responsiblePerson: string
  responsiblePersonContact: string
  batchNo: string
  occurrenceTime: string
  reportTime: string
  deadline: string
  estimatedCompletionTime: string
  actualCompletionTime: string
  remark: string
  rejectionReason: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  samplingPointIds: string[]
  evidenceIds: string[]
  rectificationIds: string[]
  retestIds: string[]
}

export interface ComplaintFilter {
  keyword?: string
  status?: ComplaintStatus[]
  complaintLevel?: ComplaintLevel[]
  priority?: PriorityLevel[]
  responsiblePerson?: string
  batchNo?: string
  dateRange?: [string, string]
  hasIncompleteEvidence?: boolean
  hasUnresolvedRectification?: boolean
}

export interface ComplaintSummary {
  total: number
  byStatus: Record<ComplaintStatus, number>
  byPriority: Record<PriorityLevel, number>
  byLevel: Record<ComplaintLevel, number>
  evidenceCompleteness: number
  rectificationCloseRate: number
  retestPassRate: number
}
