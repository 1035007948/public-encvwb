<template>
  <div class="batch-action-toolbar">
    <div class="selection-info">
      <el-checkbox
        :indeterminate="indeterminate"
        :model-value="allSelected"
        @change="handleSelectAll"
      />
      <span class="count">已选择 {{ selectedCount }} 项</span>
    </div>

    <el-divider direction="vertical" />

    <div class="actions">
      <el-button
        v-for="action in actions"
        :key="action.key"
        :type="action.type || 'default'"
        :disabled="!hasSelection || action.disabled"
        @click="handleAction(action.key)"
      >
        <el-icon v-if="action.icon">
          <component :is="action.icon" />
        </el-icon>
        {{ action.label }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'

interface BatchAction {
  key: string
  label: string
  icon?: Component
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    selectedCount: number
    totalCount: number
    actions: BatchAction[]
  }>(),
  {
    selectedCount: 0,
    totalCount: 0,
    actions: () => [],
  }
)

const emit = defineEmits<{
  'select-all': [value: boolean]
  action: [key: string]
}>()

const hasSelection = computed(() => props.selectedCount > 0)
const allSelected = computed(() => props.selectedCount === props.totalCount && props.totalCount > 0)
const indeterminate = computed(
  () => props.selectedCount > 0 && props.selectedCount < props.totalCount
)

function handleSelectAll(val: boolean) {
  emit('select-all', val)
}

function handleAction(key: string) {
  emit('action', key)
}
</script>

<style scoped>
.batch-action-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.selection-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.count {
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.actions {
  display: flex;
  gap: 8px;
}
</style>
