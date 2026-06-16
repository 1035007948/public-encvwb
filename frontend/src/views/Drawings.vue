<template>
  <div class="drawings">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>图纸管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新建图纸
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="项目">
          <el-select v-model="searchForm.project_id" placeholder="全部项目" clearable style="width: 180px">
            <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业">
          <el-select v-model="searchForm.discipline_id" placeholder="全部专业" clearable style="width: 140px">
            <el-option v-for="d in disciplines" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="图纸名称/编号" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column type="index" width="50" />
        <el-table-column prop="code" label="图纸编号" width="140" />
        <el-table-column prop="name" label="图纸名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="project" label="所属项目" min-width="150">
          <template #default="{ row }">{{ row.project?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="discipline" label="专业" width="100">
          <template #default="{ row }">{{ row.discipline?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="current_version" label="当前版本" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.current_ver" size="small">{{ row.current_ver.version_no }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.current_ver?.status)" size="small">
              {{ getStatusText(row.current_ver?.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">查看</el-button>
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="所属项目" prop="project_id">
          <el-select v-model="form.project_id" placeholder="请选择项目" style="width: 100%">
            <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业分类" prop="discipline_id">
          <el-select v-model="form.discipline_id" placeholder="请选择专业" style="width: 100%">
            <el-option v-for="d in disciplines" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="图纸编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入图纸编号" />
        </el-form-item>
        <el-form-item label="图纸名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入图纸名称" />
        </el-form-item>
        <el-form-item label="图纸说明">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入图纸说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const loading = ref(false)
const tableData = ref([])
const projects = ref([])
const disciplines = ref([])

const searchForm = reactive({ project_id: '', discipline_id: '', keyword: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const dialogVisible = ref(false)
const dialogTitle = ref('')
const submitLoading = ref(false)
const formRef = ref()
const form = reactive({ id: '', project_id: '', discipline_id: '', code: '', name: '', description: '' })
const rules = {
  project_id: [{ required: true, message: '请选择项目', trigger: 'change' }],
  discipline_id: [{ required: true, message: '请选择专业', trigger: 'change' }],
  code: [{ required: true, message: '请输入图纸编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入图纸名称', trigger: 'blur' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const { data } = await axios.get('/api/drawings', {
      params: { page: pagination.page, page_size: pagination.pageSize, ...searchForm }
    })
    tableData.value = data.data
    pagination.total = data.total
  } catch (error) { ElMessage.error('获取数据失败') }
  finally { loading.value = false }
}

const fetchProjects = async () => {
  const { data } = await axios.get('/api/projects', { params: { page_size: 100 } })
  projects.value = data.data
}

const fetchDisciplines = async () => {
  const { data } = await axios.get('/api/disciplines')
  disciplines.value = data
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => {
  searchForm.project_id = ''; searchForm.discipline_id = ''; searchForm.keyword = ''
  pagination.page = 1; fetchData()
}
const handleSizeChange = (val) => { pagination.pageSize = val; fetchData() }
const handleCurrentChange = (val) => { pagination.page = val; fetchData() }

const handleAdd = () => {
  dialogTitle.value = '新建图纸'
  form.id = ''; form.project_id = ''; form.discipline_id = ''; form.code = ''; form.name = ''; form.description = ''
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑图纸'
  form.id = row.id; form.project_id = row.project_id; form.discipline_id = row.discipline_id
  form.code = row.code; form.name = row.name; form.description = row.description
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitLoading.value = true
    if (form.id) {
      await axios.put(`/api/drawings/${form.id}`, form)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/drawings', form)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) { ElMessage.error(error.response?.data?.error || '操作失败') }
  finally { submitLoading.value = false }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该图纸吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(async () => {
      await axios.delete(`/api/drawings/${row.id}`)
      ElMessage.success('删除成功')
      fetchData()
    })
}

const handleView = (row) => { router.push(`/drawings/${row.id}`) }

const getStatusType = (status) => {
  const types = { draft: 'info', submitted: 'warning', reviewing: 'primary', reviewed: 'success', approved: 'success', rejected: 'danger' }
  return types[status] || 'info'
}
const getStatusText = (status) => {
  const texts = { draft: '草稿', submitted: '待审查', reviewing: '审查中', reviewed: '已审查', approved: '已通过', rejected: '已驳回' }
  return texts[status] || status
}

onMounted(() => { fetchData(); fetchProjects(); fetchDisciplines() })
</script>

<style scoped>
.drawings .card-header { display: flex; justify-content: space-between; align-items: center; }
.drawings .search-form { margin-bottom: 20px; }
.drawings .pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
