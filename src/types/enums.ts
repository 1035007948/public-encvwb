export type ComplaintStatus = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected'
export type SamplingPointStatus = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected'
export type NoiseReadingStatus = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected'
export type TimePeriodType = 'daytime' | 'nighttime'
export type EvidenceStatus = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected'
export type RectificationStatus = 'pending' | 'in_progress' | 'completed' | 'verified' | 'rejected'
export type RetestStatus = 'pending' | 'passed' | 'failed' | 'inconclusive'
export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical'
export type ComplaintLevel = 'level_1' | 'level_2' | 'level_3' | 'level_4'

export const STATUS_LABELS: Record<ComplaintStatus, string> = {
  draft: '草稿',
  pending_review: '待复核',
  pending_supplement: '待补充',
  confirmed: '已确认',
  archived: '已归档',
  rejected: '已驳回',
}

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  low: '低',
  medium: '中',
  high: '高',
  critical: '紧急',
}

export const COMPLAINT_LEVEL_LABELS: Record<ComplaintLevel, string> = {
  level_1: '一级（轻微）',
  level_2: '二级（一般）',
  level_3: '三级（严重）',
  level_4: '四级（重大）',
}

export const TIME_PERIOD_LABELS: Record<TimePeriodType, string> = {
  daytime: '昼间（06:00-22:00）',
  nighttime: '夜间（22:00-06:00）',
}

export const RECTIFICATION_STATUS_LABELS: Record<RectificationStatus, string> = {
  pending: '待整改',
  in_progress: '整改中',
  completed: '已完成',
  verified: '已验证',
  rejected: '已驳回',
}

export const RETEST_STATUS_LABELS: Record<RetestStatus, string> = {
  pending: '待复测',
  passed: '复测通过',
  failed: '复测不通过',
  inconclusive: '结论不明确',
}
