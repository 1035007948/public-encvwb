import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SamplingPoint, SamplingPointFilter } from '@/types'
import { samplingPointService } from '@/services'

export const useSamplingPointStore = defineStore('samplingPoint', () => {
  const samplingPoints = ref<SamplingPoint[]>([])
  const currentPoint = ref<SamplingPoint | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filter = ref<SamplingPointFilter>({})
  const selectedIds = ref<string[]>([])

  const filteredPoints = computed(() => {
    let result = samplingPoints.value

    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter((p) => {
        const searchFields = [p.pointNo, p.pointName, p.address].join(' ').toLowerCase()
        return searchFields.includes(keyword)
      })
    }

    if (filter.value.status && filter.value.status.length > 0) {
      result = result.filter((p) => filter.value.status!.includes(p.status))
    }

    if (filter.value.complaintId) {
      result = result.filter((p) => p.complaintId === filter.value.complaintId)
    }

    if (filter.value.timePeriodType && filter.value.timePeriodType.length > 0) {
      result = result.filter((p) => filter.value.timePeriodType!.includes(p.timePeriodType))
    }

    return result
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      samplingPoints.value = await samplingPointService.getAll()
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
      currentPoint.value = await samplingPointService.getById(id)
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
      const points = await samplingPointService.getByComplaintId(complaintId)
      return points
    } catch (e) {
      error.value = String(e)
      return []
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<SamplingPoint>) {
    loading.value = true
    error.value = null
    try {
      const newItem = await samplingPointService.create(data)
      samplingPoints.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function update(id: string, data: Partial<SamplingPoint>) {
    loading.value = true
    error.value = null
    try {
      const updated = await samplingPointService.update(id, data)
      if (updated) {
        const index = samplingPoints.value.findIndex((p) => p.id === id)
        if (index !== -1) {
          samplingPoints.value[index] = updated
        }
        if (currentPoint.value?.id === id) {
          currentPoint.value = updated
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
      const success = await samplingPointService.delete(id)
      if (success) {
        samplingPoints.value = samplingPoints.value.filter((p) => p.id !== id)
        if (currentPoint.value?.id === id) {
          currentPoint.value = null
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

  function setFilter(newFilter: SamplingPointFilter) {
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
    samplingPoints,
    currentPoint,
    loading,
    error,
    filter,
    selectedIds,
    filteredPoints,
    fetchAll,
    fetchById,
    fetchByComplaintId,
    create,
    update,
    remove,
    setFilter,
    clearFilter,
    selectId,
    deselectId,
    clearSelection,
  }
})
