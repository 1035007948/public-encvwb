<template>
  <div class="import-export-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="批量导入" name="import">
        <div class="import-section">
          <el-upload
            ref="uploadRef"
            drag
            :auto-upload="false"
            :on-change="handleFileChange"
            accept=".csv,.json"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              拖拽文件到此处或 <em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 CSV 和 JSON 格式文件
              </div>
            </template>
          </el-upload>

          <div v-if="importData.length > 0" class="import-preview">
            <ImportPreviewTable
              :data="importData"
              :field-mappings="fieldMappings"
              :errors="importErrors"
              :warnings="importWarnings"
            />

            <div class="import-actions">
              <el-button @click="handleCancelImport">取消</el-button>
              <el-button type="primary" @click="handleConfirmImport" :disabled="importErrors.length > 0">
                确认导入 ({{ importData.length }} 条)
              </el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="数据导出" name="export">
        <div class="export-section">
          <el-form :model="exportForm" label-width="120px">
            <el-form-item label="导出格式">
              <el-radio-group v-model="exportForm.format">
                <el-radio label="json">JSON</el-radio>
                <el-radio label="csv">CSV</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="导出内容">
              <el-checkbox-group v-model="exportForm.entities">
                <el-checkbox label="complaints">投诉单</el-checkbox>
                <el-checkbox label="samplingPoints">采样点位</el-checkbox>
                <el-checkbox label="noiseReadings">噪声读数</el-checkbox>
                <el-checkbox label="evidences">证据附件</el-checkbox>
                <el-checkbox label="rectifications">整改措施</el-checkbox>
                <el-checkbox label="retests">复测记录</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="日期范围">
              <el-date-picker
                v-model="exportForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>

            <el-form-item label="包含关联">
              <el-switch v-model="exportForm.includeRelations" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleExport">
                <el-icon><Download /></el-icon>
                导出数据
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>

      <el-tab-pane label="数据备份" name="backup">
        <div class="backup-section">
          <el-card>
            <template #header>
              <span>本地数据管理</span>
            </template>

            <div class="backup-actions">
              <el-button type="primary" @click="handleBackup">
                <el-icon><FolderAdd /></el-icon>
                创建备份
              </el-button>
              <el-button @click="handleRestore">
                <el-icon><FolderOpened /></el-icon>
                恢复备份
              </el-button>
              <el-button type="danger" @click="handleReset">
                <el-icon><Delete /></el-icon>
                重置数据
              </el-button>
            </div>

            <el-divider />

            <div class="storage-info">
              <h4>存储信息</h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="存储方式">
                  IndexedDB / localStorage
                </el-descriptions-item>
                <el-descriptions-item label="数据状态">
                  {{ dataStatus }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  UploadFilled,
  Download,
  FolderAdd,
  FolderOpened,
  Delete,
} from '@element-plus/icons-vue'
import { ImportPreviewTable } from '@/components'
import { dataService, complaintService, samplingPointService, noiseReadingService, evidenceService, rectificationService, retestService } from '@/services'
import { parseCSV, parseJSON, exportToJSON, exportToCSV, downloadJSON, downloadCSV } from '@/utils'
import type { FieldMapping, ImportError, ImportWarning } from '@/types'

const activeTab = ref('import')
const uploadRef = ref()

const importData = ref<Record<string, unknown>[]>([])
const importErrors = ref<ImportError[]>([])
const importWarnings = ref<ImportWarning[]>([])

const fieldMappings = ref<FieldMapping[]>([
  { sourceField: 'complaintNo', targetField: 'complaintNo', required: true, description: '投诉编号' },
  { sourceField: 'complaintName', targetField: 'complaintName', required: true, description: '投诉名称' },
  { sourceField: 'complainant', targetField: 'complainant', required: true, description: '投诉人' },
  { sourceField: 'complaintAddress', targetField: 'complaintAddress', required: true, description: '投诉地址' },
  { sourceField: 'enterpriseName', targetField: 'enterpriseName', required: true, description: '企业名称' },
  { sourceField: 'responsiblePerson', targetField: 'responsiblePerson', required: true, description: '负责人' },
])

const exportForm = ref({
  format: 'json' as 'json' | 'csv',
  entities: ['complaints'] as string[],
  dateRange: null as [string, string] | null,
  includeRelations: true,
})

const dataStatus = ref('未初始化')

async function handleFileChange(file: { raw: File; name: string }) {
  const rawFile = file.raw
  if (!rawFile) return

  try {
    const content = await rawFile.text()

    if (file.name.endsWith('.json')) {
      importData.value = parseJSON<Record<string, unknown>[]>(content)
    } else if (file.name.endsWith('.csv')) {
      importData.value = await parseCSV<Record<string, unknown>>(content)
    }

    importErrors.value = []
    importWarnings.value = []

    for (let i = 0; i < importData.value.length; i++) {
      const row = importData.value[i]
      for (const mapping of fieldMappings.value) {
        if (mapping.required && !row[mapping.sourceField]) {
          importErrors.value.push({
            row: i + 2,
            field: mapping.targetField,
            value: row[mapping.sourceField],
            message: `必填字段"${mapping.description}"不能为空`,
          })
        }
      }
    }

    ElMessage.success(`解析成功，共 ${importData.value.length} 条数据`)
  } catch (e) {
    ElMessage.error('文件解析失败')
  }
}

function handleCancelImport() {
  importData.value = []
  importErrors.value = []
  importWarnings.value = []
  uploadRef.value?.clearFiles()
}

async function handleConfirmImport() {
  try {
    for (const row of importData.value) {
      await complaintService.create({
        complaintNo: String(row.complaintNo || ''),
        complaintName: String(row.complaintName || ''),
        complainant: String(row.complainant || ''),
        complaintAddress: String(row.complaintAddress || ''),
        enterpriseName: String(row.enterpriseName || ''),
        responsiblePerson: String(row.responsiblePerson || ''),
        complaintContent: String(row.complaintContent || ''),
        status: 'draft',
      })
    }
    ElMessage.success(`成功导入 ${importData.value.length} 条数据`)
    handleCancelImport()
  } catch (e) {
    ElMessage.error('导入失败')
  }
}

async function handleExport() {
  if (exportForm.value.entities.length === 0) {
    ElMessage.warning('请选择导出内容')
    return
  }

  try {
    const data: Record<string, unknown> = {}

    if (exportForm.value.entities.includes('complaints')) {
      data.complaints = await complaintService.getAll()
    }
    if (exportForm.value.entities.includes('samplingPoints')) {
      data.samplingPoints = await samplingPointService.getAll()
    }
    if (exportForm.value.entities.includes('noiseReadings')) {
      data.noiseReadings = await noiseReadingService.getAll()
    }
    if (exportForm.value.entities.includes('evidences')) {
      data.evidences = await evidenceService.getAll()
    }
    if (exportForm.value.entities.includes('rectifications')) {
      data.rectifications = await rectificationService.getAll()
    }
    if (exportForm.value.entities.includes('retests')) {
      data.retests = await retestService.getAll()
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `noise-archive-export-${timestamp}`

    if (exportForm.value.format === 'json') {
      const content = exportToJSON(data)
      downloadJSON(content, `${filename}.json`)
    } else {
      const content = exportToCSV(data.complaints as Record<string, unknown>[])
      downloadCSV(content, `${filename}.csv`)
    }

    ElMessage.success('导出成功')
  } catch (e) {
    ElMessage.error('导出失败')
  }
}

async function handleBackup() {
  try {
    const data = await dataService.exportAll()
    const content = exportToJSON(data)
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    downloadJSON(content, `noise-archive-backup-${timestamp}.json`)
    ElMessage.success('备份成功')
  } catch (e) {
    ElMessage.error('备份失败')
  }
}

function handleRestore() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    try {
      const content = await file.text()
      const data = parseJSON<Record<string, unknown>>(content)
      await dataService.importAll(data)
      ElMessage.success('恢复成功')
      dataStatus.value = '已恢复'
    } catch {
      ElMessage.error('恢复失败')
    }
  }
  input.click()
}

async function handleReset() {
  try {
    await ElMessageBox.confirm(
      '确定要重置所有本地数据吗？此操作不可恢复！',
      '警告',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' }
    )
    await dataService.resetAll()
    ElMessage.success('数据已重置')
    dataStatus.value = '已重置'
  } catch {
    // cancelled
  }
}

onMounted(async () => {
  const complaints = await complaintService.getAll()
  dataStatus.value = complaints.length > 0 ? `已存储 ${complaints.length} 条投诉单` : '无数据'
})
</script>

<style scoped>
.import-export-page {
  padding: 20px;
}

.import-section,
.export-section,
.backup-section {
  max-width: 800px;
  margin: 20px auto;
}

.import-preview {
  margin-top: 20px;
}

.import-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

.backup-actions {
  display: flex;
  gap: 12px;
}

.storage-info h4 {
  margin: 0 0 12px 0;
}
</style>
