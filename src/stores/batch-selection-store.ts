import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage, STORAGE_KEYS } from '@/services'

export const useBatchSelectionStore = defineStore('batchSelection', () => {
  const selectedIds = ref<string[]>([])
  const entityType = ref<string>('complaint')

  const count = computed(() => selectedIds.value.length)
  const hasSelection = computed(() => selectedIds.value.length > 0)

  async function loadSelection() {
    const data = await storage.get<{ ids: string[]; type: string }>(STORAGE_KEYS.BATCH_SELECTION)
    if (data) {
      selectedIds.value = data.ids || []
      entityType.value = data.type || 'complaint'
    }
  }

  async function saveSelection() {
    await storage.set(STORAGE_KEYS.BATCH_SELECTION, {
      ids: selectedIds.value,
      type: entityType.value,
    })
  }

  function setEntityType(type: string) {
    entityType.value = type
    selectedIds.value = []
  }

  function select(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function deselect(id: string) {
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
  }

  function toggle(id: string) {
    if (selectedIds.value.includes(id)) {
      deselect(id)
    } else {
      select(id)
    }
  }

  function selectAll(ids: string[]) {
    selectedIds.value = [...ids]
  }

  function clear() {
    selectedIds.value = []
  }

  function isSelected(id: string) {
    return selectedIds.value.includes(id)
  }

  return {
    selectedIds,
    entityType,
    count,
    hasSelection,
    loadSelection,
    saveSelection,
    setEntityType,
    select,
    deselect,
    toggle,
    selectAll,
    clear,
    isSelected,
  }
})
