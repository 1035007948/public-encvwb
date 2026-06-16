<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF;">
              <el-icon size="32"><Folder /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.total_projects || 0 }}</div>
              <div class="stat-label">总项目数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A;">
              <el-icon size="32"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.total_drawings || 0 }}</div>
              <div class="stat-label">总图纸数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C;">
              <el-icon size="32"><View /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pending_review || 0 }}</div>
              <div class="stat-label">待审查</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C;">
              <el-icon size="32"><ChatDotRound /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.open_comments || 0 }}</div>
              <div class="stat-label">待处理意见</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>版本状态分布</span>
            </div>
          </template>
          <div ref="statusChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>各专业图纸数量</span>
            </div>
          </template>
          <div ref="disciplineChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近活动 -->
    <el-row :gutter="20" class="activity-row">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>系统概览</span>
            </div>
          </template>
          <el-descriptions :column="4" border>
            <el-descriptions-item label="活跃项目">{{ stats.active_projects || 0 }}</el-descriptions-item>
            <el-descriptions-item label="总版本数">{{ stats.total_versions || 0 }}</el-descriptions-item>
            <el-descriptions-item label="审查中">{{ stats.reviewing || 0 }}</el-descriptions-item>
            <el-descriptions-item label="已通过">{{ stats.approved || 0 }}</el-descriptions-item>
            <el-descriptions-item label="总意见数">{{ stats.total_comments || 0 }}</el-descriptions-item>
            <el-descriptions-item label="已解决">{{ stats.resolved_comments || 0 }}</el-descriptions-item>
            <el-descriptions-item label="驳回数">{{ stats.rejected || 0 }}</el-descriptions-item>
            <el-descriptions-item label="意见解决率">
              {{ stats.total_comments ? Math.round((stats.resolved_comments / stats.total_comments) * 100) : 0 }}%
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import axios from 'axios'
import { Folder, Document, View, ChatDotRound } from '@element-plus/icons-vue'

const stats = ref({})
const statusChartRef = ref()
const disciplineChartRef = ref()
let statusChart = null
let disciplineChart = null

const fetchStats = async () => {
  try {
    const { data } = await axios.get('/api/dashboard/stats')
    stats.value = data
    updateCharts()
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  }
}

const initCharts = () => {
  if (statusChartRef.value) {
    statusChart = echarts.init(statusChartRef.value)
  }
  if (disciplineChartRef.value) {
    disciplineChart = echarts.init(disciplineChartRef.value)
  }
}

const updateCharts = () => {
  if (statusChart) {
    statusChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: '5%', left: 'center' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: { show: false },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: stats.value.draft || 0, name: '草稿', itemStyle: { color: '#909399' } },
          { value: stats.value.submitted || 0, name: '待审查', itemStyle: { color: '#E6A23C' } },
          { value: stats.value.reviewing || 0, name: '审查中', itemStyle: { color: '#409EFF' } },
          { value: stats.value.reviewed || 0, name: '已审查', itemStyle: { color: '#67C23A' } },
          { value: stats.value.approved || 0, name: '已通过', itemStyle: { color: '#52c41a' } },
          { value: stats.value.rejected || 0, name: '已驳回', itemStyle: { color: '#F56C6C' } }
        ]
      }]
    })
  }

  if (disciplineChart && stats.value.discipline_stats) {
    const disciplineData = stats.value.discipline_stats
    disciplineChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: disciplineData.map(d => d.discipline_name) },
      yAxis: { type: 'value' },
      series: [{
        data: disciplineData.map(d => d.drawing_count),
        type: 'bar',
        itemStyle: { color: '#409EFF', borderRadius: [4, 4, 0, 0] },
        barWidth: '50%'
      }]
    })
  }
}

const handleResize = () => {
  statusChart?.resize()
  disciplineChart?.resize()
}

onMounted(() => {
  nextTick(() => {
    initCharts()
    fetchStats()
  })
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  statusChart?.dispose()
  disciplineChart?.dispose()
})
</script>

<style scoped>
.dashboard {
  padding-bottom: 20px;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  .stat-content {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .stat-icon {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
  }

  .stat-value {
    font-size: 28px;
    font-weight: bold;
    color: #303133;
  }

  .stat-label {
    font-size: 14px;
    color: #909399;
    margin-top: 4px;
  }
}

.chart-row {
  margin-bottom: 20px;
}

.chart-card {
  .chart-container {
    height: 300px;
  }
}

.card-header {
  font-weight: bold;
  color: #303133;
}
</style>
