<template>
  <el-dialog
    v-model="visible"
    title="快捷键帮助"
    width="600px"
    class="shortcut-help"
  >
    <div class="shortcut-groups">
      <div v-for="group in shortcutGroups" :key="group.name" class="shortcut-group">
        <h4>{{ group.name }}</h4>
        <div class="shortcut-list">
          <div v-for="shortcut in group.shortcuts" :key="shortcut.key" class="shortcut-item">
            <span class="shortcut-description">{{ shortcut.description }}</span>
            <div class="shortcut-keys">
              <kbd v-for="key in shortcut.key.split('+')" :key="key">{{ key }}</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Shortcut {
  key: string
  description: string
}

interface ShortcutGroup {
  name: string
  shortcuts: Shortcut[]
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    customShortcuts?: ShortcutGroup[]
  }>(),
  {
    modelValue: false,
    customShortcuts: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const defaultShortcuts: ShortcutGroup[] = [
  {
    name: '通用操作',
    shortcuts: [
      { key: 'Ctrl+K', description: '打开命令面板' },
      { key: 'Ctrl+/', description: '显示快捷键帮助' },
      { key: 'Esc', description: '关闭对话框/取消操作' },
    ],
  },
  {
    name: '数据操作',
    shortcuts: [
      { key: 'Ctrl+S', description: '保存当前编辑' },
      { key: 'Ctrl+N', description: '新建记录' },
      { key: 'Delete', description: '删除选中项' },
      { key: 'Ctrl+A', description: '全选' },
    ],
  },
  {
    name: '导航',
    shortcuts: [
      { key: '↑/↓', description: '上下移动选择' },
      { key: 'Enter', description: '确认选择/打开详情' },
      { key: 'Tab', description: '切换焦点' },
    ],
  },
  {
    name: '筛选',
    shortcuts: [
      { key: 'Ctrl+F', description: '聚焦搜索框' },
      { key: 'Ctrl+R', description: '重置筛选条件' },
    ],
  },
]

const shortcutGroups = computed(() => {
  if (props.customShortcuts.length > 0) {
    return props.customShortcuts
  }
  return defaultShortcuts
})
</script>

<style scoped>
.shortcut-groups {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.shortcut-group h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: var(--el-text-color-secondary);
  border-bottom: 1px solid var(--el-border-color-lighter);
  padding-bottom: 8px;
}

.shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shortcut-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.shortcut-description {
  font-size: 14px;
}

.shortcut-keys {
  display: flex;
  gap: 4px;
}

.shortcut-keys kbd {
  padding: 4px 8px;
  font-size: 12px;
  background: var(--el-fill-color);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  font-family: monospace;
}
</style>
