<template>
  <el-drawer
    v-model="visible"
    :title="title"
    :size="size"
    :direction="direction"
    @close="handleClose"
  >
    <template #header>
      <div class="drawer-header">
        <h3>{{ title }}</h3>
        <div class="header-actions">
          <el-button v-if="canEdit && !isEditing" type="primary" text @click="startEdit">
            <el-icon><Edit /></el-icon>
            编辑
          </el-button>
          <el-button v-if="isEditing" type="success" text @click="saveEdit">
            <el-icon><Check /></el-icon>
            保存
          </el-button>
          <el-button v-if="isEditing" text @click="cancelEdit">
            <el-icon><Close /></el-icon>
            取消
          </el-button>
        </div>
      </div>
    </template>

    <div class="drawer-content">
      <slot :is-editing="isEditing" :data="data" :update-data="updateData" />
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">关闭</el-button>
        <slot name="footer" />
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Edit, Check, Close } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    data: Record<string, unknown>
    size?: string
    direction?: 'rtl' | 'ltr' | 'ttb' | 'btt'
    canEdit?: boolean
  }>(),
  {
    modelValue: false,
    title: '详情',
    data: () => ({}),
    size: '50%',
    direction: 'rtl',
    canEdit: true,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:data': [value: Record<string, unknown>]
  save: [value: Record<string, unknown>]
  close: []
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const isEditing = ref(false)
const editData = ref<Record<string, unknown>>({})

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      isEditing.value = false
      editData.value = cloneDeep(props.data)
    }
  }
)

function startEdit() {
  isEditing.value = true
  editData.value = cloneDeep(props.data)
}

function cancelEdit() {
  isEditing.value = false
  editData.value = cloneDeep(props.data)
}

function saveEdit() {
  emit('update:data', editData.value)
  emit('save', editData.value)
  isEditing.value = false
}

function updateData(key: string, value: unknown) {
  editData.value[key] = value
}

function handleClose() {
  visible.value = false
  isEditing.value = false
  emit('close')
}
</script>

<style scoped>
.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.drawer-header h3 {
  margin: 0;
  font-size: 18px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.drawer-content {
  padding: 0 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
