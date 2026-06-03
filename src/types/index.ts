export * from './enums'
export * from './complaint'
export * from './sampling-point'
export * from './noise-reading'
export * from './time-period'
export * from './evidence'
export * from './rectification'
export * from './retest'
export * from './status-transition'
export * from './rule'
export * from './anomaly'

export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
}

export interface BatchOperation {
  ids: string[]
  action: string
  params?: Record<string, unknown>
}

export interface ImportResult {
  success: boolean
  totalRows: number
  successCount: number
  errorCount: number
  errors: ImportError[]
  warnings: ImportWarning[]
  data?: unknown[]
}

export interface ImportError {
  row: number
  field: string
  value: unknown
  message: string
}

export interface ImportWarning {
  row: number
  field: string
  value: unknown
  message: string
}

export interface FieldMapping {
  sourceField: string
  targetField: string
  transform?: string
  required: boolean
  description: string
}

export interface ExportOptions {
  format: 'json' | 'csv'
  entities: string[]
  dateRange?: [string, string]
  includeRelations: boolean
  filters?: Record<string, unknown>
}

export interface DashboardMetrics {
  totalComplaints: number
  pendingComplaints: number
  completedComplaints: number
  totalSamplingPoints: number
  totalEvidence: number
  evidenceCompleteness: number
  rectificationCloseRate: number
  retestPassRate: number
  anomalyCount: number
  criticalAnomalyCount: number
}

export interface RecentOperation {
  id: string
  operationType: string
  entityType: string
  entityId: string
  entityName: string
  description: string
  timestamp: string
  userId: string
  userName: string
}
