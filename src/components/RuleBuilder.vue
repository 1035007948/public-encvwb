<template>
  <div class="rule-builder">
    <div class="rule-header">
      <h3>{{ ruleName || '规则配置' }}</h3>
      <el-button type="primary" size="small" @click="handleAddCondition">
        添加条件
      </el-button>
    </div>

    <div class="conditions">
      <div
        v-for="(condition, index) in conditionsModel"
        :key="index"
        class="condition-item"
      >
        <el-select v-model="condition.field" placeholder="字段" class="field-select">
          <el-option
            v-for="field in availableFields"
            :key="field.value"
            :label="field.label"
            :value="field.value"
          />
        </el-select>

        <el-select v-model="condition.operator" placeholder="运算符" class="operator-select">
          <el-option label="等于" value="eq" />
          <el-option label="不等于" value="ne" />
          <el-option label="大于" value="gt" />
          <el-option label="大于等于" value="gte" />
          <el-option label="小于" value="lt" />
          <el-option label="小于等于" value="lte" />
          <el-option label="包含" value="contains" />
        </el-select>

        <el-input v-model="condition.value" placeholder="值" class="value-input" />

        <el-button type="danger" text @click="handleRemoveCondition(index)">
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>

      <el-empty v-if="conditionsModel.length === 0" description="暂无条件" :image-size="60" />
    </div>

    <div class="rule-preview">
      <h4>规则预览</h4>
      <pre>{{ previewText }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import type { RuleCondition } from '@/types'

interface FieldOption {
  label: string
  value: string
}

const props = withDefaults(
  defineProps<{
    ruleName?: string
    conditions: RuleCondition[]
    availableFields?: FieldOption[]
  }>(),
  {
    ruleName: '',
    conditions: () => [],
    availableFields: () => [
      { label: '投诉等级', value: 'complaintLevel' },
      { label: '优先级', value: 'priority' },
      { label: '状态', value: 'status' },
      { label: '等效声级', value: 'equivalentSoundLevel' },
      { label: '证据完整度', value: 'evidenceCompleteness' },
    ],
  }
)

const emit = defineEmits<{
  'update:conditions': [value: RuleCondition[]]
}>()

const conditionsModel = computed({
  get: () => props.conditions,
  set: (val) => emit('update:conditions', val),
})

const previewText = computed(() => {
  if (props.conditions.length === 0) {
    return '无条件'
  }
  return props.conditions
    .map((c) => `${c.field} ${c.operator} ${c.value}`)
    .join('\n且 ')
})

function handleAddCondition() {
  const newCondition: RuleCondition = {
    field: '',
    operator: 'eq',
    value: '',
    label: '',
  }
  emit('update:conditions', [...props.conditions, newCondition])
}

function handleRemoveCondition(index: number) {
  const newConditions = [...props.conditions]
  newConditions.splice(index, 1)
  emit('update:conditions', newConditions)
}
</script>

<style scoped>
.rule-builder {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  padding: 16px;
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.rule-header h3 {
  margin: 0;
  font-size: 16px;
}

.conditions {
  margin-bottom: 16px;
}

.condition-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.field-select {
  width: 140px;
}

.operator-select {
  width: 100px;
}

.value-input {
  width: 200px;
}

.rule-preview {
  background: var(--el-fill-color-light);
  padding: 12px;
  border-radius: 4px;
}

.rule-preview h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.rule-preview pre {
  margin: 0;
  font-size: 12px;
  white-space: pre-wrap;
}
</style>
