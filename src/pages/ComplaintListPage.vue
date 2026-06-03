<template>
  <div class="complaint-list-page">
    <div class="page-header">
      <h2>投诉单总览</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon>
          新建投诉单
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon>
          导入
        </el-button>
      </div>
    </div>

    <AdvancedFilterBar
      v-model:keyword="filterStore.globalKeyword"
      v-model:status="filterStore.complaintStatus"
      v-model:priority="filterStore.priority"
      v-model:date-range="filterStore.dateRange"
      @reset="filterStore.clearAll()"
    />

    <BatchActionToolbar
      v-if="complaintStore.selectedIds.length > 0"
      :selected-count="complaintStore.selectedIds.length"
      :total-count="complaintStore.filteredComplaints.length"
      :actions="batchActions"
      @select-all="handleSelectAll"
      @action="handleBatchAction"
    />

    <el-table
      ref="tableRef"
      :data="complaintStore.filteredComplaints"
      v-loading="complaintStore.loading"
      @selection-change="handleSelectionChange"
      @row-click="handleRowClick"
    >
      <el-table-column type="selection" width="50" />
      <el-table-column prop="complaintNo" label="投诉编号" width="150" fixed="left" />
      <el-table-column prop="complaintName" label="投诉名称" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <StatusBadge :status="row.status" size="small" />
        </template>
      </el-table-column>
      <el-table-column label="投诉等级" width="100">
        <template #default="{ row }">
          <el-tag size="small">{{ COMPLAINT_LEVEL_LABELS[row.complaintLevel] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="优先级" width="80">
        <template #default="{ row }">
          <el-tag :type="getPriorityType(row.priority)" size="small">
            {{ PRIORITY_LABELS[row.priority] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="complainant" label="投诉人" width="100" />
      <el-table-column prop="enterpriseName" label="被投诉企业" width="150" show-overflow-tooltip />
      <el-table-column prop="responsiblePerson" label="负责人" width="100" />
      <el-table-column prop="reportTime" label="报告时间" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" text size="small" @click.stop="handleView(row)">
            查看
          </el-button>
          <el-button type="primary" text size="small" @click.stop="handleEdit(row)">
            编辑
          </el-button>
          <el-button type="danger" text size="small" @click.stop="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <DetailDrawer
      v-model="showDetailDrawer"
      title="投诉单详情"
      :data="currentComplaint || {}"
      @save="handleSaveDetail"
    >
      <template #default="{ isEditing, data, updateData }">
        <el-descriptions v-if="!isEditing" :column="2" border>
          <el-descriptions-item label="投诉编号">{{ data.complaintNo }}</el-descriptions-item>
          <el-descriptions-item label="投诉名称">{{ data.complaintName }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <StatusBadge :status="data.status" />
          </el-descriptions-item>
          <el-descriptions-item label="投诉人">{{ data.complainant }}</el-descriptions-item>
          <el-descriptions-item label="投诉地址" :span="2">{{ data.complaintAddress }}</el-descriptions-item>
          <el-descriptions-item label="投诉内容" :span="2">{{ data.complaintContent }}</el-descriptions-item>
        </el-descriptions>
        <el-form v-else label-width="100px">
          <el-form-item label="投诉名称">
            <el-input :model-value="data.complaintName" @update:model-value="updateData('complaintName', $event)" />
          </el-form-item>
          <el-form-item label="投诉人">
            <el-input :model-value="data.complainant" @update:model-value="updateData('complainant', $event)" />
          </el-form-item>
          <el-form-item label="投诉地址">
            <el-input :model-value="data.complaintAddress" @update:model-value="updateData('complaintAddress', $event)" />
          </el-form-item>
          <el-form-item label="投诉内容">
            <el-input type="textarea" :model-value="data.complaintContent" @update:model-value="updateData('complaintContent', $event)" />
          </el-form-item>
        </el-form>
      </template>
    </DetailDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, h } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Plus, Download, Upload, Delete, Edit } from '@element-plus/icons-vue'
import { AdvancedFilterBar, BatchActionToolbar, StatusBadge, DetailDrawer } from '@/components'
import { useComplaintStore, useFilterStore } from '@/stores'
import { PRIORITY_LABELS, COMPLAINT_LEVEL_LABELS } from '@/types'
import type { Complaint } from '@/types'

const router = useRouter()
const complaintStore = useComplaintStore()
const filterStore = useFilterStore()

const showDetailDrawer = ref(false)
const currentComplaint = ref<Complaint | null>(null)
const tableRef = ref()

const batchActions = computed(() => [
  { key: 'delete', label: '批量删除', icon: h(Delete), type: 'danger' as const },
  { key: 'archive', label: '批量归档', icon: h(Edit), type: 'primary' as const },
])

function getPriorityType(priority: string) {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger',
  }
  return typeMap[priority] || 'info'
}

function handleCreate() {
  router.push('/complaints/create')
}

function handleView(row: Complaint) {
  currentComplaint.value = row
  showDetailDrawer.value = true
}

function handleEdit(row: Complaint) {
  router.push(`/complaints/${row.id}/edit`)
}

async function handleDelete(row: Complaint) {
  try {
    await ElMessageBox.confirm('确定要删除该投诉单吗？', '提示', {
      type: 'warning',
    })
    await complaintStore.remove(row.id)
    ElMessage.success('删除成功')
  } catch {
    // cancelled
  }
}

function handleSelectionChange(selection: Complaint[]) {
  complaintStore.selectedIds = selection.map((c) => c.id)
}

function handleSelectAll(val: boolean) {
  if (val) {
    complaintStore.selectAll()
  } else {
    complaintStore.clearSelection()
  }
}

async function handleBatchAction(key: string) {
  if (key === 'delete') {
    try {
      await ElMessageBox.confirm(
        `确定要删除选中的 ${complaintStore.selectedIds.length} 条记录吗？`,
        '提示',
        { type: 'warning' }
      )
      await complaintStore.batchRemove(complaintStore.selectedIds)
      ElMessage.success('批量删除成功')
      complaintStore.clearSelection()
    } catch {
      // cancelled
    }
  } else if (key === 'archive') {
    await complaintStore.batchUpdateStatus(complaintStore.selectedIds, 'archived')
    ElMessage.success('批量归档成功')
    complaintStore.clearSelection()
  }
}

function handleRowClick(row: Complaint) {
  handleView(row)
}

async function handleSaveDetail(data: Record<string, unknown>) {
  if (currentComplaint.value) {
    await complaintStore.update(currentComplaint.value.id, data)
    ElMessage.success('保存成功')
  }
}

function handleExport() {
  router.push('/export')
}

function handleImport() {
  router.push('/import')
}

onMounted(() => {
  complaintStore.fetchAll()
})
</script>

<style scoped>
.complaint-list-page {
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

.header-actions {
  display: flex;
  gap: 12px;
}
</style>
