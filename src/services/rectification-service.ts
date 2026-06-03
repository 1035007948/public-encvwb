import type { RectificationMeasure, RectificationFilter, RectificationStatistics } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'
import { filter } from 'lodash-es'

function matchesFilter(item: RectificationMeasure, filterCriteria: RectificationFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [item.rectificationNo, item.rectificationName, item.measureDescription].join(' ').toLowerCase()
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

  if (filterCriteria.effectiveness && filterCriteria.effectiveness.length > 0) {
    if (!filterCriteria.effectiveness.includes(item.effectiveness)) return false
  }

  return true
}

export const rectificationService = {
  async getAll(): Promise<RectificationMeasure[]> {
    const data = await storage.get<RectificationMeasure[]>(STORAGE_KEYS.RECTIFICATIONS)
    return data || []
  },

  async getById(id: string): Promise<RectificationMeasure | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getByComplaintId(complaintId: string): Promise<RectificationMeasure[]> {
    const all = await this.getAll()
    return all.filter((item) => item.complaintId === complaintId)
  },

  async getFiltered(filterCriteria: RectificationFilter): Promise<RectificationMeasure[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.actualStartTime || item.plannedStartTime
        if (!date) return false
        const dateStr = date.split(' ')[0]
        return dateStr >= start && dateStr <= end
      })
    }

    return result
  },

  async create(data: Partial<RectificationMeasure>): Promise<RectificationMeasure> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: RectificationMeasure = {
      id: generateId(),
      rectificationNo: data.rectificationNo || '',
      rectificationName: data.rectificationName || '',
      status: data.status || 'pending',
      complaintId: data.complaintId || '',
      enterpriseName: data.enterpriseName || '',
      responsiblePerson: data.responsiblePerson || '',
      responsiblePersonContact: data.responsiblePersonContact || '',
      measureType: data.measureType || '',
      measureDescription: data.measureDescription || '',
      plannedStartTime: data.plannedStartTime || '',
      plannedEndTime: data.plannedEndTime || '',
      actualStartTime: data.actualStartTime || '',
      actualEndTime: data.actualEndTime || '',
      estimatedCost: data.estimatedCost || 0,
      actualCost: data.actualCost || 0,
      effectiveness: data.effectiveness || 'unknown',
      effectivenessDescription: data.effectivenessDescription || '',
      batchNo: data.batchNo || '',
      remark: data.remark || '',
      rejectionReason: data.rejectionReason || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
      evidenceIds: data.evidenceIds || [],
      retestIds: data.retestIds || [],
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.RECTIFICATIONS, all)
    return newItem
  },

  async update(id: string, data: Partial<RectificationMeasure>): Promise<RectificationMeasure | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    all[index] = {
      ...all[index],
      ...data,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.RECTIFICATIONS, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.RECTIFICATIONS, all)
    return true
  },

  async getStatistics(): Promise<RectificationStatistics> {
    const all = await this.getAll()

    const byStatus: Record<RectificationMeasure['status'], number> = {
      pending: 0,
      in_progress: 0,
      completed: 0,
      verified: 0,
      rejected: 0,
    }

    for (const item of all) {
      byStatus[item.status]++
    }

    const completed = byStatus.completed + byStatus.verified
    const totalCost = all.reduce((sum, item) => sum + (item.actualCost || 0), 0)

    return {
      total: all.length,
      byStatus,
      completionRate: all.length > 0 ? completed / all.length : 0,
      verificationRate: all.length > 0 ? byStatus.verified / all.length : 0,
      averageDuration: 0,
      totalCost,
    }
  },
}
