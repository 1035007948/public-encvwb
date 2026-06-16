<template>
  <div class="statistics">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header><span>系统统计概览</span></template>
          <el-row :gutter="20">
            <el-col :span="6">
              <el-statistic title="总项目数" :value="stats.total_projects || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="总图纸数" :value="stats.total_drawings || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="总版本数" :value="stats.total_versions || 0" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="总意见数" :value="stats.total_comments || 0" />
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header><span>版本状态分布</span></template>
          <div ref="statusChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><span>专业统计</span></template>
          <div ref="disciplineChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import axios from 'axios'

const stats = ref({})
const statusChartRef = ref()
const disciplineChartRef = ref()
let statusChart = null
let disciplineChart = null

const fetchData = async () => {
  try {
    const { data } = await axios.get('/api/dashboard/stats')
    stats.value = data
    
    if (statusChart) {
      statusChart.setOption({
        tooltip: { trigger: 'item' },
        legend: { bottom: '5%', left: 'center' },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
          data: [
            { value: data.pending_review || 0, name: '待审查', itemStyle: { color: '#E6A23C' } },
            { value: data.reviewing || 0, name: '审查中', itemStyle: { color: '#409EFF' } },
            { value: data.approved || 0, name: '已通过', itemStyle: { color: '#67C23A' } },
            { value: data.rejected || 0, name: '已驳回', itemStyle: { color: '#F56C6C' } }
          ]
        }]
      })
    }
    
    if (disciplineChart && data.discipline_stats) {
      disciplineChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: data.discipline_stats.map(d => d.discipline_name) },
        yAxis: { type: 'value' },
        series: [{
          data: data.discipline_stats.map(d => d.drawing_count),
          type: 'bar',
          itemStyle: { color: '#409EFF' }
        }]
      })
    }
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  }
}

onMounted(() => {
  nextTick(() => {
    if (statusChartRef.value) {
      statusChart = echarts.init(statusChartRef.value)
    }
    if (disciplineChartRef.value) {
      disciplineChart = echarts.init(disciplineChartRef.value)
    }
    fetchData()
  })
})

onUnmounted(() => {
  statusChart?.dispose()
  disciplineChart?.dispose()
})
</script>

<style scoped>
.statistics .el-card { margin-bottom: 20px; }
</style>
