import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Complaint } from '@/types'
import { storage, STORAGE_KEYS } from '@/services'

export const useDraftStore = defineStore('draft', () => {
  const complaintDraft = ref<Partial<Complaint>>({})
  const hasUnsavedChanges = ref(false)

  async function loadDraft() {
    const draft = await storage.get<Partial<Complaint>>(STORAGE_KEYS.DRAFTS)
    if (draft) {
      complaintDraft.value = draft
    }
  }

  async function saveDraft(data: Partial<Complaint>) {
    complaintDraft.value = { ...complaintDraft.value, ...data }
    hasUnsavedChanges.value = true
    await storage.set(STORAGE_KEYS.DRAFTS, complaintDraft.value)
  }

  async function clearDraft() {
    complaintDraft.value = {}
    hasUnsavedChanges.value = false
    await storage.remove(STORAGE_KEYS.DRAFTS)
  }

  return {
    complaintDraft,
    hasUnsavedChanges,
    loadDraft,
    saveDraft,
    clearDraft,
  }
})
