import type { EvidenceAttachment, EvidenceFilter, EvidenceCompleteness } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'
import { filter } from 'lodash-es'

function matchesFilter(item: EvidenceAttachment, filterCriteria: EvidenceFilter): boolean {
  if (filterCriteria.keyword) {
    const keyword = filterCriteria.keyword.toLowerCase()
    const searchFields = [item.evidenceNo, item.evidenceName, item.description].join(' ').toLowerCase()
    if (!searchFields.includes(keyword)) return false
  }

  if (filterCriteria.status && filterCriteria.status.length > 0) {
    if (!filterCriteria.status.includes(item.status)) return false
  }

  if (filterCriteria.evidenceType && filterCriteria.evidenceType.length > 0) {
    if (!filterCriteria.evidenceType.includes(item.evidenceType)) return false
  }

  if (filterCriteria.complaintId && item.complaintId !== filterCriteria.complaintId) {
    return false
  }

  if (filterCriteria.samplingPointId && item.samplingPointId !== filterCriteria.samplingPointId) {
    return false
  }

  if (filterCriteria.isCritical !== undefined && item.isCritical !== filterCriteria.isCritical) {
    return false
  }

  if (filterCriteria.verificationStatus && item.verificationStatus !== filterCriteria.verificationStatus) {
    return false
  }

  return true
}

export const evidenceService = {
  async getAll(): Promise<EvidenceAttachment[]> {
    const data = await storage.get<EvidenceAttachment[]>(STORAGE_KEYS.EVIDENCES)
    return data || []
  },

  async getById(id: string): Promise<EvidenceAttachment | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async getByComplaintId(complaintId: string): Promise<EvidenceAttachment[]> {
    const all = await this.getAll()
    return all.filter((item) => item.complaintId === complaintId)
  },

  async getBySamplingPointId(samplingPointId: string): Promise<EvidenceAttachment[]> {
    const all = await this.getAll()
    return all.filter((item) => item.samplingPointId === samplingPointId)
  },

  async getFiltered(filterCriteria: EvidenceFilter): Promise<EvidenceAttachment[]> {
    const all = await this.getAll()
    let result = filter(all, (item) => matchesFilter(item, filterCriteria))

    if (filterCriteria.dateRange) {
      const [start, end] = filterCriteria.dateRange
      result = result.filter((item) => {
        const date = item.captureTime.split(' ')[0]
        return date >= start && date <= end
      })
    }

    return result
  },

  async create(data: Partial<EvidenceAttachment>): Promise<EvidenceAttachment> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: EvidenceAttachment = {
      id: generateId(),
      evidenceNo: data.evidenceNo || '',
      evidenceName: data.evidenceName || '',
      status: data.status || 'draft',
      evidenceType: data.evidenceType || 'photo',
      complaintId: data.complaintId || '',
      samplingPointId: data.samplingPointId || '',
      fileName: data.fileName || '',
      fileSize: data.fileSize || 0,
      fileType: data.fileType || '',
      fileUrl: data.fileUrl || '',
      thumbnailUrl: data.thumbnailUrl || '',
      captureTime: data.captureTime || now,
      captureLocation: data.captureLocation || '',
      description: data.description || '',
      tags: data.tags || [],
      isCritical: data.isCritical || false,
      verificationStatus: data.verificationStatus || 'pending',
      verificationRemark: data.verificationRemark || '',
      verifiedBy: data.verifiedBy || '',
      verifiedAt: data.verifiedAt || '',
      batchNo: data.batchNo || '',
      responsiblePerson: data.responsiblePerson || '',
      remark: data.remark || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.EVIDENCES, all)
    return newItem
  },

  async update(id: string, data: Partial<EvidenceAttachment>): Promise<EvidenceAttachment | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    all[index] = {
      ...all[index],
      ...data,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.EVIDENCES, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.EVIDENCES, all)
    return true
  },

  async batchDelete(ids: string[]): Promise<number> {
    const all = await this.getAll()
    const remaining = all.filter((item) => !ids.includes(item.id))
    await storage.set(STORAGE_KEYS.EVIDENCES, remaining)
    return all.length - remaining.length
  },

  async getCompleteness(complaintId: string): Promise<EvidenceCompleteness> {
    const all = await this.getByComplaintId(complaintId)
    const requiredTypes: EvidenceAttachment['evidenceType'][] = ['photo', 'report']
    const criticalTypes: EvidenceAttachment['evidenceType'][] = ['photo']

    const providedTypes = [...new Set(all.map((item) => item.evidenceType))]
    const criticalProvided = all.filter((item) => item.isCritical && item.verificationStatus === 'verified').length

    const missingTypes = requiredTypes.filter((type) => !providedTypes.includes(type))

    return {
      complaintId,
      totalRequired: requiredTypes.length,
      totalProvided: providedTypes.length,
      criticalRequired: criticalTypes.length,
      criticalProvided,
      completenessRate: providedTypes.length / requiredTypes.length,
      missingTypes,
      missingCritical: criticalProvided < criticalTypes.length,
    }
  },

  async verify(id: string, verifiedBy: string, remark?: string): Promise<EvidenceAttachment | null> {
    return this.update(id, {
      verificationStatus: 'verified',
      verifiedBy,
      verifiedAt: getNowStr(),
      verificationRemark: remark || '',
    })
  },

  async rejectVerification(
    id: string,
    verifiedBy: string,
    reason: string
  ): Promise<EvidenceAttachment | null> {
    return this.update(id, {
      verificationStatus: 'rejected',
      verifiedBy,
      verifiedAt: getNowStr(),
      verificationRemark: reason,
    })
  },
}
