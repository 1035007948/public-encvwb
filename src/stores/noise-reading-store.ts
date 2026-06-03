import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { NoiseReading, NoiseReadingFilter, NoiseReadingStatistics } from '@/types'
import { noiseReadingService } from '@/services'

export const useNoiseReadingStore = defineStore('noiseReading', () => {
  const readings = ref<NoiseReading[]>([])
  const currentReading = ref<NoiseReading | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filter = ref<NoiseReadingFilter>({})

  const filteredReadings = computed(() => {
    let result = readings.value

    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter((r) => r.readingNo.toLowerCase().includes(keyword))
    }

    if (filter.value.status && filter.value.status.length > 0) {
      result = result.filter((r) => filter.value.status!.includes(r.status))
    }

    if (filter.value.samplingPointId) {
      result = result.filter((r) => r.samplingPointId === filter.value.samplingPointId)
    }

    if (filter.value.complaintId) {
      result = result.filter((r) => r.complaintId === filter.value.complaintId)
    }

    if (filter.value.isExceedance !== undefined) {
      result = result.filter((r) => r.isExceedance === filter.value.isExceedance)
    }

    return result
  })

  const statistics = computed<NoiseReadingStatistics>(() => {
    const all = readings.value
    if (all.length === 0) {
      return {
        count: 0,
        averageLevel: 0,
        maxLevel: 0,
        minLevel: 0,
        exceedanceCount: 0,
        exceedanceRate: 0,
        compliantRate: 0,
      }
    }

    const levels = all.map((r) => r.equivalentSoundLevel)
    const exceedanceCount = all.filter((r) => r.isExceedance).length

    return {
      count: all.length,
      averageLevel: levels.reduce((a, b) => a + b, 0) / levels.length,
      maxLevel: Math.max(...levels),
      minLevel: Math.min(...levels),
      exceedanceCount,
      exceedanceRate: exceedanceCount / all.length,
      compliantRate: (all.length - exceedanceCount) / all.length,
    }
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      readings.value = await noiseReadingService.getAll()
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
      currentReading.value = await noiseReadingService.getById(id)
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function fetchBySamplingPointId(samplingPointId: string) {
    loading.value = true
    error.value = null
    try {
      return await noiseReadingService.getBySamplingPointId(samplingPointId)
    } catch (e) {
      error.value = String(e)
      return []
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<NoiseReading>) {
    loading.value = true
    error.value = null
    try {
      const newItem = await noiseReadingService.create(data)
      readings.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function update(id: string, data: Partial<NoiseReading>) {
    loading.value = true
    error.value = null
    try {
      const updated = await noiseReadingService.update(id, data)
      if (updated) {
        const index = readings.value.findIndex((r) => r.id === id)
        if (index !== -1) {
          readings.value[index] = updated
        }
        if (currentReading.value?.id === id) {
          currentReading.value = updated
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
      const success = await noiseReadingService.delete(id)
      if (success) {
        readings.value = readings.value.filter((r) => r.id !== id)
        if (currentReading.value?.id === id) {
          currentReading.value = null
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

  function setFilter(newFilter: NoiseReadingFilter) {
    filter.value = { ...filter.value, ...newFilter }
  }

  function clearFilter() {
    filter.value = {}
  }

  return {
    readings,
    currentReading,
    loading,
    error,
    filter,
    filteredReadings,
    statistics,
    fetchAll,
    fetchById,
    fetchBySamplingPointId,
    create,
    update,
    remove,
    setFilter,
    clearFilter,
  }
})
