<template>
  <div class="sampling-workspace-page">
    <div class="page-header">
      <h2>安排采样点位工作区</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddPoint">
          <el-icon><Plus /></el-icon>
          添加采样点位
        </el-button>
      </div>
    </div>

    <div class="workspace-layout">
      <div class="left-panel">
        <el-card>
          <template #header>
            <span>投诉单选择</span>
          </template>
          <el-select
            v-model="selectedComplaintId"
            placeholder="选择投诉单"
            filterable
            @change="handleComplaintChange"
          >
            <el-option
              v-for="c in complaintStore.complaints"
              :key="c.id"
              :label="`${c.complaintNo} - ${c.complaintName}`"
              :value="c.id"
            />
          </el-select>

          <div v-if="selectedComplaint" class="complaint-info">
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="投诉编号">
                {{ selectedComplaint.complaintNo }}
              </el-descriptions-item>
              <el-descriptions-item label="投诉地址">
                {{ selectedComplaint.complaintAddress }}
              </el-descriptions-item>
              <el-descriptions-item label="被投诉企业">
                {{ selectedComplaint.enterpriseName }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </div>

      <div class="right-panel">
        <el-card>
          <template #header>
            <div class="panel-header">
              <span>采样点位列表</span>
              <el-tag v-if="samplingPoints.length">
                共 {{ samplingPoints.length }} 个点位
              </el-tag>
            </div>
          </template>

          <div v-if="!selectedComplaintId" class="empty-state">
            <el-empty description="请先选择投诉单" />
          </div>

          <div v-else class="points-list">
            <div
              v-for="point in samplingPoints"
              :key="point.id"
              class="point-card"
              @click="handleSelectPoint(point)"
            >
              <div class="point-header">
                <span class="point-no">{{ point.pointNo }}</span>
                <StatusBadge :status="point.status" size="small" />
              </div>
              <div class="point-name">{{ point.pointName }}</div>
              <div class="point-address">{{ point.address }}</div>
              <div class="point-meta">
                <span>{{ TIME_PERIOD_LABELS[point.timePeriodType] }}</span>
                <span>{{ point.responsiblePerson }}</span>
              </div>
            </div>

            <el-empty v-if="samplingPoints.length === 0" description="暂无采样点位" />
          </div>
        </el-card>
      </div>
    </div>

    <DetailDrawer
      v-model="showPointDrawer"
      title="采样点位详情"
      :data="currentPoint || {}"
      @save="handleSavePoint"
    >
      <template #default="{ isEditing, data, updateData }">
        <el-descriptions v-if="!isEditing" :column="2" border>
          <el-descriptions-item label="点位编号">{{ data.pointNo }}</el-descriptions-item>
          <el-descriptions-item label="点位名称">{{ data.pointName }}</el-descriptions-item>
          <el-descriptions-item label="地址" :span="2">{{ data.address }}</el-descriptions-item>
          <el-descriptions-item label="时段类型">{{ data.timePeriodType }}</el-descriptions-item>
          <el-descriptions-item label="负责人">{{ data.responsiblePerson }}</el-descriptions-item>
        </el-descriptions>
        <el-form v-else label-width="100px">
          <el-form-item label="点位名称">
            <el-input :model-value="data.pointName" @update:model-value="updateData('pointName', $event)" />
          </el-form-item>
          <el-form-item label="地址">
            <el-input :model-value="data.address" @update:model-value="updateData('address', $event)" />
          </el-form-item>
          <el-form-item label="时段类型">
            <el-select :model-value="data.timePeriodType" @update:model-value="updateData('timePeriodType', $event)">
              <el-option label="昼间" value="daytime" />
              <el-option label="夜间" value="nighttime" />
            </el-select>
          </el-form-item>
          <el-form-item label="负责人">
            <el-input :model-value="data.responsiblePerson" @update:model-value="updateData('responsiblePerson', $event)" />
          </el-form-item>
        </el-form>
      </template>
    </DetailDrawer>

    <el-dialog v-model="showAddDialog" title="添加采样点位" width="500px">
      <el-form :model="newPointForm" label-width="100px">
        <el-form-item label="点位名称" required>
          <el-input v-model="newPointForm.pointName" />
        </el-form-item>
        <el-form-item label="地址" required>
          <el-input v-model="newPointForm.address" />
        </el-form-item>
        <el-form-item label="时段类型">
          <el-select v-model="newPointForm.timePeriodType">
            <el-option label="昼间" value="daytime" />
            <el-option label="夜间" value="nighttime" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" required>
          <el-input v-model="newPointForm.responsiblePerson" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmAdd">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { StatusBadge, DetailDrawer } from '@/components'
import { useComplaintStore, useSamplingPointStore } from '@/stores'
import { TIME_PERIOD_LABELS } from '@/types'
import { generateSamplingPointNo, getNowStr } from '@/utils'
import type { Complaint, SamplingPoint } from '@/types'

const complaintStore = useComplaintStore()
const samplingPointStore = useSamplingPointStore()

const selectedComplaintId = ref('')
const samplingPoints = ref<SamplingPoint[]>([])
const showPointDrawer = ref(false)
const currentPoint = ref<SamplingPoint | null>(null)
const showAddDialog = ref(false)
const newPointForm = ref({
  pointName: '',
  address: '',
  timePeriodType: 'daytime' as const,
  responsiblePerson: '',
})

const selectedComplaint = computed(() =>
  complaintStore.complaints.find((c) => c.id === selectedComplaintId.value)
)

async function handleComplaintChange(complaintId: string) {
  if (complaintId) {
    samplingPoints.value = await samplingPointStore.fetchByComplaintId(complaintId)
  } else {
    samplingPoints.value = []
  }
}

function handleSelectPoint(point: SamplingPoint) {
  currentPoint.value = point
  showPointDrawer.value = true
}

async function handleSavePoint(data: Record<string, unknown>) {
  if (currentPoint.value) {
    await samplingPointStore.update(currentPoint.value.id, data)
    ElMessage.success('保存成功')
    await handleComplaintChange(selectedComplaintId.value)
  }
}

function handleAddPoint() {
  if (!selectedComplaintId.value) {
    ElMessage.warning('请先选择投诉单')
    return
  }
  newPointForm.value = {
    pointName: '',
    address: '',
    timePeriodType: 'daytime',
    responsiblePerson: '',
  }
  showAddDialog.value = true
}

async function handleConfirmAdd() {
  if (!newPointForm.value.pointName || !newPointForm.value.address || !newPointForm.value.responsiblePerson) {
    ElMessage.warning('请填写必填项')
    return
  }

  const complaint = selectedComplaint.value
  const pointNo = generateSamplingPointNo(
    complaint?.complaintNo || '',
    samplingPoints.value.length
  )

  await samplingPointStore.create({
    ...newPointForm.value,
    pointNo,
    complaintId: selectedComplaintId.value,
    status: 'draft',
    plannedSamplingTime: getNowStr(),
  })

  ElMessage.success('添加成功')
  showAddDialog.value = false
  await handleComplaintChange(selectedComplaintId.value)
}

onMounted(() => {
  complaintStore.fetchAll()
  samplingPointStore.fetchAll()
})
</script>

<style scoped>
.sampling-workspace-page {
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

.workspace-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 20px;
}

.complaint-info {
  margin-top: 16px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.points-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.point-card {
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.point-card:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.point-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.point-no {
  font-weight: 500;
  color: var(--el-color-primary);
}

.point-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.point-address {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}

.point-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
