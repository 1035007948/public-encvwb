<template>
  <el-card class="metric-card" :shadow="shadow">
    <div class="metric-content">
      <div class="metric-icon" :style="{ backgroundColor: iconBgColor }">
        <el-icon :size="24">
          <component :is="icon" />
        </el-icon>
      </div>

      <div class="metric-info">
        <div class="metric-value">
          <span class="value">{{ formattedValue }}</span>
          <span v-if="unit" class="unit">{{ unit }}</span>
        </div>
        <div class="metric-label">{{ label }}</div>
      </div>

      <div v-if="trend !== undefined" class="metric-trend" :class="trendClass">
        <el-icon>
          <component :is="trendIcon" />
        </el-icon>
        <span>{{ Math.abs(trend) }}%</span>
      </div>
    </div>

    <div v-if="$slots.footer" class="metric-footer">
      <slot name="footer" />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { TrendCharts, ArrowUp, ArrowDown, Minus } from '@element-plus/icons-vue'
import type { Component } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    value: number
    unit?: string
    icon?: Component
    iconColor?: string
    trend?: number
    precision?: number
    shadow?: 'always' | 'hover' | 'never'
  }>(),
  {
    icon: TrendCharts,
    iconColor: '#409eff',
    precision: 0,
    shadow: 'hover',
  }
)

const formattedValue = computed(() => {
  return props.value.toFixed(props.precision)
})

const iconBgColor = computed(() => {
  return `${props.iconColor}20`
})

const trendClass = computed(() => {
  if (props.trend === undefined || props.trend === 0) return 'neutral'
  return props.trend > 0 ? 'up' : 'down'
})

const trendIcon = computed(() => {
  if (props.trend === undefined || props.trend === 0) return Minus
  return props.trend > 0 ? ArrowUp : ArrowDown
})
</script>

<style scoped>
.metric-card {
  height: 100%;
}

.metric-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: v-bind(iconColor);
}

.metric-info {
  flex: 1;
}

.metric-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.value {
  font-size: 24px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.unit {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.metric-label {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 4px;
}

.metric-trend.up {
  color: var(--el-color-success);
  background: rgba(103, 194, 58, 0.1);
}

.metric-trend.down {
  color: var(--el-color-danger);
  background: rgba(245, 108, 108, 0.1);
}

.metric-trend.neutral {
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
}

.metric-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color-lighter);
}
</style>
