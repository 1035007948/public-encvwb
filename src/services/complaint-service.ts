import type { Complaint, ComplaintFilter, ComplaintSummary } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'
import { orderBy, filter } from 'lodash-es'

function matchesFilter(item: Complaint, filterCriteria: ComplaintFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [
      item.complaintNo,
      item.complaintName,
      item.complainant,
      item.enterpriseName,
      item.complaintAddress,
    ].join(' ').toLowerCase()
    if (!searchFields.includes(keyword)) return false
  }

  if (filterCriteria.status && filterCriteria.status.length > 0) {
    if (!filterCriteria.status.includes(item.status)) return false
  }

  if (filterCriteria.complaintLevel && filterCriteria.complaintLevel.length > 0) {
    if (!filterCriteria.complaintLevel.includes(item.complaintLevel)) return false
  }

  if (filterCriteria.priority && filterCriteria.priority.length > 0) {
    if (!filterCriteria.priority.includes(item.priority)) return false
  }

  if (filterCriteria.responsiblePerson) {
    if (item.responsiblePerson !== filterCriteria.responsiblePerson) return false
  }

  if (filterCriteria.batchNo) {
    if (item.batchNo !== filterCriteria.batchNo) return false
  }

  return true
}

export const complaintService = {
  async getAll(): Promise<Complaint[]> {
    const data = await storage.get<Complaint[]>(STORAGE_KEYS.COMPLAINTS)
    return data || []
  },

  async getById(id: string): Promise<Complaint | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getByNo(complaintNo: string): Promise<Complaint | null> {
    const all = await this.getAll()
    return all.find((item) => item.complaintNo === complaintNo) || null
  },

  async getFiltered(filterCriteria: ComplaintFilter): Promise<Complaint[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.reportTime.split(' ')[0]
        return date >= start && date <= end
      })
    }

    return result
  },

  async create(data: Partial<Complaint>): Promise<Complaint> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: Complaint = {
      id: generateId(),
      complaintNo: data.complaintNo || '',
      complaintName: data.complaintName || '',
      status: data.status || 'draft',
      complaintLevel: data.complaintLevel || 'level_2',
      priority: data.priority || 'medium',
      complainant: data.complainant || '',
      complainantContact: data.complainantContact || '',
      complaintAddress: data.complaintAddress || '',
      complaintContent: data.complaintContent || '',
      enterpriseName: data.enterpriseName || '',
      enterpriseContact: data.enterpriseContact || '',
      responsiblePerson: data.responsiblePerson || '',
      responsiblePersonContact: data.responsiblePersonContact || '',
      batchNo: data.batchNo || '',
      occurrenceTime: data.occurrenceTime || '',
      reportTime: data.reportTime || now,
      deadline: data.deadline || '',
      estimatedCompletionTime: data.estimatedCompletionTime || '',
      actualCompletionTime: data.actualCompletionTime || '',
      remark: data.remark || '',
      rejectionReason: data.rejectionReason || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
      samplingPointIds: data.samplingPointIds || [],
      evidenceIds: data.evidenceIds || [],
      rectificationIds: data.rectificationIds || [],
      retestIds: data.retestIds || [],
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.COMPLAINTS, all)
    return newItem
  },

  async update(id: string, data: Partial<Complaint>): Promise<Complaint | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    all[index] = {
      ...all[index],
      ...data,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.COMPLAINTS, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.COMPLAINTS, all)
    return true
  },

  async batchDelete(ids: string[]): Promise<number> {
    const all = await this.getAll()
    const remaining = all.filter((item) => !ids.includes(item.id))
    await storage.set(STORAGE_KEYS.COMPLAINTS, remaining)
    return all.length - remaining.length
  },

  async batchUpdateStatus(
    ids: string[],
    status: Complaint['status']
  ): Promise<number> {
    const all = await this.getAll()
    let count = 0
    const now = getNowStr()
    for (const item of all) {
      if (ids.includes(item.id)) {
        item.status = status
        item.updatedAt = now
        count++
      }
    }
    await storage.set(STORAGE_KEYS.COMPLAINTS, all)
    return count
  },

  async getSummary(): Promise<ComplaintSummary> {
    const all = await this.getAll()
    const summary: ComplaintSummary = {
      total: all.length,
      byStatus: {
        draft: 0,
        pending_review: 0,
        pending_supplement: 0,
        confirmed: 0,
        archived: 0,
        rejected: 0,
      },
      byPriority: {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      },
      byLevel: {
        level_1: 0,
        level_2: 0,
        level_3: 0,
        level_4: 0,
      },
      evidenceCompleteness: 0,
      rectificationCloseRate: 0,
      retestPassRate: 0,
    }

    for (const item of all) {
      summary.byStatus[item.status]++
      summary.byPriority[item.priority]++
      summary.byLevel[item.complaintLevel]++
    }

    return summary
  },

  async search(keyword: string): Promise<Complaint[]> {
    const all = await this.getAll()
    const lowerKeyword = keyword.toLowerCase()
    return all.filter((item) => {
      const searchFields = [
        item.complaintNo,
        item.complaintName,
        item.complainant,
        item.enterpriseName,
        item.complaintAddress,
        item.complaintContent,
      ].join(' ').toLowerCase()
      return searchFields.includes(lowerKeyword)
    })
  },

  async sort(
    items: Complaint[],
    sortBy: keyof Complaint,
    sortOrder: 'asc' | 'desc' = 'asc'
  ): Promise<Complaint[]> {
    return orderBy(items, [sortBy], [sortOrder])
  },
}
