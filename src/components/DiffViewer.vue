<template>
  <div class="diff-viewer">
    <div class="diff-header">
      <div class="diff-title left">
        <h4>{{ leftTitle }}</h4>
      </div>
      <div class="diff-title right">
        <h4>{{ rightTitle }}</h4>
      </div>
    </div>

    <div class="diff-content">
      <div class="diff-side left">
        <div
          v-for="(line, index) in leftLines"
          :key="index"
          :class="['diff-line', getLineClass(index, 'left')]"
        >
          <span class="line-number">{{ index + 1 }}</span>
          <span class="line-content">{{ line }}</span>
        </div>
      </div>

      <div class="diff-side right">
        <div
          v-for="(line, index) in rightLines"
          :key="index"
          :class="['diff-line', getLineClass(index, 'right')]"
        >
          <span class="line-number">{{ index + 1 }}</span>
          <span class="line-content">{{ line }}</span>
        </div>
      </div>
    </div>

    <div class="diff-summary">
      <span class="added">+{{ addedCount }} 新增</span>
      <span class="removed">-{{ removedCount }} 删除</span>
      <span class="modified">~{{ modifiedCount }} 修改</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    leftTitle?: string
    rightTitle?: string
    leftData: Record<string, unknown>
    rightData: Record<string, unknown>
  }>(),
  {
    leftTitle: '原始数据',
    rightTitle: '修改后数据',
    leftData: () => ({}),
    rightData: () => ({}),
  }
)

const leftLines = computed(() => {
  return JSON.stringify(props.leftData, null, 2).split('\n')
})

const rightLines = computed(() => {
  return JSON.stringify(props.rightData, null, 2).split('\n')
})

const diffMap = computed(() => {
  const leftKeys = Object.keys(props.leftData)
  const rightKeys = Object.keys(props.rightData)
  const allKeys = new Set([...leftKeys, ...rightKeys])

  const result: Record<string, 'added' | 'removed' | 'modified' | 'unchanged'> = {}

  for (const key of allKeys) {
    if (!leftKeys.includes(key)) {
      result[key] = 'added'
    } else if (!rightKeys.includes(key)) {
      result[key] = 'removed'
    } else if (JSON.stringify(props.leftData[key]) !== JSON.stringify(props.rightData[key])) {
      result[key] = 'modified'
    } else {
      result[key] = 'unchanged'
    }
  }

  return result
})

const addedCount = computed(
  () => Object.values(diffMap.value).filter((v) => v === 'added').length
)
const removedCount = computed(
  () => Object.values(diffMap.value).filter((v) => v === 'removed').length
)
const modifiedCount = computed(
  () => Object.values(diffMap.value).filter((v) => v === 'modified').length
)

function getLineClass(index: number, side: 'left' | 'right'): string {
  const line = side === 'left' ? leftLines.value[index] : rightLines.value[index]
  if (!line) return ''

  const keyMatch = line.match(/^[\s]*"([^"]+)":/)
  if (!keyMatch) return ''

  const key = keyMatch[1]
  const status = diffMap.value[key]

  if (status === 'added' && side === 'right') return 'line-added'
  if (status === 'removed' && side === 'left') return 'line-removed'
  if (status === 'modified') return 'line-modified'

  return ''
}
</script>

<style scoped>
.diff-viewer {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow: hidden;
}

.diff-header {
  display: flex;
  background: var(--el-fill-color-light);
}

.diff-title {
  flex: 1;
  padding: 8px 12px;
  border-bottom: 1px solid var(--el-border-color);
}

.diff-title h4 {
  margin: 0;
  font-size: 14px;
}

.diff-content {
  display: flex;
  max-height: 400px;
  overflow: auto;
}

.diff-side {
  flex: 1;
  font-family: monospace;
  font-size: 12px;
}

.diff-line {
  display: flex;
  padding: 2px 0;
}

.line-number {
  width: 40px;
  padding: 0 8px;
  text-align: right;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-lighter);
  user-select: none;
}

.line-content {
  flex: 1;
  padding: 0 8px;
  white-space: pre;
}

.line-added {
  background: rgba(103, 194, 58, 0.1);
}

.line-removed {
  background: rgba(245, 108, 108, 0.1);
}

.line-modified {
  background: rgba(230, 162, 60, 0.1);
}

.diff-summary {
  display: flex;
  gap: 16px;
  padding: 8px 12px;
  background: var(--el-fill-color-light);
  font-size: 12px;
}

.added {
  color: var(--el-color-success);
}

.removed {
  color: var(--el-color-danger);
}

.modified {
  color: var(--el-color-warning);
}
</style>
