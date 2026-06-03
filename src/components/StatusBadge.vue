<template>
  <div class="status-badge">
    <el-tag :type="tagType" :effect="effect" :size="size">
      <el-icon v-if="showIcon" class="status-icon">
        <component :is="statusIcon" />
      </el-icon>
      {{ label }}
    </el-tag>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  Document,
  Clock,
  Warning,
  CircleCheck,
  FolderChecked,
  CircleClose,
} from '@element-plus/icons-vue'
import { STATUS_LABELS } from '@/types'
import type { ComplaintStatus } from '@/types'

const props = withDefaults(
  defineProps<{
    status: ComplaintStatus
    size?: 'large' | 'default' | 'small'
    effect?: 'dark' | 'light' | 'plain'
    showIcon?: boolean
  }>(),
  {
    size: 'default',
    effect: 'light',
    showIcon: true,
  }
)

const label = computed(() => STATUS_LABELS[props.status])

const tagType = computed(() => {
  const typeMap: Record<ComplaintStatus, 'info' | 'warning' | 'primary' | 'success' | 'danger'> = {
    draft: 'info',
    pending_review: 'warning',
    pending_supplement: 'primary',
    confirmed: 'success',
    archived: 'info',
    rejected: 'danger',
  }
  return typeMap[props.status]
})

const statusIcon = computed(() => {
  const iconMap: Record<ComplaintStatus, typeof Document> = {
    draft: Document,
    pending_review: Clock,
    pending_supplement: Warning,
    confirmed: CircleCheck,
    archived: FolderChecked,
    rejected: CircleClose,
  }
  return iconMap[props.status]
})
</script>

<style scoped>
.status-badge {
  display: inline-flex;
}

.status-icon {
  margin-right: 4px;
}
</style>
