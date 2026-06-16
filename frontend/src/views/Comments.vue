<template>
  <div class="comments">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>意见管理</span>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 140px">
            <el-option label="待解决" value="open" />
            <el-option label="已解决" value="resolved" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 140px">
            <el-option label="一般" value="general" />
            <el-option label="主要" value="major" />
            <el-option label="次要" value="minor" />
            <el-option label="严重" value="critical" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column type="index" width="50" />
        <el-table-column prop="content" label="意见内容" min-width="250" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="getTypeType(row.type)" size="small">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 'open' ? 'danger' : 'success'" size="small">
              {{ row.status === 'open' ? '待解决' : '已解决' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="author" label="提出人" width="100">
          <template #default="{ row }">{{ row.author?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="提出时间" width="160">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'open'" link type="primary" @click="handleResolve(row)">解决</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'
import dayjs from 'dayjs'

const loading = ref(false)
const tableData = ref([])

const searchForm = reactive({ status: '', type: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const { data } = await axios.get('/api/comments', {
      params: { page: pagination.page, page_size: pagination.pageSize, ...searchForm }
    })
    tableData.value = data.data || []
    pagination.total = data.total || 0
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.status = ''; searchForm.type = ''; pagination.page = 1; fetchData() }
const handleSizeChange = (val) => { pagination.pageSize = val; fetchData() }
const handleCurrentChange = (val) => { pagination.page = val; fetchData() }

const getTypeType = (type) => {
  const types = { general: 'info', major: 'warning', minor: '', critical: 'danger' }
  return types[type] || 'info'
}
const getTypeText = (type) => {
  const texts = { general: '一般', major: '主要', minor: '次要', critical: '严重' }
  return texts[type] || type
}
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'

const handleResolve = async (row) => {
  try {
    await axios.post(`/api/comments/${row.id}/resolve`)
    ElMessage.success('已标记解决')
    fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该意见吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(async () => {
      await axios.delete(`/api/comments/${row.id}`)
      ElMessage.success('删除成功')
      fetchData()
    })
}

onMounted(fetchData)
</script>

<style scoped>
.comments .card-header { display: flex; justify-content: space-between; align-items: center; }
.comments .search-form { margin-bottom: 20px; }
.comments .pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
