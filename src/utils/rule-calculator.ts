import type {
  ComplaintLevel,
  PriorityLevel,
  PriorityCalculationInput,
  PriorityCalculationResult,
} from '@/types'
import { COMPLAINT_LEVEL_LABELS } from '@/types'

const LEVEL_SCORES: Record<ComplaintLevel, number> = {
  level_1: 25,
  level_2: 50,
  level_3: 75,
  level_4: 100,
}

const DEFAULT_WEIGHTS = {
  complaintLevel: 0.35,
  timePeriodCompliance: 0.2,
  readingDeviation: 0.2,
  evidenceCompleteness: 0.15,
  overdue: 0.1,
}

export function calculatePriority(
  input: PriorityCalculationInput
): PriorityCalculationResult {
  const levelScore = LEVEL_SCORES[input.complaintLevel]

  const timeScore = input.timePeriodCompliance ? 0 : 100

  const deviationScore = Math.min(100, input.readingDeviation * 10)

  const completenessScore = 100 - input.evidenceCompleteness * 100

  let overdueScore = 0
  if (input.daysOverdue > 0) {
    overdueScore = Math.min(100, input.daysOverdue * 10)
  }

  const score =
    levelScore * DEFAULT_WEIGHTS.complaintLevel +
    timeScore * DEFAULT_WEIGHTS.timePeriodCompliance +
    deviationScore * DEFAULT_WEIGHTS.readingDeviation +
    completenessScore * DEFAULT_WEIGHTS.evidenceCompleteness +
    overdueScore * DEFAULT_WEIGHTS.overdue

  let priority: PriorityLevel
  if (score >= 80) {
    priority = 'critical'
  } else if (score >= 60) {
    priority = 'high'
  } else if (score >= 40) {
    priority = 'medium'
  } else {
    priority = 'low'
  }

  const explanation = buildPriorityExplanation(
    input,
    priority,
    score,
    levelScore,
    timeScore,
    deviationScore,
    completenessScore,
    overdueScore
  )

  return {
    priority,
    score: Math.round(score * 100) / 100,
    factors: {
      levelScore,
      timeScore,
      deviationScore,
      completenessScore,
      overdueScore,
    },
    explanation,
  }
}

function buildPriorityExplanation(
  input: PriorityCalculationInput,
  priority: PriorityLevel,
  score: number,
  levelScore: number,
  timeScore: number,
  deviationScore: number,
  completenessScore: number,
  overdueScore: number
): string {
  const parts: string[] = []

  parts.push(`投诉等级为${COMPLAINT_LEVEL_LABELS[input.complaintLevel]}，贡献${levelScore}分`)

  if (timeScore > 0) {
    parts.push('采样时段不合规，增加风险分值')
  }

  if (deviationScore > 0) {
    parts.push(`读数偏差${input.readingDeviation.toFixed(1)}dB，贡献${deviationScore.toFixed(1)}分`)
  }

  if (completenessScore > 0) {
    parts.push(`证据完整度${(input.evidenceCompleteness * 100).toFixed(1)}%，待补充`)
  }

  if (overdueScore > 0) {
    parts.push(`已逾期${input.daysOverdue}天，增加紧急程度`)
  }

  parts.push(`综合评分${score.toFixed(1)}，优先级判定为${getPriorityLabel(priority)}`)

  return parts.join('；') + '。'
}

function getPriorityLabel(priority: PriorityLevel): string {
  const labels: Record<PriorityLevel, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '紧急',
  }
  return labels[priority]
}

export function calculateEvidenceCompleteness(
  totalRequired: number,
  totalProvided: number,
  criticalRequired: number,
  criticalProvided: number
): number {
  if (totalRequired === 0) return 1

  const basicCompleteness = totalProvided / totalRequired
  const criticalCompleteness =
    criticalRequired > 0 ? criticalProvided / criticalRequired : 1

  return basicCompleteness * 0.6 + criticalCompleteness * 0.4
}

export function calculateRectificationCloseRate(
  total: number,
  completed: number,
  verified: number
): number {
  if (total === 0) return 1
  return (completed + verified) / total
}

export function calculateRetestPassRate(
  total: number,
  passed: number
): number {
  if (total === 0) return 1
  return passed / total
}

export function isNoiseLevelCompliant(
  level: number,
  standardLimit: number,
  tolerance = 0
): boolean {
  return level <= standardLimit + tolerance
}

export function calculateExceedanceValue(
  level: number,
  standardLimit: number
): number {
  return Math.max(0, level - standardLimit)
}

export function calculateExceedanceRate(
  level: number,
  standardLimit: number
): number {
  if (standardLimit === 0) return 0
  return Math.max(0, (level - standardLimit) / standardLimit)
}
