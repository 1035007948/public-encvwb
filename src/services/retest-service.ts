import type { RetestRecord, RetestFilter, RetestConclusion } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'
import { filter } from 'lodash-es'

function matchesFilter(item: RetestRecord, filterCriteria: RetestFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [item.retestNo, item.retestName, item.conclusion].join(' ').toLowerCase()
    if (!searchFields.includes(keyword)) return false
  }

  if (filterCriteria.status && filterCriteria.status.length > 0) {
    if (!filterCriteria.status.includes(item.status)) return false
  }

  if (filterCriteria.complaintId && item.complaintId !== filterCriteria.complaintId) {
    return false
  }

  if (filterCriteria.rectificationId && item.rectificationId !== filterCriteria.rectificationId) {
    return false
  }

  if (filterCriteria.isCompliant !== undefined && item.isCompliant !== filterCriteria.isCompliant) {
    return false
  }

  return true
}

export const retestService = {
  async getAll(): Promise<RetestRecord[]> {
    const data = await storage.get<RetestRecord[]>(STORAGE_KEYS.RETESTS)
    return data || []
  },

  async getById(id: string): Promise<RetestRecord | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getByComplaintId(complaintId: string): Promise<RetestRecord[]> {
    const all = await this.getAll()
    return all.filter((item) => item.complaintId === complaintId)
  },

  async getByRectificationId(rectificationId: string): Promise<RetestRecord[]> {
    const all = await this.getAll()
    return all.filter((item) => item.rectificationId === rectificationId)
  },

  async getFiltered(filterCriteria: RetestFilter): Promise<RetestRecord[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.retestTime.split(' ')[0]
        return date >= start && date <= end
      })
    }

    return result
  },

  async create(data: Partial<RetestRecord>): Promise<RetestRecord> {
    const all = await this.getAll()
    const now = getNowStr()

    const reductionValue = (data.beforeLevel || 0) - (data.afterLevel || 0)
    const reductionRate = data.beforeLevel ? reductionValue / data.beforeLevel : 0
    const isCompliant = (data.afterLevel || 0) <= (data.standardLimit || 65)

    const newItem: RetestRecord = {
      id: generateId(),
      retestNo: data.retestNo || '',
      retestName: data.retestName || '',
      status: data.status || 'pending',
      complaintId: data.complaintId || '',
      rectificationId: data.rectificationId || '',
      samplingPointId: data.samplingPointId || '',
      retestTime: data.retestTime || now,
      retestDuration: data.retestDuration || 10,
      beforeLevel: data.beforeLevel || 0,
      afterLevel: data.afterLevel || 0,
      reductionValue,
      reductionRate,
      standardLimit: data.standardLimit || 65,
      isCompliant,
      conclusion: data.conclusion || '',
      operator: data.operator || '',
      operatorContact: data.operatorContact || '',
      measurementDevice: data.measurementDevice || '',
      batchNo: data.batchNo || '',
      remark: data.remark || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
      evidenceIds: data.evidenceIds || [],
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.RETESTS, all)
    return newItem
  },

  async update(id: string, data: Partial<RetestRecord>): Promise<RetestRecord | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    const updated = { ...all[index], ...data }

    if (data.beforeLevel !== undefined || data.afterLevel !== undefined) {
      updated.reductionValue = updated.beforeLevel - updated.afterLevel
      updated.reductionRate = updated.beforeLevel > 0
        ? updated.reductionValue / updated.beforeLevel
        : 0
    }

    if (data.afterLevel !== undefined || data.standardLimit !== undefined) {
      updated.isCompliant = updated.afterLevel <= updated.standardLimit
    }

    all[index] = {
      ...updated,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.RETESTS, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.RETESTS, all)
    return true
  },

  async getConclusion(complaintId: string): Promise<RetestConclusion> {
    const all = await this.getByComplaintId(complaintId)

    if (all.length === 0) {
      return {
        complaintId,
        totalRetests: 0,
        passedCount: 0,
        failedCount: 0,
        passRate: 0,
        averageReduction: 0,
        finalConclusion: '无复测记录',
        recommendation: '建议安排复测',
      }
    }

    const passedCount = all.filter((item) => item.status === 'passed').length
    const failedCount = all.filter((item) => item.status === 'failed').length
    const averageReduction = all.reduce((sum, item) => sum + item.reductionValue, 0) / all.length

    let finalConclusion = ''
    let recommendation = ''

    if (passedCount === all.length) {
      finalConclusion = '所有复测通过，整改有效'
      recommendation = '可以结案归档'
    } else if (failedCount === all.length) {
      finalConclusion = '所有复测不通过，整改无效'
      recommendation = '需要重新制定整改措施'
    } else {
      finalConclusion = '部分复测通过，整改部分有效'
      recommendation = '建议针对不通过点位补充整改'
    }

    return {
      complaintId,
      totalRetests: all.length,
      passedCount,
      failedCount,
      passRate: passedCount / all.length,
      averageReduction,
      finalConclusion,
      recommendation,
    }
  },
}
