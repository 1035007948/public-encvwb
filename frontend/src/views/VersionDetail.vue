<template>
  <div class="version-detail">
    <el-page-header @back="goBack" :title="`版本详情 - ${version?.version_no || ''}`" />
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>版本信息</span>
              <div>
                <el-tag :type="getStatusType(version?.status)" size="large">{{ getStatusText(version?.status) }}</el-tag>
              </div>
            </div>
          </template>
          
          <el-descriptions :column="2" border>
            <el-descriptions-item label="图纸编号">{{ version?.drawing?.code }}</el-descriptions-item>
            <el-descriptions-item label="图纸名称">{{ version?.drawing?.name }}</el-descriptions-item>
            <el-descriptions-item label="所属项目">{{ version?.drawing?.project?.name }}</el-descriptions-item>
            <el-descriptions-item label="版本号">{{ version?.version_no }}</el-descriptions-item>
            <el-descriptions-item label="提交人">{{ version?.submitter?.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="提交时间">{{ formatDate(version?.submitted_at) }}</el-descriptions-item>
            <el-descriptions-item label="审查人">{{ version?.reviewer?.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="审查时间">{{ formatDate(version?.reviewed_at) }}</el-descriptions-item>
            <el-descriptions-item label="审批人">{{ version?.approver?.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="审批时间">{{ formatDate(version?.approved_at) }}</el-descriptions-item>
            <el-descriptions-item label="变更说明" :span="2">{{ version?.changes || '-' }}</el-descriptions-item>
          </el-descriptions>

          <div style="margin-top: 20px;">
            <el-button v-if="version?.status === 'draft'" type="primary" @click="handleSubmit">提交审查</el-button>
            <el-button v-if="version?.status === 'submitted'" type="primary" @click="handleStartReview">开始审查</el-button>
            <el-button v-if="version?.status === 'reviewing'" type="success" @click="handleReview">完成审查</el-button>
            <el-button v-if="version?.status === 'reviewed'" type="success" @click="handleApprove">审批通过</el-button>
            <el-button @click="showNewVersionDialog = true">创建新版本</el-button>
          </div>
        </el-card>

        <!-- 审查意见 -->
        <el-card style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span>审查意见</span>
              <el-button type="primary" size="small" @click="showCommentDialog = true">添加意见</el-button>
            </div>
          </template>
          
          <div v-if="comments.length === 0" class="empty-text">暂无审查意见</div>
          <div v-else class="comment-list">
            <div v-for="comment in comments" :key="comment.id" class="comment-item">
              <div class="comment-header">
                <span class="comment-author">{{ comment.author?.name }}</span>
                <el-tag :type="getCommentType(comment.type)" size="small">{{ getCommentTypeText(comment.type) }}</el-tag>
                <el-tag :type="comment.status === 'open' ? 'danger' : 'success'" size="small">{{ comment.status === 'open' ? '待解决' : '已解决' }}</el-tag>
                <span class="comment-time">{{ formatDate(comment.created_at) }}</span>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
              <div class="comment-actions">
                <el-button v-if="comment.status === 'open'" link type="primary" @click="handleResolveComment(comment)">标记解决</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <!-- 版本历史 -->
        <el-card>
          <template #header>
            <span>版本历史</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="v in versions"
              :key="v.id"
              :type="v.id === version?.id ? 'primary' : ''"
              :timestamp="formatDate(v.created_at)"
            >
              {{ v.version_no }}
              <el-tag :type="getStatusType(v.status)" size="small" style="margin-left: 8px;">{{ getStatusText(v.status) }}</el-tag>
            </el-timeline-item>
          </el-timeline>
        </el-card>

        <!-- 审查日志 -->
        <el-card style="margin-top: 20px;">
          <template #header>
            <span>审查日志</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="log in logs"
              :key="log.id"
              :timestamp="formatDate(log.created_at)"
            >
              {{ log.remark }}
              <div style="font-size: 12px; color: #909399;">{{ log.operator?.name }}</div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加意见对话框 -->
    <el-dialog v-model="showCommentDialog" title="添加审查意见" width="500px">
      <el-form :model="commentForm" label-width="80px">
        <el-form-item label="意见类型">
          <el-select v-model="commentForm.type" style="width: 100%">
            <el-option label="一般" value="general" />
            <el-option label="主要" value="major" />
            <el-option label="次要" value="minor" />
            <el-option label="严重" value="critical" />
          </el-select>
        </el-form-item>
        <el-form-item label="意见内容">
          <el-input v-model="commentForm.content" type="textarea" :rows="4" placeholder="请输入审查意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCommentDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAddComment" :loading="commentLoading">确定</el-button>
      </template>
    </el-dialog>

    <!-- 创建新版本对话框 -->
    <el-dialog v-model="showNewVersionDialog" title="创建新版本" width="500px">
      <el-form :model="newVersionForm" label-width="100px">
        <el-form-item label="变更说明">
          <el-input v-model="newVersionForm.changes" type="textarea" :rows="4" placeholder="请输入版本变更说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showNewVersionDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreateVersion" :loading="createVersionLoading">确定</el-button>
      </template>
    </el-dialog>

    <!-- 审查对话框 -->
    <el-dialog v-model="reviewDialogVisible" title="完成审查" width="400px">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="审查结果">
          <el-radio-group v-model="reviewForm.result">
            <el-radio label="pass">通过</el-radio>
            <el-radio label="reject">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" v-if="reviewForm.result === 'reject'">
          <el-input v-model="reviewForm.remark" type="textarea" :rows="3" placeholder="请输入驳回原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReview" :loading="reviewLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const versionId = route.params.versionId

const version = ref(null)
const versions = ref([])
const comments = ref([])
const logs = ref([])

const showCommentDialog = ref(false)
const commentLoading = ref(false)
const commentForm = ref({ type: 'general', content: '' })

const showNewVersionDialog = ref(false)
const createVersionLoading = ref(false)
const newVersionForm = ref({ changes: '' })

const reviewDialogVisible = ref(false)
const reviewLoading = ref(false)
const reviewForm = ref({ result: 'pass', remark: '' })

const fetchData = async () => {
  try {
    const { data } = await axios.get(`/api/versions/${versionId}`)
    version.value = data
    
    // 获取图纸的所有版本
    const { data: versionsData } = await axios.get(`/api/drawings/${data.drawing_id}/versions`)
    versions.value = versionsData
    
    // 获取审查意见
    const { data: commentsData } = await axios.get('/api/comments', { params: { version_id: versionId } })
    comments.value = commentsData
    
    // 获取审查日志
    const { data: logsData } = await axios.get(`/api/versions/${versionId}/logs`)
    logs.value = logsData
  } catch (error) {
    ElMessage.error('获取数据失败')
  }
}

const goBack = () => router.back()

const getStatusType = (status) => {
  const types = { draft: 'info', submitted: 'warning', reviewing: 'primary', reviewed: 'success', approved: 'success', rejected: 'danger' }
  return types[status] || 'info'
}
const getStatusText = (status) => {
  const texts = { draft: '草稿', submitted: '待审查', reviewing: '审查中', reviewed: '已审查', approved: '已通过', rejected: '已驳回' }
  return texts[status] || status
}
const getCommentType = (type) => {
  const types = { general: 'info', major: 'warning', minor: '', critical: 'danger' }
  return types[type] || 'info'
}
const getCommentTypeText = (type) => {
  const texts = { general: '一般', major: '主要', minor: '次要', critical: '严重' }
  return texts[type] || type
}
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'

const handleSubmit = async () => {
  try {
    await axios.post(`/api/versions/${versionId}/submit`)
    ElMessage.success('提交成功')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '提交失败')
  }
}

const handleStartReview = async () => {
  try {
    await axios.post(`/api/versions/${versionId}/start-review`)
    ElMessage.success('开始审查')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleReview = () => {
  reviewForm.value = { result: 'pass', remark: '' }
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  try {
    reviewLoading.value = true
    await axios.post(`/api/versions/${versionId}/review`, reviewForm.value)
    ElMessage.success(reviewForm.value.result === 'pass' ? '审查通过' : '已驳回')
    reviewDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  } finally {
    reviewLoading.value = false
  }
}

const handleApprove = async () => {
  try {
    await axios.post(`/api/versions/${versionId}/approve`)
    ElMessage.success('审批通过')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '审批失败')
  }
}

const handleAddComment = async () => {
  try {
    commentLoading.value = true
    await axios.post('/api/comments', {
      version_id: versionId,
      type: commentForm.value.type,
      content: commentForm.value.content
    })
    ElMessage.success('添加成功')
    showCommentDialog.value = false
    commentForm.value = { type: 'general', content: '' }
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '添加失败')
  } finally {
    commentLoading.value = false
  }
}

const handleResolveComment = async (comment) => {
  try {
    await axios.post(`/api/comments/${comment.id}/resolve`)
    ElMessage.success('已标记解决')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleCreateVersion = async () => {
  try {
    createVersionLoading.value = true
    await axios.post(`/api/drawings/${version.value.drawing_id}/versions`, {
      changes: newVersionForm.value.changes
    })
    ElMessage.success('创建成功')
    showNewVersionDialog.value = false
    newVersionForm.value.changes = ''
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '创建失败')
  } finally {
    createVersionLoading.value = false
  }
}

onMounted(fetchData)
</script>

<style scoped>
.version-detail .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.empty-text {
  text-align: center;
  color: #909399;
  padding: 40px 0;
}

.comment-list {
  .comment-item {
    padding: 16px;
    border-bottom: 1px solid #ebeef5;
    &:last-child { border-bottom: none; }
  }
  
  .comment-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  
  .comment-author {
    font-weight: bold;
    color: #303133;
  }
  
  .comment-time {
    margin-left: auto;
    font-size: 12px;
    color: #909399;
  }
  
  .comment-content {
    color: #606266;
    line-height: 1.6;
    padding: 8px 0;
  }
  
  .comment-actions {
    margin-top: 8px;
  }
}
</style>
