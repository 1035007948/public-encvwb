import type { PriorityLevel } from './enums'

export interface AnomalyEvent {
  id: string
  anomalyNo: string
  anomalyType: 'time_period_violation' | 'reading_exceedance' | 'evidence_missing' | 'deadline_overdue' | 'data_inconsistency' | 'validation_failed'
  anomalyName: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  priority: PriorityLevel
  entityType: string
  entityId: string
  entityNo: string
  triggerField: string
  triggerValue: unknown
  threshold: unknown
  expectedValue: unknown
  description: string
  impact: string
  suggestion: string
  status: 'pending' | 'processing' | 'resolved' | 'ignored'
  assignedTo: string
  assignedRole: string
  assignedAt: string
  deadline: string
  resolvedAt: string
  resolution: string
  batchNo: string
  createdAt: string
  updatedAt: string
}

export interface AnomalyFilter {
  keyword?: string
  anomalyType?: string[]
  severity?: string[]
  priority?: PriorityLevel[]
  status?: string[]
  assignedTo?: string
  entityType?: string
  dateRange?: [string, string]
}

export interface AnomalyStatistics {
  total: number
  byType: Record<string, number>
  bySeverity: Record<string, number>
  byStatus: Record<string, number>
  resolutionRate: number
  averageResolutionTime: number
}

export interface TimePeriodViolation extends AnomalyEvent {
  anomalyType: 'time_period_violation'
  expectedPeriod: string
  actualPeriod: string
  deviationMinutes: number
}

export interface ReadingExceedance extends AnomalyEvent {
  anomalyType: 'reading_exceedance'
  readingValue: number
  limitValue: number
  exceedanceRate: number
}
