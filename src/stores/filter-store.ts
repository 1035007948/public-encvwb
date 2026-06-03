import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ComplaintStatus, PriorityLevel, ComplaintLevel } from '@/types'

export const useFilterStore = defineStore('filter', () => {
  const globalKeyword = ref('')
  const complaintStatus = ref<ComplaintStatus[]>([])
  const complaintLevel = ref<ComplaintLevel[]>([])
  const priority = ref<PriorityLevel[]>([])
  const dateRange = ref<[string, string] | null>(null)
  const responsiblePerson = ref('')
  const batchNo = ref('')

  function setKeyword(keyword: string) {
    globalKeyword.value = keyword
  }

  function toggleStatus(status: ComplaintStatus) {
    const index = complaintStatus.value.indexOf(status)
    if (index === -1) {
      complaintStatus.value.push(status)
    } else {
      complaintStatus.value.splice(index, 1)
    }
  }

  function toggleLevel(level: ComplaintLevel) {
    const index = complaintLevel.value.indexOf(level)
    if (index === -1) {
      complaintLevel.value.push(level)
    } else {
      complaintLevel.value.splice(index, 1)
    }
  }

  function togglePriority(p: PriorityLevel) {
    const index = priority.value.indexOf(p)
    if (index === -1) {
      priority.value.push(p)
    } else {
      priority.value.splice(index, 1)
    }
  }

  function setDateRange(range: [string, string] | null) {
    dateRange.value = range
  }

  function setResponsiblePerson(person: string) {
    responsiblePerson.value = person
  }

  function setBatchNo(batch: string) {
    batchNo.value = batch
  }

  function clearAll() {
    globalKeyword.value = ''
    complaintStatus.value = []
    complaintLevel.value = []
    priority.value = []
    dateRange.value = null
    responsiblePerson.value = ''
    batchNo.value = ''
  }

  function hasActiveFilters() {
    return (
      globalKeyword.value !== '' ||
      complaintStatus.value.length > 0 ||
      complaintLevel.value.length > 0 ||
      priority.value.length > 0 ||
      dateRange.value !== null ||
      responsiblePerson.value !== '' ||
      batchNo.value !== ''
    )
  }

  return {
    globalKeyword,
    complaintStatus,
    complaintLevel,
    priority,
    dateRange,
    responsiblePerson,
    batchNo,
    setKeyword,
    toggleStatus,
    toggleLevel,
    togglePriority,
    setDateRange,
    setResponsiblePerson,
    setBatchNo,
    clearAll,
    hasActiveFilters,
  }
})
