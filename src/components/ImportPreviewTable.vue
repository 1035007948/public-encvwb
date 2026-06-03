<template>
  <div class="import-preview-table">
    <div class="preview-header">
      <h3>导入预览</h3>
      <div class="preview-stats">
        <el-tag type="success">成功: {{ successCount }}</el-tag>
        <el-tag type="danger">错误: {{ errorCount }}</el-tag>
        <el-tag type="warning">警告: {{ warningCount }}</el-tag>
      </div>
    </div>

    <div class="field-mapping">
      <h4>字段映射</h4>
      <el-table :data="fieldMappings" size="small" border>
        <el-table-column prop="sourceField" label="源字段" width="150" />
        <el-table-column prop="targetField" label="目标字段" width="150" />
        <el-table-column prop="description" label="说明" />
        <el-table-column prop="required" label="必填" width="80">
          <template #default="{ row }">
            <el-tag :type="row.required ? 'danger' : 'info'" size="small">
              {{ row.required ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-if="errors.length > 0" class="error-section">
      <h4>错误详情</h4>
      <el-table :data="errors" size="small" border max-height="200">
        <el-table-column prop="row" label="行号" width="80" />
        <el-table-column prop="field" label="字段" width="150" />
        <el-table-column prop="value" label="值" width="150">
          <template #default="{ row }">
            <span class="error-value">{{ row.value }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="错误信息" />
      </el-table>
    </div>

    <div v-if="warnings.length > 0" class="warning-section">
      <h4>警告详情</h4>
      <el-table :data="warnings" size="small" border max-height="200">
        <el-table-column prop="row" label="行号" width="80" />
        <el-table-column prop="field" label="字段" width="150" />
        <el-table-column prop="message" label="警告信息" />
      </el-table>
    </div>

    <div class="preview-data">
      <h4>数据预览 (前10条)</h4>
      <el-table :data="previewData" size="small" border max-height="300">
        <el-table-column
          v-for="col in previewColumns"
          :key="col"
          :prop="col"
          :label="col"
          min-width="120"
        />
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ImportError, ImportWarning, FieldMapping } from '@/types'

const props = defineProps<{
  data: Record<string, unknown>[]
  fieldMappings: FieldMapping[]
  errors: ImportError[]
  warnings: ImportWarning[]
}>()

const successCount = computed(() => props.data.length)
const errorCount = computed(() => props.errors.length)
const warningCount = computed(() => props.warnings.length)

const previewData = computed(() => props.data.slice(0, 10))

const previewColumns = computed(() => {
  if (props.data.length === 0) return []
  return Object.keys(props.data[0])
})
</script>

<style scoped>
.import-preview-table {
  padding: 16px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.preview-header h3 {
  margin: 0;
}

.preview-stats {
  display: flex;
  gap: 8px;
}

.field-mapping,
.error-section,
.warning-section,
.preview-data {
  margin-bottom: 20px;
}

.field-mapping h4,
.error-section h4,
.warning-section h4,
.preview-data h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
}

.error-value {
  color: var(--el-color-danger);
}
</style>
