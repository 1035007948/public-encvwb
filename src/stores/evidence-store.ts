import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { EvidenceAttachment, EvidenceFilter } from '@/types'
import { evidenceService } from '@/services'

export const useEvidenceStore = defineStore('evidence', () => {
  const evidences = ref<EvidenceAttachment[]>([])
  const currentEvidence = ref<EvidenceAttachment | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filter = ref<EvidenceFilter>({})
  const selectedIds = ref<string[]>([])

  const filteredEvidences = computed(() => {
    let result = evidences.value

    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter((e) => {
        const searchFields = [e.evidenceNo, e.evidenceName, e.description].join(' ').toLowerCase()
        return searchFields.includes(keyword)
      })
    }

    if (filter.value.status && filter.value.status.length > 0) {
      result = result.filter((e) => filter.value.status!.includes(e.status))
    }

    if (filter.value.evidenceType && filter.value.evidenceType.length > 0) {
      result = result.filter((e) => filter.value.evidenceType!.includes(e.evidenceType))
    }

    if (filter.value.complaintId) {
      result = result.filter((e) => e.complaintId === filter.value.complaintId)
    }

    if (filter.value.samplingPointId) {
      result = result.filter((e) => e.samplingPointId === filter.value.samplingPointId)
    }

    if (filter.value.isCritical !== undefined) {
      result = result.filter((e) => e.isCritical === filter.value.isCritical)
    }

    return result
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      evidences.value = await evidenceService.getAll()
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    error.value = null
    try {
      currentEvidence.value = await evidenceService.getById(id)
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function fetchByComplaintId(complaintId: string) {
    loading.value = true
    error.value = null
    try {
      return await evidenceService.getByComplaintId(complaintId)
    } catch (e) {
      error.value = String(e)
      return []
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<EvidenceAttachment>) {
    loading.value = true
    error.value = null
    try {
      const newItem = await evidenceService.create(data)
      evidences.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function update(id: string, data: Partial<EvidenceAttachment>) {
    loading.value = true
    error.value = null
    try {
      const updated = await evidenceService.update(id, data)
      if (updated) {
        const index = evidences.value.findIndex((e) => e.id === id)
        if (index !== -1) {
          evidences.value[index] = updated
        }
        if (currentEvidence.value?.id === id) {
          currentEvidence.value = updated
        }
      }
      return updated
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function remove(id: string) {
    loading.value = true
    error.value = null
    try {
      const success = await evidenceService.delete(id)
      if (success) {
        evidences.value = evidences.value.filter((e) => e.id !== id)
        if (currentEvidence.value?.id === id) {
          currentEvidence.value = null
        }
      }
      return success
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function verify(id: string, verifiedBy: string, remark?: string) {
    return update(id, {
      verificationStatus: 'verified',
      verifiedBy,
      verifiedAt: new Date().toISOString(),
      verificationRemark: remark || '',
    })
  }

  async function rejectVerification(id: string, verifiedBy: string, reason: string) {
    return update(id, {
      verificationStatus: 'rejected',
      verifiedBy,
      verifiedAt: new Date().toISOString(),
      verificationRemark: reason,
    })
  }

  function setFilter(newFilter: EvidenceFilter) {
    filter.value = { ...filter.value, ...newFilter }
  }

  function clearFilter() {
    filter.value = {}
  }

  function selectId(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function deselectId(id: string) {
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  return {
    evidences,
    currentEvidence,
    loading,
    error,
    filter,
    selectedIds,
    filteredEvidences,
    fetchAll,
    fetchById,
    fetchByComplaintId,
    create,
    update,
    remove,
    verify,
    rejectVerification,
    setFilter,
    clearFilter,
    selectId,
    deselectId,
    clearSelection,
  }
})
