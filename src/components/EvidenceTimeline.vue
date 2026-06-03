<template>
  <div class="evidence-timeline">
    <el-timeline>
      <el-timeline-item
        v-for="item in timelineItems"
        :key="item.id"
        :timestamp="item.timestamp"
        :type="getTimelineType(item.type)"
        placement="top"
      >
        <el-card>
          <template #header>
            <div class="timeline-header">
              <span class="title">{{ item.title }}</span>
              <el-tag :type="getTagType(item.type)" size="small">
                {{ getTypeLabel(item.type) }}
              </el-tag>
            </div>
          </template>

          <div class="timeline-content">
            <p v-if="item.description">{{ item.description }}</p>

            <div v-if="item.evidence" class="evidence-preview">
              <el-image
                v-if="item.evidence.evidenceType === 'photo'"
                :src="item.evidence.thumbnailUrl || item.evidence.fileUrl"
                fit="cover"
                class="evidence-image"
              />
              <el-icon v-else class="evidence-icon">
                <Document />
              </el-icon>
              <div class="evidence-info">
                <span class="evidence-name">{{ item.evidence.evidenceName }}</span>
                <span class="evidence-size">{{ formatSize(item.evidence.fileSize) }}</span>
              </div>
            </div>

            <div v-if="item.reading" class="reading-info">
              <span class="reading-value">
                等效声级: <strong>{{ item.reading.equivalentSoundLevel }} dB</strong>
              </span>
              <el-tag
                :type="item.reading.isCompliant ? 'success' : 'danger'"
                size="small"
              >
                {{ item.reading.isCompliant ? '合规' : '超标' }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-timeline-item>
    </el-timeline>

    <el-empty v-if="timelineItems.length === 0" description="暂无时间线数据" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Document } from '@element-plus/icons-vue'
import type { EvidenceAttachment, NoiseReading } from '@/types'
import { formatFileSize } from '@/utils'

interface TimelineItem {
  id: string
  timestamp: string
  title: string
  description?: string
  type: 'evidence' | 'reading' | 'status' | 'rectification' | 'retest'
  evidence?: EvidenceAttachment
  reading?: NoiseReading
}

const props = withDefaults(
  defineProps<{
    items: TimelineItem[]
  }>(),
  {
    items: () => [],
  }
)

const timelineItems = computed(() => {
  return [...props.items].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
})

function getTimelineType(type: TimelineItem['type']): string {
  const typeMap: Record<TimelineItem['type'], string> = {
    evidence: 'primary',
    reading: 'warning',
    status: 'info',
    rectification: 'success',
    retest: 'danger',
  }
  return typeMap[type]
}

function getTagType(type: TimelineItem['type']): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  const typeMap: Record<TimelineItem['type'], 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
    evidence: 'primary',
    reading: 'warning',
    status: 'info',
    rectification: 'success',
    retest: 'danger',
  }
  return typeMap[type]
}

function getTypeLabel(type: TimelineItem['type']): string {
  const labelMap: Record<TimelineItem['type'], string> = {
    evidence: '证据',
    reading: '读数',
    status: '状态',
    rectification: '整改',
    retest: '复测',
  }
  return labelMap[type]
}

function formatSize(bytes: number): string {
  return formatFileSize(bytes)
}
</script>

<style scoped>
.evidence-timeline {
  padding: 16px;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-weight: 500;
}

.timeline-content p {
  margin: 0 0 12px 0;
  color: var(--el-text-color-regular);
}

.evidence-preview {
  display: flex;
  gap: 12px;
  align-items: center;
}

.evidence-image {
  width: 80px;
  height: 60px;
  border-radius: 4px;
}

.evidence-icon {
  font-size: 40px;
  color: var(--el-text-color-secondary);
}

.evidence-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.evidence-name {
  font-size: 14px;
}

.evidence-size {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.reading-info {
  display: flex;
  gap: 12px;
  align-items: center;
}

.reading-value {
  font-size: 14px;
}
</style>
