<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h2>工作台概览</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreateComplaint">
          <el-icon><Plus /></el-icon>
          新建投诉单
        </el-button>
        <el-button @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="metrics-grid">
      <MetricCard
        label="投诉单总数"
        :value="metrics.totalComplaints"
        :icon="Document"
        icon-color="#409eff"
      />
      <MetricCard
        label="待处理投诉"
        :value="metrics.pendingComplaints"
        :icon="Clock"
        icon-color="#e6a23c"
      />
      <MetricCard
        label="已完成投诉"
        :value="metrics.completedComplaints"
        :icon="CircleCheck"
        icon-color="#67c23a"
      />
      <MetricCard
        label="采样点位数"
        :value="metrics.totalSamplingPoints"
        :icon="Location"
        icon-color="#909399"
      />
      <MetricCard
        label="证据完整度"
        :value="metrics.evidenceCompleteness * 100"
        unit="%"
        :icon="Folder"
        icon-color="#409eff"
        :precision="1"
      />
      <MetricCard
        label="整改闭环率"
        :value="metrics.rectificationCloseRate * 100"
        unit="%"
        :icon="Finished"
        icon-color="#67c23a"
        :precision="1"
      />
      <MetricCard
        label="复测通过率"
        :value="metrics.retestPassRate * 100"
        unit="%"
        :icon="TrendCharts"
        icon-color="#67c23a"
        :precision="1"
      />
      <MetricCard
        label="异常事件数"
        :value="metrics.anomalyCount"
        :icon="Warning"
        icon-color="#f56c6c"
      >
        <template #footer>
          <span v-if="metrics.criticalAnomalyCount > 0" class="critical-warning">
            紧急: {{ metrics.criticalAnomalyCount }}
          </span>
        </template>
      </MetricCard>
    </div>

    <div class="content-grid">
      <el-card class="recent-complaints">
        <template #header>
          <div class="card-header">
            <span>最近投诉单</span>
            <el-button text @click="router.push('/complaints')">
              查看全部
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>
        <el-table :data="recentComplaints" size="small">
          <el-table-column prop="complaintNo" label="编号" width="140" />
          <el-table-column prop="complaintName" label="名称" min-width="200" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <StatusBadge :status="row.status" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="80">
            <template #default="{ row }">
              <el-tag :type="getPriorityType(row.priority)" size="small">
                {{ PRIORITY_LABELS[row.priority] }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-card class="anomaly-queue">
        <template #header>
          <div class="card-header">
            <span>异常队列</span>
            <el-button text @click="router.push('/anomalies')">
              查看全部
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>
        <el-table :data="pendingAnomalies" size="small">
          <el-table-column prop="anomalyNo" label="编号" width="140" />
          <el-table-column prop="anomalyName" label="异常类型" min-width="150" />
          <el-table-column label="严重程度" width="100">
            <template #default="{ row }">
              <el-tag :type="getSeverityType(row.severity)" size="small">
                {{ row.severity }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        </el-table>
      </el-card>
    </div>

    <div class="charts-section">
      <ChartWidget
        title="投诉状态分布"
        :data="statusChartData"
        x-axis-field="name"
        y-axis-field="value"
        :height="300"
        default-type="pie"
      />
      <ChartWidget
        title="优先级分布"
        :data="priorityChartData"
        x-axis-field="name"
        y-axis-field="value"
        :height="300"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Plus,
  Refresh,
  Document,
  Clock,
  CircleCheck,
  Location,
  Folder,
  Finished,
  TrendCharts,
  Warning,
  ArrowRight,
} from '@element-plus/icons-vue'
import { MetricCard, StatusBadge, ChartWidget } from '@/components'
import { useDashboardStore, useComplaintStore, useAnomalyStore } from '@/stores'
import { PRIORITY_LABELS } from '@/types'
import type { Complaint, AnomalyEvent } from '@/types'

const router = useRouter()
const dashboardStore = useDashboardStore()
const complaintStore = useComplaintStore()
const anomalyStore = useAnomalyStore()

const metrics = computed(() => dashboardStore.metrics)
const recentComplaints = computed(() =>
  complaintStore.complaints.slice(0, 5)
)
const pendingAnomalies = computed(() =>
  anomalyStore.anomalies.filter((a) => a.status === 'pending').slice(0, 5)
)

const statusChartData = computed(() => {
  const summary = complaintStore.summary
  return [
    { name: '草稿', value: summary.byStatus.draft },
    { name: '待复核', value: summary.byStatus.pending_review },
    { name: '待补充', value: summary.byStatus.pending_supplement },
    { name: '已确认', value: summary.byStatus.confirmed },
    { name: '已归档', value: summary.byStatus.archived },
    { name: '已驳回', value: summary.byStatus.rejected },
  ]
})

const priorityChartData = computed(() => {
  const summary = complaintStore.summary
  return [
    { name: '低', value: summary.byPriority.low },
    { name: '中', value: summary.byPriority.medium },
    { name: '高', value: summary.byPriority.high },
    { name: '紧急', value: summary.byPriority.critical },
  ]
})

function getPriorityType(priority: string) {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger',
  }
  return typeMap[priority] || 'info'
}

function getSeverityType(severity: string) {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger',
  }
  return typeMap[severity] || 'info'
}

function handleCreateComplaint() {
  router.push('/complaints/create')
}

async function handleRefresh() {
  await Promise.all([
    dashboardStore.fetchMetrics(),
    complaintStore.fetchAll(),
    anomalyStore.fetchAll(),
  ])
}

onMounted(async () => {
  await Promise.all([
    dashboardStore.fetchMetrics(),
    complaintStore.fetchAll(),
    anomalyStore.fetchAll(),
  ])
})
</script>

<style scoped>
.dashboard-page {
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

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.critical-warning {
  color: var(--el-color-danger);
  font-size: 12px;
}

.charts-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
</style>
