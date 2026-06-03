import type { PriorityLevel, ComplaintLevel } from './enums'

export interface RuleConfig {
  id: string
  ruleNo: string
  ruleName: string
  ruleType: 'priority' | 'compliance' | 'completeness' | 'time_limit' | 'threshold'
  description: string
  conditions: RuleCondition[]
  actions: RuleAction[]
  isActive: boolean
  priority: number
  batchNo: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

export interface RuleCondition {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not_in' | 'contains' | 'between'
  value: unknown
  label: string
}

export interface RuleAction {
  type: 'set_priority' | 'set_status' | 'add_tag' | 'send_notification' | 'create_task' | 'calculate'
  params: Record<string, unknown>
  label: string
}

export interface PriorityRule {
  id: string
  ruleName: string
  complaintLevelWeight: number
  timePeriodWeight: number
  readingDeviationWeight: number
  evidenceCompletenessWeight: number
  thresholds: {
    low: number
    medium: number
    high: number
    critical: number
  }
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ComplianceRule {
  id: string
  ruleName: string
  timePeriodType: string
  standardLimit: number
  correctionValue: number
  tolerance: number
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CompletenessRule {
  id: string
  ruleName: string
  requiredEvidenceTypes: string[]
  requiredCriticalCount: number
  minimumCompleteness: number
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface RuleEvaluationResult {
  ruleId: string
  ruleName: string
  passed: boolean
  score: number
  details: Record<string, unknown>
  triggeredActions: RuleAction[]
  timestamp: string
}

export interface PriorityCalculationInput {
  complaintLevel: ComplaintLevel
  timePeriodCompliance: boolean
  readingDeviation: number
  evidenceCompleteness: number
  hasCriticalEvidence: boolean
  daysOverdue: number
}

export interface PriorityCalculationResult {
  priority: PriorityLevel
  score: number
  factors: {
    levelScore: number
    timeScore: number
    deviationScore: number
    completenessScore: number
    overdueScore: number
  }
  explanation: string
}
