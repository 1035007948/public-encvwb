<template>
  <div class="chart-widget">
    <div class="chart-header">
      <h4>{{ title }}</h4>
      <div class="chart-actions">
        <el-button-group size="small">
          <el-button
            v-for="type in chartTypes"
            :key="type.value"
            :type="currentType === type.value ? 'primary' : 'default'"
            @click="changeChartType(type.value)"
          >
            {{ type.label }}
          </el-button>
        </el-button-group>
        <el-button size="small" text @click="handleDrillDown">
          <el-icon><ZoomIn /></el-icon>
          钻取
        </el-button>
      </div>
    </div>

    <div ref="chartRef" class="chart-container" :style="{ height: height + 'px' }" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { ZoomIn } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const props = withDefaults(
  defineProps<{
    title: string
    data: Record<string, unknown>[]
    xAxisField?: string
    yAxisField?: string
    seriesField?: string
    height?: number
    defaultType?: 'bar' | 'line' | 'pie' | 'scatter'
  }>(),
  {
    title: '图表',
    data: () => [],
    xAxisField: 'name',
    yAxisField: 'value',
    seriesField: '',
    height: 300,
    defaultType: 'bar',
  }
)

const emit = defineEmits<{
  drillDown: [data: Record<string, unknown>]
}>()

const chartRef = ref<HTMLElement>()
const chart = ref<echarts.ECharts>()
const currentType = ref(props.defaultType)

const chartTypes = [
  { label: '柱状图', value: 'bar' as const },
  { label: '折线图', value: 'line' as const },
  { label: '饼图', value: 'pie' as const },
]

const chartOption = computed<EChartsOption>(() => {
  if (currentType.value === 'pie') {
    return {
      tooltip: {
        trigger: 'item',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data: props.data.map((item) => ({
            name: String(item[props.xAxisField]),
            value: Number(item[props.yAxisField]),
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }
  }

  return {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: props.data.map((item) => item[props.xAxisField]),
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        type: currentType.value,
        data: props.data.map((item) => item[props.yAxisField]),
        smooth: currentType.value === 'line',
      },
    ],
  }
})

onMounted(() => {
  if (chartRef.value) {
    chart.value = echarts.init(chartRef.value)
    chart.value.setOption(chartOption.value)
  }
})

onUnmounted(() => {
  chart.value?.dispose()
})

watch(chartOption, (option) => {
  chart.value?.setOption(option)
})

function changeChartType(type: 'bar' | 'line' | 'pie' | 'scatter') {
  currentType.value = type
}

function handleDrillDown() {
  emit('drillDown', props.data)
}
</script>

<style scoped>
.chart-widget {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  padding: 16px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.chart-header h4 {
  margin: 0;
  font-size: 16px;
}

.chart-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.chart-container {
  width: 100%;
}
</style>
