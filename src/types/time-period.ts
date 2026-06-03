import type { TimePeriodType } from './enums'

export interface TimePeriod {
  id: string
  periodNo: string
  periodName: string
  periodType: TimePeriodType
  startTime: string
  endTime: string
  standardLimit: number
  correctionValue: number
  description: string
  applicableArea: string
  batchNo: string
  createdAt: string
  updatedAt: string
}

export interface TimePeriodRule {
  id: string
  ruleName: string
  periodType: TimePeriodType
  seasonType: 'spring' | 'summer' | 'autumn' | 'winter'
  adjustmentFactor: number
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}
