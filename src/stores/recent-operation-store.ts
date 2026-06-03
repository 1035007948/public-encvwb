import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RecentOperation } from '@/types'
import { recentOperationService } from '@/services'

export const useRecentOperationStore = defineStore('recentOperation', () => {
  const operations = ref<RecentOperation[]>([])
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      operations.value = await recentOperationService.getAll()
    } finally {
      loading.value = false
    }
  }

  async function add(operation: Omit<RecentOperation, 'id' | 'timestamp'>) {
    const newItem = await recentOperationService.add(operation)
    operations.value.unshift(newItem)
    if (operations.value.length > 50) {
      operations.value = operations.value.slice(0, 50)
    }
    return newItem
  }

  async function clear() {
    await recentOperationService.clear()
    operations.value = []
  }

  return {
    operations,
    loading,
    fetchAll,
    add,
    clear,
  }
})
