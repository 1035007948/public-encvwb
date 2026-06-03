<template>
  <div class="advanced-filter-bar">
    <el-input
      v-model="keywordModel"
      placeholder="搜索关键词..."
      clearable
      @clear="handleClear"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <el-select
      v-if="showStatusFilter"
      v-model="statusModel"
      multiple
      collapse-tags
      collapse-tags-tooltip
      placeholder="状态"
      clearable
      class="filter-select"
    >
      <el-option
        v-for="(label, value) in statusOptions"
        :key="value"
        :label="label"
        :value="value"
      />
    </el-select>

    <el-select
      v-if="showPriorityFilter"
      v-model="priorityModel"
      multiple
      collapse-tags
      collapse-tags-tooltip
      placeholder="优先级"
      clearable
      class="filter-select"
    >
      <el-option
        v-for="(label, value) in priorityOptions"
        :key="value"
        :label="label"
        :value="value"
      />
    </el-select>

    <el-date-picker
      v-if="showDateFilter"
      v-model="dateRangeModel"
      type="daterange"
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      value-format="YYYY-MM-DD"
      clearable
      class="filter-date"
    />

    <el-button v-if="hasFilters" @click="handleReset" text>
      重置筛选
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { STATUS_LABELS, PRIORITY_LABELS } from '@/types'
import type { ComplaintStatus, PriorityLevel } from '@/types'

const props = withDefaults(
  defineProps<{
    keyword?: string
    status?: ComplaintStatus[]
    priority?: PriorityLevel[]
    dateRange?: [string, string] | null
    showStatusFilter?: boolean
    showPriorityFilter?: boolean
    showDateFilter?: boolean
  }>(),
  {
    keyword: '',
    status: () => [],
    priority: () => [],
    dateRange: null,
    showStatusFilter: true,
    showPriorityFilter: true,
    showDateFilter: true,
  }
)

const emit = defineEmits<{
  'update:keyword': [value: string]
  'update:status': [value: ComplaintStatus[]]
  'update:priority': [value: PriorityLevel[]]
  'update:dateRange': [value: [string, string] | null]
  reset: []
}>()

const keywordModel = computed({
  get: () => props.keyword,
  set: (val) => emit('update:keyword', val),
})

const statusModel = computed({
  get: () => props.status,
  set: (val) => emit('update:status', val),
})

const priorityModel = computed({
  get: () => props.priority,
  set: (val) => emit('update:priority', val),
})

const dateRangeModel = computed({
  get: () => props.dateRange,
  set: (val) => emit('update:dateRange', val),
})

const statusOptions = STATUS_LABELS
const priorityOptions = PRIORITY_LABELS

const hasFilters = computed(() => {
  return (
    props.keyword !== '' ||
    props.status.length > 0 ||
    props.priority.length > 0 ||
    props.dateRange !== null
  )
})

function handleClear() {
  emit('update:keyword', '')
}

function handleReset() {
  emit('reset')
}
</script>

<style scoped>
.advanced-filter-bar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-select {
  width: 180px;
}

.filter-date {
  width: 260px;
}
</style>
