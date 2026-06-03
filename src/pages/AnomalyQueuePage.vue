<template>
  <div class="anomaly-queue-page">
    <div class="page-header">
      <h2>采样时段不合规异常分诊队列</h2>
      <div class="header-actions">
        <el-button @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <AdvancedFilterBar
      v-model:keyword="keyword"
      v-model:status="statusFilter"
      show-priority-filter
      show-date-filter
      @reset="handleResetFilter"
    />

    <el-tabs v-model="activeTab" class="queue-tabs">
      <el-tab-pane label="待处理" name="pending">
        <template #label>
          <span>
            待处理
            <el-badge :value="pendingCount" :max="99" class="tab-badge" />
          </span>
        </template>
      </el-tab-pane>
      <el-tab-pane label="处理中" name="processing" />
      <el-tab-pane label="已解决" name="resolved" />
      <el-tab-pane label="已忽略" name="ignored" />
    </el-tabs>

    <el-table
      :data="filteredAnomalies"
      v-loading="anomalyStore.loading"
      @row-click="handleRowClick"
    >
      <el-table-column prop="anomalyNo" label="异常编号" width="150" />
      <el-table-column prop="anomalyName" label="异常类型" width="150" />
      <el-table-column label="严重程度" width="100">
        <template #default="{ row }">
          <el-tag :type="getSeverityType(row.severity)" size="small">
            {{ row.severity }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="优先级" width="80">
        <template #default="{ row }">
          <el-tag :type="getPriorityType(row.priority)" size="small">
            {{ PRIORITY_LABELS[row.priority] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="entityNo" label="关联对象" width="150" />
      <el-table-column prop="triggerField" label="触发字段" width="120" />
      <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
      <el-table-column prop="createdAt" label="创建时间" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 'pending'">
            <el-button type="primary" text size="small" @click.stop="handleAssign(row)">
              分配
            </el-button>
            <el-button type="warning" text size="small" @click.stop="handleIgnore(row)">
              忽略
            </el-button>
          </template>
          <template v-else-if="row.status === 'processing'">
            <el-button type="success" text size="small" @click.stop="handleResolve(row)">
              解决
            </el-button>
          </template>
          <template v-else>
            <el-button text size="small" @click.stop="handleView(row)">
              查看
            </el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showResolveDialog" title="解决异常" width="500px">
      <el-form :model="resolveForm" label-width="80px">
        <el-form-item label="解决方案" required>
          <el-input v-model="resolveForm.resolution" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showResolveDialog = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmResolve">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showAssignDialog" title="分配异常" width="500px">
      <el-form :model="assignForm" label-width="80px">
        <el-form-item label="分配给" required>
          <el-input v-model="assignForm.assignedTo" />
        </el-form-item>
        <el-form-item label="角色">
          <el-input v-model="assignForm.assignedRole" />
        </el-form-item>
        <el-form-item label="截止时间">
          <el-date-picker v-model="assignForm.deadline" type="datetime" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAssignDialog = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmAssign">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { AdvancedFilterBar } from '@/components'
import { useAnomalyStore } from '@/stores'
import { PRIORITY_LABELS } from '@/types'
import type { AnomalyEvent } from '@/types'

const anomalyStore = useAnomalyStore()

const keyword = ref('')
const statusFilter = ref<string[]>([])
const activeTab = ref('pending')
const showResolveDialog = ref(false)
const showAssignDialog = ref(false)
const currentAnomaly = ref<AnomalyEvent | null>(null)
const resolveForm = ref({ resolution: '' })
const assignForm = ref({
  assignedTo: '',
  assignedRole: '',
  deadline: '',
})

const pendingCount = computed(() => anomalyStore.pendingCount)

const filteredAnomalies = computed(() => {
  let result = anomalyStore.anomalies.filter((a) => a.status === activeTab.value)

  if (keyword.value) {
    const kw = keyword.value.toLowerCase()
    result = result.filter(
      (a) =>
        a.anomalyNo.toLowerCase().includes(kw) ||
        a.anomalyName.toLowerCase().includes(kw) ||
        a.description.toLowerCase().includes(kw)
    )
  }

  return result
})

function getSeverityType(severity: string) {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger',
  }
  return typeMap[severity] || 'info'
}

function getPriorityType(priority: string) {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger',
  }
  return typeMap[priority] || 'info'
}

function handleResetFilter() {
  keyword.value = ''
  statusFilter.value = []
}

async function handleRefresh() {
  await anomalyStore.fetchAll()
}

function handleRowClick(row: AnomalyEvent) {
  currentAnomaly.value = row
}

function handleAssign(row: AnomalyEvent) {
  currentAnomaly.value = row
  assignForm.value = {
    assignedTo: '',
    assignedRole: '',
    deadline: '',
  }
  showAssignDialog.value = true
}

async function handleConfirmAssign() {
  if (!assignForm.value.assignedTo) {
    ElMessage.warning('请填写分配对象')
    return
  }
  if (currentAnomaly.value) {
    await anomalyStore.assign(
      currentAnomaly.value.id,
      assignForm.value.assignedTo,
      assignForm.value.assignedRole,
      assignForm.value.deadline
    )
    ElMessage.success('分配成功')
    showAssignDialog.value = false
  }
}

function handleIgnore(row: AnomalyEvent) {
  ElMessageBox.confirm('确定要忽略该异常吗？', '提示', { type: 'warning' })
    .then(async () => {
      await anomalyStore.ignore(row.id)
      ElMessage.success('已忽略')
    })
    .catch(() => {})
}

function handleResolve(row: AnomalyEvent) {
  currentAnomaly.value = row
  resolveForm.value = { resolution: '' }
  showResolveDialog.value = true
}

async function handleConfirmResolve() {
  if (!resolveForm.value.resolution) {
    ElMessage.warning('请填写解决方案')
    return
  }
  if (currentAnomaly.value) {
    await anomalyStore.resolve(currentAnomaly.value.id, resolveForm.value.resolution)
    ElMessage.success('解决成功')
    showResolveDialog.value = false
  }
}

function handleView(row: AnomalyEvent) {
  currentAnomaly.value = row
}

onMounted(() => {
  anomalyStore.fetchAll()
})
</script>

<style scoped>
.anomaly-queue-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
}

.queue-tabs {
  margin-bottom: 16px;
}

.tab-badge {
  margin-left: 6px;
}
</style>
