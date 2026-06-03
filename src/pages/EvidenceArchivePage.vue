<template>
  <div class="evidence-archive-page">
    <div class="page-header">
      <h2>归档噪声证据规则沙盒</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleApplyRules">
          <el-icon><Check /></el-icon>
          应用规则
        </el-button>
        <el-button @click="handlePreview">
          <el-icon><View /></el-icon>
          预览结果
        </el-button>
      </div>
    </div>

    <div class="sandbox-layout">
      <div class="rules-panel">
        <el-card>
          <template #header>
            <span>规则配置</span>
          </template>

          <RuleBuilder
            v-model:conditions="ruleConditions"
            rule-name="证据归档规则"
            :available-fields="ruleFields"
          />

          <el-divider />

          <div class="rule-settings">
            <h4>完整度要求</h4>
            <el-form label-width="120px">
              <el-form-item label="最低完整度">
                <el-slider v-model="minCompleteness" :min="0" :max="100" :format-tooltip="(val: number) => `${val}%`" />
              </el-form-item>
              <el-form-item label="必需证据类型">
                <el-checkbox-group v-model="requiredTypes">
                  <el-checkbox label="photo">照片</el-checkbox>
                  <el-checkbox label="video">视频</el-checkbox>
                  <el-checkbox label="audio">音频</el-checkbox>
                  <el-checkbox label="document">文档</el-checkbox>
                  <el-checkbox label="report">报告</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="关键证据数">
                <el-input-number v-model="criticalCount" :min="0" :max="10" />
              </el-form-item>
            </el-form>
          </div>
        </el-card>
      </div>

      <div class="preview-panel">
        <el-card>
          <template #header>
            <div class="panel-header">
              <span>即时预览</span>
              <el-tag :type="previewResult.valid ? 'success' : 'danger'">
                {{ previewResult.valid ? '符合规则' : '不符合规则' }}
              </el-tag>
            </div>
          </template>

          <div class="preview-content">
            <el-select
              v-model="selectedComplaintId"
              placeholder="选择投诉单进行预览"
              filterable
              @change="handlePreviewChange"
            >
              <el-option
                v-for="c in complaints"
                :key="c.id"
                :label="`${c.complaintNo} - ${c.complaintName}`"
                :value="c.id"
              />
            </el-select>

            <div v-if="previewData" class="preview-details">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="投诉编号">
                  {{ previewData.complaintNo }}
                </el-descriptions-item>
                <el-descriptions-item label="证据总数">
                  {{ previewData.evidenceCount }}
                </el-descriptions-item>
                <el-descriptions-item label="完整度">
                  <el-progress
                    :percentage="previewData.completeness * 100"
                    :status="previewData.completeness >= minCompleteness / 100 ? 'success' : 'exception'"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="关键证据">
                  {{ previewData.criticalCount }} / {{ criticalCount }}
                </el-descriptions-item>
              </el-descriptions>

              <div class="evidence-list">
                <h4>证据列表</h4>
                <el-table :data="previewData.evidences" size="small">
                  <el-table-column prop="evidenceNo" label="编号" width="120" />
                  <el-table-column prop="evidenceName" label="名称" min-width="150" />
                  <el-table-column label="类型" width="80">
                    <template #default="{ row }">
                      <el-tag size="small">{{ row.evidenceType }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="关键" width="60">
                    <template #default="{ row }">
                      <el-icon v-if="row.isCritical" color="#f56c6c"><Star /></el-icon>
                    </template>
                  </el-table-column>
                  <el-table-column label="验证状态" width="100">
                    <template #default="{ row }">
                      <el-tag :type="getVerificationType(row.verificationStatus)" size="small">
                        {{ row.verificationStatus }}
                      </el-tag>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <el-dialog v-model="showResultDialog" title="规则应用结果" width="600px">
      <el-table :data="applyResults" max-height="400">
        <el-table-column prop="complaintNo" label="投诉编号" width="150" />
        <el-table-column label="结果" width="100">
          <template #default="{ row }">
            <el-tag :type="row.valid ? 'success' : 'danger'">
              {{ row.valid ? '通过' : '不通过' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="说明" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Check, View, Star } from '@element-plus/icons-vue'
import { RuleBuilder } from '@/components'
import { useComplaintStore, useEvidenceStore } from '@/stores'
import { complaintService, evidenceService } from '@/services'
import type { RuleCondition, Complaint, EvidenceAttachment } from '@/types'

const complaintStore = useComplaintStore()
const evidenceStore = useEvidenceStore()

const complaints = computed(() => complaintStore.complaints)

const ruleConditions = ref<RuleCondition[]>([])
const ruleFields = [
  { label: '投诉等级', value: 'complaintLevel' },
  { label: '状态', value: 'status' },
  { label: '证据完整度', value: 'evidenceCompleteness' },
]
const minCompleteness = ref(80)
const requiredTypes = ref(['photo', 'report'])
const criticalCount = ref(1)

const selectedComplaintId = ref('')
const previewData = ref<{
  complaintNo: string
  evidenceCount: number
  completeness: number
  criticalCount: number
  evidences: EvidenceAttachment[]
} | null>(null)

const previewResult = computed(() => {
  if (!previewData.value) return { valid: false }
  const data = previewData.value
  return {
    valid:
      data.completeness >= minCompleteness.value / 100 &&
      data.criticalCount >= criticalCount.value,
  }
})

const showResultDialog = ref(false)
const applyResults = ref<{ complaintNo: string; valid: boolean; message: string }[]>([])

function getVerificationType(status: string) {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
  }
  return typeMap[status] || 'info'
}

async function handlePreviewChange(complaintId: string) {
  if (!complaintId) {
    previewData.value = null
    return
  }

  const complaint = await complaintService.getById(complaintId)
  const evidences = await evidenceService.getByComplaintId(complaintId)

  if (complaint && evidences) {
    const completeness = await evidenceService.getCompleteness(complaintId)
    previewData.value = {
      complaintNo: complaint.complaintNo,
      evidenceCount: evidences.length,
      completeness: completeness.completenessRate,
      criticalCount: evidences.filter((e) => e.isCritical && e.verificationStatus === 'verified').length,
      evidences,
    }
  }
}

function handlePreview() {
  if (!selectedComplaintId.value) {
    ElMessage.warning('请先选择投诉单')
    return
  }
  ElMessage.success('预览已更新')
}

async function handleApplyRules() {
  const results: { complaintNo: string; valid: boolean; message: string }[] = []

  for (const complaint of complaintStore.complaints) {
    const completeness = await evidenceService.getCompleteness(complaint.id)
    const valid =
      completeness.completenessRate >= minCompleteness.value / 100 &&
      completeness.criticalProvided >= criticalCount.value

    results.push({
      complaintNo: complaint.complaintNo,
      valid,
      message: valid
        ? '符合归档规则'
        : `完整度${(completeness.completenessRate * 100).toFixed(1)}%，关键证据${completeness.criticalProvided}个`,
    })
  }

  applyResults.value = results
  showResultDialog.value = true
}

onMounted(() => {
  complaintStore.fetchAll()
  evidenceStore.fetchAll()
})
</script>

<style scoped>
.evidence-archive-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
}

.sandbox-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 20px;
}

.rule-settings h4 {
  margin: 0 0 16px 0;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-content {
  min-height: 300px;
}

.preview-details {
  margin-top: 20px;
}

.evidence-list {
  margin-top: 20px;
}

.evidence-list h4 {
  margin: 0 0 12px 0;
}
</style>
