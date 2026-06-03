import type { NoiseReading, NoiseReadingFilter, NoiseReadingStatistics } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'
import { filter } from 'lodash-es'

function matchesFilter(item: NoiseReading, filterCriteria: NoiseReadingFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [item.readingNo].join(' ').toLowerCase()
    if (!searchFields.includes(keyword)) return false
  }

  if (filterCriteria.status && filterCriteria.status.length > 0) {
    if (!filterCriteria.status.includes(item.status)) return false
  }

  if (filterCriteria.samplingPointId && item.samplingPointId !== filterCriteria.samplingPointId) {
    return false
  }

  if (filterCriteria.complaintId && item.complaintId !== filterCriteria.complaintId) {
    return false
  }

  if (filterCriteria.timePeriodType && filterCriteria.timePeriodType.length > 0) {
    if (!filterCriteria.timePeriodType.includes(item.timePeriodType)) return false
  }

  if (filterCriteria.isExceedance !== undefined && item.isExceedance !== filterCriteria.isExceedance) {
    return false
  }

  return true
}

export const noiseReadingService = {
  async getAll(): Promise<NoiseReading[]> {
    const data = await storage.get<NoiseReading[]>(STORAGE_KEYS.NOISE_READINGS)
    return data || []
  },

  async getById(id: string): Promise<NoiseReading | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getBySamplingPointId(samplingPointId: string): Promise<NoiseReading[]> {
    const all = await this.getAll()
    return all.filter((item) => item.samplingPointId === samplingPointId)
  },

  async getByComplaintId(complaintId: string): Promise<NoiseReading[]> {
    const all = await this.getAll()
    return all.filter((item) => item.complaintId === complaintId)
  },

  async getFiltered(filterCriteria: NoiseReadingFilter): Promise<NoiseReading[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.measurementTime.split(' ')[0]
        return date >= start && date <= end
      })
    }

    if (filterCriteria.levelRange) {
      const [min, max] = filterCriteria.levelRange
      result = result.filter((item) => {
        return item.equivalentSoundLevel >= min && item.equivalentSoundLevel <= max
      })
    }

    return result
  },

  async create(data: Partial<NoiseReading>): Promise<NoiseReading> {
    const all = await this.getAll()
    const now = getNowStr()

    const isExceedance = (data.equivalentSoundLevel || 0) > (data.standardLimit || 0)
    const exceedanceValue = isExceedance
      ? (data.equivalentSoundLevel || 0) - (data.standardLimit || 0)
      : 0

    const newItem: NoiseReading = {
      id: generateId(),
      readingNo: data.readingNo || '',
      status: data.status || 'draft',
      samplingPointId: data.samplingPointId || '',
      complaintId: data.complaintId || '',
      timePeriodType: data.timePeriodType || 'daytime',
      measurementTime: data.measurementTime || now,
      measurementDuration: data.measurementDuration || 10,
      equivalentSoundLevel: data.equivalentSoundLevel || 0,
      maxSoundLevel: data.maxSoundLevel || 0,
      minSoundLevel: data.minSoundLevel || 0,
      percentileLevel95: data.percentileLevel95 || 0,
      percentileLevel10: data.percentileLevel10 || 0,
      standardLimit: data.standardLimit || 65,
      exceedanceValue,
      isExceedance,
      isCompliant: !isExceedance,
      measurementDevice: data.measurementDevice || '',
      deviceCalibrationTime: data.deviceCalibrationTime || '',
      operator: data.operator || '',
      remark: data.remark || '',
      batchNo: data.batchNo || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.NOISE_READINGS, all)
    return newItem
  },

  async update(id: string, data: Partial<NoiseReading>): Promise<NoiseReading | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    const updated = { ...all[index], ...data }

    if (data.equivalentSoundLevel !== undefined || data.standardLimit !== undefined) {
      updated.isExceedance = updated.equivalentSoundLevel > updated.standardLimit
      updated.exceedanceValue = updated.isExceedance
        ? updated.equivalentSoundLevel - updated.standardLimit
        : 0
      updated.isCompliant = !updated.isExceedance
    }

    all[index] = {
      ...updated,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.NOISE_READINGS, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.NOISE_READINGS, all)
    return true
  },

  async getStatistics(samplingPointId?: string): Promise<NoiseReadingStatistics> {
    let all = await this.getAll()
    if (samplingPointId) {
      all = all.filter((item) => item.samplingPointId === samplingPointId)
    }

    if (all.length === 0) {
      return {
        count: 0,
        averageLevel: 0,
        maxLevel: 0,
        minLevel: 0,
        exceedanceCount: 0,
        exceedanceRate: 0,
        compliantRate: 0,
      }
    }

    const levels = all.map((item) => item.equivalentSoundLevel)
    const exceedanceCount = all.filter((item) => item.isExceedance).length

    return {
      count: all.length,
      averageLevel: levels.reduce((a, b) => a + b, 0) / levels.length,
      maxLevel: Math.max(...levels),
      minLevel: Math.min(...levels),
      exceedanceCount,
      exceedanceRate: exceedanceCount / all.length,
      compliantRate: (all.length - exceedanceCount) / all.length,
    }
  },
}
