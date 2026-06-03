import type { SamplingPointStatus, TimePeriodType } from './enums'

export interface SamplingPoint {
  id: string
  pointNo: string
  pointName: string
  status: SamplingPointStatus
  complaintId: string
  address: string
  longitude: number
  latitude: number
  distanceToSource: number
  measurementHeight: number
  measurementDirection: string
  responsiblePerson: string
  responsiblePersonContact: string
  batchNo: string
  plannedSamplingTime: string
  actualSamplingTime: string
  timePeriodType: TimePeriodType
  weatherCondition: string
  backgroundNoiseLevel: number
  remark: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  noiseReadingIds: string[]
  evidenceIds: string[]
}

export interface SamplingPointFilter {
  keyword?: string
  status?: SamplingPointStatus[]
  complaintId?: string
  responsiblePerson?: string
  batchNo?: string
  timePeriodType?: TimePeriodType[]
  dateRange?: [string, string]
  hasAbnormalReadings?: boolean
}

export interface SamplingPointValidation {
  isValid: boolean
  errors: string[]
  warnings: string[]
  missingFields: string[]
}
