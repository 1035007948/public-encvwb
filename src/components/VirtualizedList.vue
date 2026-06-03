<template>
  <div class="virtualized-list" ref="containerRef" @scroll="handleScroll">
    <div
      class="list-phantom"
      :style="{ height: totalHeight + 'px' }"
    />
    <div
      class="list-content"
      :style="{ transform: `translateY(${offset}px)` }"
    >
      <div
        v-for="item in visibleItems"
        :key="getItemKey(item)"
        class="list-item"
        :style="{ height: itemHeight + 'px' }"
      >
        <slot :item="item" :index="item._index" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    items: unknown[]
    itemHeight: number
    keyField?: string
    buffer?: number
  }>(),
  {
    itemHeight: 50,
    keyField: 'id',
    buffer: 5,
  }
)

const containerRef = ref<HTMLElement>()
const scrollTop = ref(0)
const containerHeight = ref(0)

const totalHeight = computed(() => props.items.length * props.itemHeight)

const startIndex = computed(() => {
  const index = Math.floor(scrollTop.value / props.itemHeight) - props.buffer
  return Math.max(0, index)
})

const endIndex = computed(() => {
  const visibleCount = Math.ceil(containerHeight.value / props.itemHeight)
  const index = startIndex.value + visibleCount + props.buffer * 2
  return Math.min(props.items.length, index)
})

const visibleItems = computed(() => {
  return props.items.slice(startIndex.value, endIndex.value).map((item, i) => ({
    ...item,
    _index: startIndex.value + i,
  }))
})

const offset = computed(() => startIndex.value * props.itemHeight)

function getItemKey(item: unknown): string {
  const obj = item as Record<string, unknown>
  return String(obj[props.keyField] || obj._index)
}

function handleScroll() {
  if (containerRef.value) {
    scrollTop.value = containerRef.value.scrollTop
  }
}

onMounted(() => {
  if (containerRef.value) {
    containerHeight.value = containerRef.value.clientHeight
  }
})

watch(
  () => props.items,
  () => {
    if (containerRef.value) {
      scrollTop.value = containerRef.value.scrollTop
    }
  }
)
</script>

<style scoped>
.virtualized-list {
  position: relative;
  overflow-y: auto;
  height: 100%;
}

.list-phantom {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  z-index: -1;
}

.list-content {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
}

.list-item {
  box-sizing: border-box;
}
</style>
