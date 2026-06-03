import type { AnomalyEvent, AnomalyFilter, AnomalyStatistics } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr, generateAnomalyNo } from '@/utils'
import { filter } from 'lodash-es'

function matchesFilter(item: AnomalyEvent, filterCriteria: AnomalyFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [item.anomalyNo, item.anomalyName, item.description].join(' ').toLowerCase()
    if (!searchFields.includes(keyword)) return false
  }

  if (filterCriteria.anomalyType && filterCriteria.anomalyType.length > 0) {
    if (!filterCriteria.anomalyType.includes(item.anomalyType)) return false
  }

  if (filterCriteria.severity && filterCriteria.severity.length > 0) {
    if (!filterCriteria.severity.includes(item.severity)) return false
  }

  if (filterCriteria.priority && filterCriteria.priority.length > 0) {
    if (!filterCriteria.priority.includes(item.priority)) return false
  }

  if (filterCriteria.status && filterCriteria.status.length > 0) {
    if (!filterCriteria.status.includes(item.status)) return false
  }

  if (filterCriteria.assignedTo && item.assignedTo !== filterCriteria.assignedTo) {
    return false
  }

  if (filterCriteria.entityType && item.entityType !== filterCriteria.entityType) {
    return false
  }

  return true
}

export const anomalyService = {
  async getAll(): Promise<AnomalyEvent[]> {
    const data = await storage.get<AnomalyEvent[]>(STORAGE_KEYS.ANOMALIES)
    return data || []
  },

  async getById(id: string): Promise<AnomalyEvent | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getFiltered(filterCriteria: AnomalyFilter): Promise<AnomalyEvent[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.createdAt.split(' ')[0]
        return date >= start && date <= end
      })
    }

    return result
  },

  async create(data: Partial<AnomalyEvent>): Promise<AnomalyEvent> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: AnomalyEvent = {
      id: generateId(),
      anomalyNo: data.anomalyNo || generateAnomalyNo(),
      anomalyType: data.anomalyType || 'validation_failed',
      anomalyName: data.anomalyName || '',
      severity: data.severity || 'medium',
      priority: data.priority || 'medium',
      entityType: data.entityType || '',
      entityId: data.entityId || '',
      entityNo: data.entityNo || '',
      triggerField: data.triggerField || '',
      triggerValue: data.triggerValue,
      threshold: data.threshold,
      expectedValue: data.expectedValue,
      description: data.description || '',
      impact: data.impact || '',
      suggestion: data.suggestion || '',
      status: data.status || 'pending',
      assignedTo: data.assignedTo || '',
      assignedRole: data.assignedRole || '',
      assignedAt: data.assignedAt || '',
      deadline: data.deadline || '',
      resolvedAt: data.resolvedAt || '',
      resolution: data.resolution || '',
      batchNo: data.batchNo || '',
      createdAt: now,
      updatedAt: now,
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.ANOMALIES, all)
    return newItem
  },

  async update(id: string, data: Partial<AnomalyEvent>): Promise<AnomalyEvent | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    all[index] = {
      ...all[index],
      ...data,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.ANOMALIES, all)
    return all[index]
  },

  async resolve(id: string, resolution: string): Promise<AnomalyEvent | null> {
    return this.update(id, {
      status: 'resolved',
      resolvedAt: getNowStr(),
      resolution,
    })
  },

  async ignore(id: string): Promise<AnomalyEvent | null> {
    return this.update(id, { status: 'ignored' })
  },

  async assign(id: string, assignedTo: string, assignedRole: string, deadline?: string): Promise<AnomalyEvent | null> {
    return this.update(id, {
      status: 'processing',
      assignedTo,
      assignedRole,
      assignedAt: getNowStr(),
      deadline: deadline || '',
    })
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.ANOMALIES, all)
    return true
  },

  async getStatistics(): Promise<AnomalyStatistics> {
    const all = await this.getAll()

    const byType: Record<string, number> = {}
    const bySeverity: Record<string, number> = {}
    const byStatus: Record<string, number> = {}

    let resolvedCount = 0
    let totalResolutionTime = 0

    for (const item of all) {
      byType[item.anomalyType] = (byType[item.anomalyType] || 0) + 1
      bySeverity[item.severity] = (bySeverity[item.severity] || 0) + 1
      byStatus[item.status] = (byStatus[item.status] || 0) + 1

      if (item.status === 'resolved' && item.resolvedAt) {
        resolvedCount++
        const created = new Date(item.createdAt).getTime()
        const resolved = new Date(item.resolvedAt).getTime()
        totalResolutionTime += (resolved - created) / (1000 * 60 * 60)
      }
    }

    return {
      total: all.length,
      byType,
      bySeverity,
      byStatus,
      resolutionRate: all.length > 0 ? resolvedCount / all.length : 0,
      averageResolutionTime: resolvedCount > 0 ? totalResolutionTime / resolvedCount : 0,
    }
  },

  async getPending(): Promise<AnomalyEvent[]> {
    const all = await this.getAll()
    return all.filter((item) => item.status === 'pending')
  },

  async getCritical(): Promise<AnomalyEvent[]> {
    const all = await this.getAll()
    return all.filter((item) => item.severity === 'critical' || item.priority === 'critical')
  },
}
