<template>
  <el-table :data="versions" v-loading="loading" stripe>
    <el-table-column type="index" width="50" />
    <el-table-column prop="drawing" label="图纸编号" width="140">
      <template #default="{ row }">{{ row.drawing?.code || '-' }}</template>
    </el-table-column>
    <el-table-column prop="drawing" label="图纸名称" min-width="150">
      <template #default="{ row }">{{ row.drawing?.name || '-' }}</template>
    </el-table-column>
    <el-table-column prop="version_no" label="版本" width="80" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="submitter" label="提交人" width="100">
      <template #default="{ row }">{{ row.submitter?.name || '-' }}</template>
    </el-table-column>
    <el-table-column prop="submitted_at" label="提交时间" width="160">
      <template #default="{ row }">{{ formatDate(row.submitted_at) }}</template>
    </el-table-column>
    <el-table-column label="操作" width="200" fixed="right">
      <template #default="{ row }">
        <el-button v-if="row.status === 'submitted'" link type="primary" @click="handleStartReview(row)">开始审查</el-button>
        <el-button v-if="row.status === 'reviewing'" link type="primary" @click="handleReview(row)">完成审查</el-button>
        <el-button v-if="row.status === 'reviewed'" link type="success" @click="handleApprove(row)">审批通过</el-button>
        <el-button link type="primary" @click="handleView(row)">详情</el-button>
      </template>
    </el-table-column>
  </el-table>

  <!-- 审查对话框 -->
  <el-dialog v-model="reviewDialogVisible" title="完成审查" width="400px">
    <el-form :model="reviewForm" ref="reviewFormRef" label-width="80px">
      <el-form-item label="审查结果" prop="result">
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
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import dayjs from 'dayjs'

const props = defineProps({
  versions: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['refresh'])
const router = useRouter()

const reviewDialogVisible = ref(false)
const reviewLoading = ref(false)
const reviewFormRef = ref()
const reviewForm = reactive({ versionId: '', result: 'pass', remark: '' })

const getStatusType = (status) => {
  const types = { draft: 'info', submitted: 'warning', reviewing: 'primary', reviewed: 'success', approved: 'success', rejected: 'danger' }
  return types[status] || 'info'
}
const getStatusText = (status) => {
  const texts = { draft: '草稿', submitted: '待审查', reviewing: '审查中', reviewed: '已审查', approved: '已通过', rejected: '已驳回' }
  return texts[status] || status
}
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'

const handleStartReview = async (row) => {
  try {
    await axios.post(`/api/versions/${row.id}/start-review`)
    ElMessage.success('已开始审查')
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleReview = (row) => {
  reviewForm.versionId = row.id
  reviewForm.result = 'pass'
  reviewForm.remark = ''
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  try {
    reviewLoading.value = true
    await axios.post(`/api/versions/${reviewForm.versionId}/review`, {
      result: reviewForm.result,
      remark: reviewForm.remark
    })
    ElMessage.success(reviewForm.result === 'pass' ? '审查通过' : '已驳回')
    reviewDialogVisible.value = false
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  } finally {
    reviewLoading.value = false
  }
}

const handleApprove = async (row) => {
  try {
    await axios.post(`/api/versions/${row.id}/approve`)
    ElMessage.success('审批通过')
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleView = (row) => {
  router.push(`/versions/${row.id}`)
}
</script>
