import type { SamplingPoint, SamplingPointFilter, SamplingPointValidation } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'
import { filter } from 'lodash-es'

function matchesFilter(item: SamplingPoint, filterCriteria: SamplingPointFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [item.pointNo, item.pointName, item.address].join(' ').toLowerCase()
    if (!searchFields.includes(keyword)) return false
  }

  if (filterCriteria.status && filterCriteria.status.length > 0) {
    if (!filterCriteria.status.includes(item.status)) return false
  }

  if (filterCriteria.complaintId && item.complaintId !== filterCriteria.complaintId) {
    return false
  }

  if (filterCriteria.responsiblePerson && item.responsiblePerson !== filterCriteria.responsiblePerson) {
    return false
  }

  if (filterCriteria.batchNo && item.batchNo !== filterCriteria.batchNo) {
    return false
  }

  if (filterCriteria.timePeriodType && filterCriteria.timePeriodType.length > 0) {
    if (!filterCriteria.timePeriodType.includes(item.timePeriodType)) return false
  }

  return true
}

export const samplingPointService = {
  async getAll(): Promise<SamplingPoint[]> {
    const data = await storage.get<SamplingPoint[]>(STORAGE_KEYS.SAMPLING_POINTS)
    return data || []
  },

  async getById(id: string): Promise<SamplingPoint | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getByComplaintId(complaintId: string): Promise<SamplingPoint[]> {
    const all = await this.getAll()
    return all.filter((item) => item.complaintId === complaintId)
  },

  async getFiltered(filterCriteria: SamplingPointFilter): Promise<SamplingPoint[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.actualSamplingTime || item.plannedSamplingTime
        if (!date) return false
        const dateStr = date.split(' ')[0]
        return dateStr >= start && dateStr <= end
      })
    }

    return result
  },

  async create(data: Partial<SamplingPoint>): Promise<SamplingPoint> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: SamplingPoint = {
      id: generateId(),
      pointNo: data.pointNo || '',
      pointName: data.pointName || '',
      status: data.status || 'draft',
      complaintId: data.complaintId || '',
      address: data.address || '',
      longitude: data.longitude || 0,
      latitude: data.latitude || 0,
      distanceToSource: data.distanceToSource || 0,
      measurementHeight: data.measurementHeight || 1.2,
      measurementDirection: data.measurementDirection || '',
      responsiblePerson: data.responsiblePerson || '',
      responsiblePersonContact: data.responsiblePersonContact || '',
      batchNo: data.batchNo || '',
      plannedSamplingTime: data.plannedSamplingTime || '',
      actualSamplingTime: data.actualSamplingTime || '',
      timePeriodType: data.timePeriodType || 'daytime',
      weatherCondition: data.weatherCondition || '',
      backgroundNoiseLevel: data.backgroundNoiseLevel || 0,
      remark: data.remark || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
      noiseReadingIds: data.noiseReadingIds || [],
      evidenceIds: data.evidenceIds || [],
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.SAMPLING_POINTS, all)
    return newItem
  },

  async update(id: string, data: Partial<SamplingPoint>): Promise<SamplingPoint | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    all[index] = {
      ...all[index],
      ...data,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.SAMPLING_POINTS, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.SAMPLING_POINTS, all)
    return true
  },

  async batchDelete(ids: string[]): Promise<number> {
    const all = await this.getAll()
    const remaining = all.filter((item) => !ids.includes(item.id))
    await storage.set(STORAGE_KEYS.SAMPLING_POINTS, remaining)
    return all.length - remaining.length
  },

  validateForDraft(point: Partial<SamplingPoint>): SamplingPointValidation {
    const errors: string[] = []
    const warnings: string[] = []
    const missingFields: string[] = []

    if (!point.pointName) {
      missingFields.push('pointName')
    }

    if (!point.address) {
      missingFields.push('address')
    }

    if (!point.responsiblePerson) {
      missingFields.push('responsiblePerson')
    }

    if (!point.plannedSamplingTime) {
      warnings.push('建议设置计划采样时间')
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      missingFields,
    }
  },

  validateForSubmit(point: Partial<SamplingPoint>): SamplingPointValidation {
    const errors: string[] = []
    const warnings: string[] = []
    const missingFields: string[] = []

    if (!point.pointNo) {
      errors.push('点位编号不能为空')
      missingFields.push('pointNo')
    }

    if (!point.pointName) {
      errors.push('点位名称不能为空')
      missingFields.push('pointName')
    }

    if (!point.complaintId) {
      errors.push('必须关联投诉单')
      missingFields.push('complaintId')
    }

    if (!point.address) {
      errors.push('地址不能为空')
      missingFields.push('address')
    }

    if (!point.responsiblePerson) {
      errors.push('负责人不能为空')
      missingFields.push('responsiblePerson')
    }

    if (!point.plannedSamplingTime) {
      warnings.push('建议设置计划采样时间')
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      missingFields,
    }
  },
}
