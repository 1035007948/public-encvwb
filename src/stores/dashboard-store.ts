import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DashboardMetrics } from '@/types'
import { dataService } from '@/services'

export const useDashboardStore = defineStore('dashboard', () => {
  const metrics = ref<DashboardMetrics>({
    totalComplaints: 0,
    pendingComplaints: 0,
    completedComplaints: 0,
    totalSamplingPoints: 0,
    totalEvidence: 0,
    evidenceCompleteness: 0,
    rectificationCloseRate: 0,
    retestPassRate: 0,
    anomalyCount: 0,
    criticalAnomalyCount: 0,
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchMetrics() {
    loading.value = true
    error.value = null
    try {
      metrics.value = await dataService.getDashboardMetrics()
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  return {
    metrics,
    loading,
    error,
    fetchMetrics,
  }
})
