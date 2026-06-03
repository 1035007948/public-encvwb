import type { NoiseReadingStatus, TimePeriodType } from './enums'

export interface NoiseReading {
  id: string
  readingNo: string
  status: NoiseReadingStatus
  samplingPointId: string
  complaintId: string
  timePeriodType: TimePeriodType
  measurementTime: string
  measurementDuration: number
  equivalentSoundLevel: number
  maxSoundLevel: number
  minSoundLevel: number
  percentileLevel95: number
  percentileLevel10: number
  standardLimit: number
  exceedanceValue: number
  isExceedance: boolean
  isCompliant: boolean
  measurementDevice: string
  deviceCalibrationTime: string
  operator: string
  remark: string
  batchNo: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

export interface NoiseReadingFilter {
  keyword?: string
  status?: NoiseReadingStatus[]
  samplingPointId?: string
  complaintId?: string
  timePeriodType?: TimePeriodType[]
  isExceedance?: boolean
  dateRange?: [string, string]
  levelRange?: [number, number]
}

export interface NoiseReadingStatistics {
  count: number
  averageLevel: number
  maxLevel: number
  minLevel: number
  exceedanceCount: number
  exceedanceRate: number
  compliantRate: number
}
