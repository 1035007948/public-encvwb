<template>
  <el-dialog
    v-model="visible"
    title="命令面板"
    width="500px"
    :show-close="false"
    class="command-palette"
  >
    <el-input
      ref="inputRef"
      v-model="searchQuery"
      placeholder="输入命令或搜索..."
      size="large"
      @keydown.up.prevent="navigateUp"
      @keydown.down.prevent="navigateDown"
      @keydown.enter.prevent="executeSelected"
      @keydown.esc="close"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <div class="command-list">
      <div
        v-for="(command, index) in filteredCommands"
        :key="command.key"
        :class="['command-item', { selected: selectedIndex === index }]"
        @click="executeCommand(command)"
        @mouseenter="selectedIndex = index"
      >
        <div class="command-info">
          <span class="command-name">{{ command.name }}</span>
          <span class="command-description">{{ command.description }}</span>
        </div>
        <div v-if="command.shortcut" class="command-shortcut">
          <kbd v-for="key in command.shortcut.split('+')" :key="key">{{ key }}</kbd>
        </div>
      </div>

      <el-empty
        v-if="filteredCommands.length === 0"
        description="未找到匹配的命令"
        :image-size="60"
      />
    </div>

    <div class="command-footer">
      <span><kbd>↑</kbd><kbd>↓</kbd> 导航</span>
      <span><kbd>Enter</kbd> 执行</span>
      <span><kbd>Esc</kbd> 关闭</span>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Search } from '@element-plus/icons-vue'

interface Command {
  key: string
  name: string
  description: string
  shortcut?: string
  action: () => void
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    commands: Command[]
  }>(),
  {
    modelValue: false,
    commands: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const inputRef = ref()
const searchQuery = ref('')
const selectedIndex = ref(0)

const filteredCommands = computed(() => {
  if (!searchQuery.value) return props.commands

  const query = searchQuery.value.toLowerCase()
  return props.commands.filter(
    (cmd) =>
      cmd.name.toLowerCase().includes(query) ||
      cmd.description.toLowerCase().includes(query)
  )
})

watch(visible, async (val) => {
  if (val) {
    searchQuery.value = ''
    selectedIndex.value = 0
    await nextTick()
    inputRef.value?.focus()
  }
})

watch(searchQuery, () => {
  selectedIndex.value = 0
})

function navigateUp() {
  if (selectedIndex.value > 0) {
    selectedIndex.value--
  }
}

function navigateDown() {
  if (selectedIndex.value < filteredCommands.value.length - 1) {
    selectedIndex.value++
  }
}

function executeSelected() {
  const command = filteredCommands.value[selectedIndex.value]
  if (command) {
    executeCommand(command)
  }
}

function executeCommand(command: Command) {
  command.action()
  close()
}

function close() {
  visible.value = false
}
</script>

<style scoped>
.command-palette :deep(.el-dialog__body) {
  padding: 12px 20px;
}

.command-list {
  margin-top: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.command-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 4px;
  cursor: pointer;
}

.command-item:hover,
.command-item.selected {
  background: var(--el-fill-color-light);
}

.command-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.command-name {
  font-size: 14px;
  font-weight: 500;
}

.command-description {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.command-shortcut {
  display: flex;
  gap: 4px;
}

.command-shortcut kbd {
  padding: 2px 6px;
  font-size: 11px;
  background: var(--el-fill-color);
  border: 1px solid var(--el-border-color);
  border-radius: 3px;
}

.command-footer {
  display: flex;
  gap: 16px;
  padding-top: 12px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.command-footer kbd {
  padding: 2px 6px;
  font-size: 11px;
  background: var(--el-fill-color);
  border: 1px solid var(--el-border-color);
  border-radius: 3px;
}
</style>
