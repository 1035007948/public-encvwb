<template>
  <div class="project-detail">
    <el-page-header @back="goBack" :title="project?.name || '项目详情'" />
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>项目信息</span>
              <el-button type="primary" @click="handleEdit">编辑</el-button>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="项目编号">{{ project?.code }}</el-descriptions-item>
            <el-descriptions-item label="项目名称">{{ project?.name }}</el-descriptions-item>
            <el-descriptions-item label="项目地址">{{ project?.address || '-' }}</el-descriptions-item>
            <el-descriptions-item label="项目负责人">{{ project?.manager?.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="建设单位">{{ project?.client || '-' }}</el-descriptions-item>
            <el-descriptions-item label="设计单位">{{ project?.designer || '-' }}</el-descriptions-item>
            <el-descriptions-item label="项目描述" :span="2">{{ project?.description || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>项目图纸</span>
              <el-button type="primary" @click="handleAddDrawing">添加图纸</el-button>
            </div>
          </template>
          <el-table :data="drawings" stripe>
            <el-table-column prop="code" label="图纸编号" />
            <el-table-column prop="name" label="图纸名称" />
            <el-table-column prop="discipline" label="专业">
              <template #default="{ row }">{{ row.discipline?.name }}</template>
            </el-table-column>
            <el-table-column prop="current_ver" label="当前版本">
              <template #default="{ row }">
                <el-tag v-if="row.current_ver" size="small">{{ row.current_ver.version_no }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewDrawing(row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <template #header><span>项目统计</span></template>
          <el-statistic title="总图纸数" :value="stats?.total_drawings || 0" />
          <el-statistic title="已通过" :value="stats?.approved || 0" style="margin-top: 20px;" />
          <el-statistic title="待处理意见" :value="stats?.open_comments || 0" style="margin-top: 20px;" />
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" title="编辑项目" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="项目编号"><el-input v-model="form.code" /></el-form-item>
        <el-form-item label="项目名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="项目地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="建设单位"><el-input v-model="form.client" /></el-form-item>
        <el-form-item label="设计单位"><el-input v-model="form.designer" /></el-form-item>
        <el-form-item label="项目描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const projectId = route.params.id

const project = ref(null)
const drawings = ref([])
const stats = ref(null)
const dialogVisible = ref(false)
const form = ref({})

const fetchData = async () => {
  try {
    const { data } = await axios.get(`/api/projects/${projectId}`)
    project.value = data
    form.value = { ...data }
    
    const { data: drawingsData } = await axios.get('/api/drawings', { params: { project_id: projectId } })
    drawings.value = drawingsData.data
    
    const { data: statsData } = await axios.get(`/api/projects/${projectId}/stats`)
    stats.value = statsData
  } catch (error) {
    ElMessage.error('获取数据失败')
  }
}

const goBack = () => router.back()
const handleEdit = () => { dialogVisible.value = true }
const handleSubmit = async () => {
  try {
    await axios.put(`/api/projects/${projectId}`, form.value)
    ElMessage.success('更新成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('更新失败')
  }
}
const handleAddDrawing = () => router.push('/drawings')
const handleViewDrawing = (row) => router.push(`/drawings/${row.id}`)

onMounted(fetchData)
</script>

<style scoped>
.project-detail .card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
