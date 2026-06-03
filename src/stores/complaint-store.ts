import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Complaint, ComplaintFilter, ComplaintSummary } from '@/types'
import { complaintService } from '@/services'

export const useComplaintStore = defineStore('complaint', () => {
  const complaints = ref<Complaint[]>([])
  const currentComplaint = ref<Complaint | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filter = ref<ComplaintFilter>({})
  const selectedIds = ref<string[]>([])
  const sortBy = ref<keyof Complaint>('createdAt')
  const sortOrder = ref<'asc' | 'desc'>('desc')

  const filteredComplaints = computed(() => {
    let result = complaints.value

    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter((c) => {
        const searchFields = [
          c.complaintNo,
          c.complaintName,
          c.complainant,
          c.enterpriseName,
          c.complaintAddress,
        ].join(' ').toLowerCase()
        return searchFields.includes(keyword)
      })
    }

    if (filter.value.status && filter.value.status.length > 0) {
      result = result.filter((c) => filter.value.status!.includes(c.status))
    }

    if (filter.value.complaintLevel && filter.value.complaintLevel.length > 0) {
      result = result.filter((c) => filter.value.complaintLevel!.includes(c.complaintLevel))
    }

    if (filter.value.priority && filter.value.priority.length > 0) {
      result = result.filter((c) => filter.value.priority!.includes(c.priority))
    }

    if (filter.value.responsiblePerson) {
      result = result.filter((c) => c.responsiblePerson === filter.value.responsiblePerson)
    }

    if (filter.value.batchNo) {
      result = result.filter((c) => c.batchNo === filter.value.batchNo)
    }

    return result.sort((a, b) => {
      const aVal = a[sortBy.value]
      const bVal = b[sortBy.value]
      const compare = String(aVal).localeCompare(String(bVal))
      return sortOrder.value === 'asc' ? compare : -compare
    })
  })

  const summary = computed<ComplaintSummary>(() => {
    const result: ComplaintSummary = {
      total: complaints.value.length,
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

    for (const c of complaints.value) {
      result.byStatus[c.status]++
      result.byPriority[c.priority]++
      result.byLevel[c.complaintLevel]++
    }

    return result
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      complaints.value = await complaintService.getAll()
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
      currentComplaint.value = await complaintService.getById(id)
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<Complaint>) {
    loading.value = true
    error.value = null
    try {
      const newItem = await complaintService.create(data)
      complaints.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function update(id: string, data: Partial<Complaint>) {
    loading.value = true
    error.value = null
    try {
      const updated = await complaintService.update(id, data)
      if (updated) {
        const index = complaints.value.findIndex((c) => c.id === id)
        if (index !== -1) {
          complaints.value[index] = updated
        }
        if (currentComplaint.value?.id === id) {
          currentComplaint.value = updated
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
      const success = await complaintService.delete(id)
      if (success) {
        complaints.value = complaints.value.filter((c) => c.id !== id)
        if (currentComplaint.value?.id === id) {
          currentComplaint.value = null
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

  async function batchRemove(ids: string[]) {
    loading.value = true
    error.value = null
    try {
      const count = await complaintService.batchDelete(ids)
      complaints.value = complaints.value.filter((c) => !ids.includes(c.id))
      return count
    } catch (e) {
      error.value = String(e)
      return 0
    } finally {
      loading.value = false
    }
  }

  async function batchUpdateStatus(ids: string[], status: Complaint['status']) {
    loading.value = true
    error.value = null
    try {
      const count = await complaintService.batchUpdateStatus(ids, status)
      await fetchAll()
      return count
    } catch (e) {
      error.value = String(e)
      return 0
    } finally {
      loading.value = false
    }
  }

  function setFilter(newFilter: ComplaintFilter) {
    filter.value = { ...filter.value, ...newFilter }
  }

  function clearFilter() {
    filter.value = {}
  }

  function setSorting(by: keyof Complaint, order: 'asc' | 'desc') {
    sortBy.value = by
    sortOrder.value = order
  }

  function selectId(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function deselectId(id: string) {
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
  }

  function toggleSelectId(id: string) {
    if (selectedIds.value.includes(id)) {
      deselectId(id)
    } else {
      selectId(id)
    }
  }

  function selectAll() {
    selectedIds.value = filteredComplaints.value.map((c) => c.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  return {
    complaints,
    currentComplaint,
    loading,
    error,
    filter,
    selectedIds,
    sortBy,
    sortOrder,
    filteredComplaints,
    summary,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    batchRemove,
    batchUpdateStatus,
    setFilter,
    clearFilter,
    setSorting,
    selectId,
    deselectId,
    toggleSelectId,
    selectAll,
    clearSelection,
  }
})
