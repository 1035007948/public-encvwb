<template>
  <div class="drawing-detail">
    <el-page-header @back="goBack" :title="drawing?.name || '图纸详情'" />
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>图纸信息</span>
              <el-button type="primary" @click="handleEdit">编辑</el-button>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="图纸编号">{{ drawing?.code }}</el-descriptions-item>
            <el-descriptions-item label="图纸名称">{{ drawing?.name }}</el-descriptions-item>
            <el-descriptions-item label="所属项目">{{ drawing?.project?.name }}</el-descriptions-item>
            <el-descriptions-item label="专业">{{ drawing?.discipline?.name }}</el-descriptions-item>
            <el-descriptions-item label="当前版本">
              <el-tag v-if="drawing?.current_ver">{{ drawing.current_ver.version_no }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(drawing?.current_ver?.status)">{{ getStatusText(drawing?.current_ver?.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="图纸说明" :span="2">{{ drawing?.description || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>版本历史</span>
              <el-button type="primary" @click="handleCreateVersion">创建新版本</el-button>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="version in versions"
              :key="version.id"
              :type="version.id === drawing?.current_ver_id ? 'primary' : ''"
              :timestamp="formatDate(version.created_at)"
            >
              <div style="display: flex; align-items: center; gap: 12px;">
                <span style="font-weight: bold;">{{ version.version_no }}</span>
                <el-tag :type="getStatusType(version.status)" size="small">{{ getStatusText(version.status) }}</el-tag>
                <el-button link type="primary" @click="handleViewVersion(version)">查看详情</el-button>
              </div>
              <div v-if="version.changes" style="margin-top: 8px; color: #666; font-size: 13px;">
                变更：{{ version.changes }}
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <template #header><span>快捷操作</span></template>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <el-button v-if="currentVersion?.status === 'draft'" type="primary" @click="handleSubmit">提交审查</el-button>
            <el-button v-if="currentVersion?.status === 'submitted'" type="primary" @click="handleStartReview">开始审查</el-button>
            <el-button v-if="currentVersion?.status === 'reviewing'" type="success" @click="handleReview">完成审查</el-button>
            <el-button v-if="currentVersion?.status === 'reviewed'" type="success" @click="handleApprove">审批通过</el-button>
            <el-button @click="handleViewVersion(currentVersion)">查看当前版本</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" title="编辑图纸" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="图纸编号"><el-input v-model="form.code" /></el-form-item>
        <el-form-item label="图纸名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="图纸说明"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="versionDialogVisible" title="创建新版本" width="500px">
      <el-form :model="versionForm" label-width="100px">
        <el-form-item label="变更说明">
          <el-input v-model="versionForm.changes" type="textarea" :rows="4" placeholder="请输入版本变更说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="versionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCreateVersion">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const drawingId = route.params.id

const drawing = ref(null)
const versions = ref([])
const dialogVisible = ref(false)
const versionDialogVisible = ref(false)
const form = ref({})
const versionForm = ref({ changes: '' })

const currentVersion = computed(() => drawing.value?.current_ver)

const fetchData = async () => {
  try {
    const { data } = await axios.get(`/api/drawings/${drawingId}`)
    drawing.value = data
    form.value = { code: data.code, name: data.name, description: data.description }
    
    const { data: versionsData } = await axios.get(`/api/drawings/${drawingId}/versions`)
    versions.value = versionsData
  } catch (error) {
    ElMessage.error('获取数据失败')
  }
}

const goBack = () => router.back()
const handleEdit = () => { dialogVisible.value = true }
const handleSubmit = async () => {
  try {
    await axios.put(`/api/drawings/${drawingId}`, form.value)
    ElMessage.success('更新成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

const handleCreateVersion = () => {
  versionForm.value.changes = ''
  versionDialogVisible.value = true
}

const submitCreateVersion = async () => {
  try {
    await axios.post(`/api/drawings/${drawingId}/versions`, versionForm.value)
    ElMessage.success('创建成功')
    versionDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('创建失败')
  }
}

const handleViewVersion = (version) => {
  if (version) router.push(`/versions/${version.id}`)
}

const handleSubmitVersion = async () => {
  try {
    await axios.post(`/api/versions/${currentVersion.value.id}/submit`)
    ElMessage.success('提交成功')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '提交失败')
  }
}

const handleStartReview = async () => {
  try {
    await axios.post(`/api/versions/${currentVersion.value.id}/start-review`)
    ElMessage.success('开始审查')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleReview = () => router.push(`/versions/${currentVersion.value.id}`)
const handleApprove = async () => {
  try {
    await axios.post(`/api/versions/${currentVersion.value.id}/approve`)
    ElMessage.success('审批通过')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '审批失败')
  }
}

const getStatusType = (status) => {
  const types = { draft: 'info', submitted: 'warning', reviewing: 'primary', reviewed: 'success', approved: 'success', rejected: 'danger' }
  return types[status] || 'info'
}
const getStatusText = (status) => {
  const texts = { draft: '草稿', submitted: '待审查', reviewing: '审查中', reviewed: '已审查', approved: '已通过', rejected: '已驳回' }
  return texts[status] || status
}
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'

onMounted(fetchData)
</script>

<style scoped>
.drawing-detail .card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
