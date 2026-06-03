import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuleConfig } from '@/types'
import { ruleConfigService, defaultRules } from '@/services'

export const useRuleConfigStore = defineStore('ruleConfig', () => {
  const rules = ref<RuleConfig[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const priorityRule = ref(defaultRules.priorityRule)
  const complianceRules = ref(defaultRules.complianceRules)
  const completenessRule = ref(defaultRules.completenessRule)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      rules.value = await ruleConfigService.getAll()
    } catch (e) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<RuleConfig>) {
    loading.value = true
    error.value = null
    try {
      const newItem = await ruleConfigService.create(data)
      rules.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  async function update(id: string, data: Partial<RuleConfig>) {
    loading.value = true
    error.value = null
    try {
      const updated = await ruleConfigService.update(id, data)
      if (updated) {
        const index = rules.value.findIndex((r) => r.id === id)
        if (index !== -1) {
          rules.value[index] = updated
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
      const success = await ruleConfigService.delete(id)
      if (success) {
        rules.value = rules.value.filter((r) => r.id !== id)
      }
      return success
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      loading.value = false
    }
  }

  function updatePriorityRule(data: Partial<typeof defaultRules.priorityRule>) {
    priorityRule.value = { ...priorityRule.value, ...data }
  }

  function updateComplianceRule(
    index: number,
    data: Partial<(typeof defaultRules.complianceRules)[0]>
  ) {
    if (index >= 0 && index < complianceRules.value.length) {
      complianceRules.value[index] = { ...complianceRules.value[index], ...data }
    }
  }

  function updateCompletenessRule(data: Partial<typeof defaultRules.completenessRule>) {
    completenessRule.value = { ...completenessRule.value, ...data }
  }

  return {
    rules,
    loading,
    error,
    priorityRule,
    complianceRules,
    completenessRule,
    fetchAll,
    create,
    update,
    remove,
    updatePriorityRule,
    updateComplianceRule,
    updateCompletenessRule,
  }
})
