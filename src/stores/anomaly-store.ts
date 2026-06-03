import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AnomalyEvent, AnomalyFilter } from '@/types'
import { anomalyService } from '@/services'

export const useAnomalyStore = defineStore('anomaly', () => {
  const anomalies = ref<AnomalyEvent[]>([])
  const currentAnomaly = ref<AnomalyEvent | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filter = ref<AnomalyFilter>({})

  const filteredAnomalies = computed(() => {
    let result = anomalies.value

    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter((a) => {
        const searchFields = [a.anomalyNo, a.anomalyName, a.description].join(' ').toLowerCase()
        return searchFields.includes(keyword)
      })
    }

    if (filter.value.anomalyType && filter.value.anomalyType.length > 0) {
      result = result.filter((a) => filter.value.anomalyType!.includes(a.anomalyType))
    }

    if (filter.value.severity && filter.value.severity.length > 0) {
      result = result.filter((a) => filter.value.severity!.includes(a.severity))
    }

    if (filter.value.priority && filter.value.priority.length > 0) {
      result = result.filter((a) => filter.value.priority!.includes(a.priority))
    }

    if (filter.value.status && filter.value.status.length > 0) {
      result = result.filter((a) => filter.value.status!.includes(a.status))
    }

    return result
  })

  const pendingCount = computed(() => {
    return anomalies.value.filter((a) => a.status === 'pending').length
  })

  const criticalCount = computed(() => {
    return anomalies.value.filter(
      (a) => a.severity === 'critical' || a.priority === 'critical'
    ).length
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      anomalies.value = await anomalyService.getAll()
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
      currentAnomaly.value = await anomalyService.getById(id)
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<AnomalyEvent>) {
    loading.value = true
    error.value = null
    try {
      const newItem = await anomalyService.create(data)
      anomalies.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function resolve(id: string, resolution: string) {
    loading.value = true
    error.value = null
    try {
      const updated = await anomalyService.resolve(id, resolution)
      if (updated) {
        const index = anomalies.value.findIndex((a) => a.id === id)
        if (index !== -1) {
          anomalies.value[index] = updated
        }
        if (currentAnomaly.value?.id === id) {
          currentAnomaly.value = updated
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

  async function ignore(id: string) {
    loading.value = true
    error.value = null
    try {
      const updated = await anomalyService.ignore(id)
      if (updated) {
        const index = anomalies.value.findIndex((a) => a.id === id)
        if (index !== -1) {
          anomalies.value[index] = updated
        }
        if (currentAnomaly.value?.id === id) {
          currentAnomaly.value = updated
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

  async function assign(id: string, assignedTo: string, assignedRole: string, deadline?: string) {
    loading.value = true
    error.value = null
    try {
      const updated = await anomalyService.assign(id, assignedTo, assignedRole, deadline)
      if (updated) {
        const index = anomalies.value.findIndex((a) => a.id === id)
        if (index !== -1) {
          anomalies.value[index] = updated
        }
        if (currentAnomaly.value?.id === id) {
          currentAnomaly.value = updated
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

  function setFilter(newFilter: AnomalyFilter) {
    filter.value = { ...filter.value, ...newFilter }
  }

  function clearFilter() {
    filter.value = {}
  }

  return {
    anomalies,
    currentAnomaly,
    loading,
    error,
    filter,
    filteredAnomalies,
    pendingCount,
    criticalCount,
    fetchAll,
    fetchById,
    create,
    resolve,
    ignore,
    assign,
    setFilter,
    clearFilter,
  }
})
