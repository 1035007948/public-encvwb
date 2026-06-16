<template>
  <div class="reviews">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>审查管理</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待审查" name="submitted">
          <VersionTable :versions="submittedVersions" :loading="loading" @refresh="fetchData" />
        </el-tab-pane>
        <el-tab-pane label="审查中" name="reviewing">
          <VersionTable :versions="reviewingVersions" :loading="loading" @refresh="fetchData" />
        </el-tab-pane>
        <el-tab-pane label="待审批" name="reviewed">
          <VersionTable :versions="reviewedVersions" :loading="loading" @refresh="fetchData" />
        </el-tab-pane>
        <el-tab-pane label="全部" name="all">
          <VersionTable :versions="allVersions" :loading="loading" @refresh="fetchData" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import VersionTable from '../components/VersionTable.vue'

const activeTab = ref('submitted')
const loading = ref(false)
const submittedVersions = ref([])
const reviewingVersions = ref([])
const reviewedVersions = ref([])
const allVersions = ref([])

const fetchData = async () => {
  loading.value = true
  try {
    // 获取所有图纸
    const { data: drawingsData } = await axios.get('/api/drawings', { params: { page_size: 1000 } })
    const drawings = drawingsData.data || []

    // 收集所有版本
    const allVersionsList = []
    for (const drawing of drawings) {
      try {
        const { data: versions } = await axios.get(`/api/drawings/${drawing.id}/versions`)
        for (const v of versions) {
          allVersionsList.push({ ...v, drawing })
        }
      } catch (e) { /* ignore */ }
    }

    // 按状态分类
    submittedVersions.value = allVersionsList.filter(v => v.status === 'submitted')
    reviewingVersions.value = allVersionsList.filter(v => v.status === 'reviewing')
    reviewedVersions.value = allVersionsList.filter(v => v.status === 'reviewed')
    allVersions.value = allVersionsList
  } catch (error) {
    console.error('Failed to fetch data:', error)
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.reviews .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
