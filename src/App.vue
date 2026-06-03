<template>
  <el-container class="app-layout">
    <el-aside width="220px" class="app-aside">
      <div class="logo">
        <h1>噪声证据归档</h1>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        class="app-menu"
      >
        <el-menu-item index="/">
          <el-icon><HomeFilled /></el-icon>
          <span>工作台概览</span>
        </el-menu-item>

        <el-sub-menu index="complaints">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>投诉单管理</span>
          </template>
          <el-menu-item index="/complaints">投诉单总览</el-menu-item>
          <el-menu-item index="/complaints/create">新建投诉单</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/sampling">
          <el-icon><Location /></el-icon>
          <span>采样点位安排</span>
        </el-menu-item>

        <el-menu-item index="/anomalies">
          <el-icon><Warning /></el-icon>
          <span>异常分诊队列</span>
          <el-badge
            v-if="anomalyCount > 0"
            :value="anomalyCount"
            :max="99"
            class="menu-badge"
          />
        </el-menu-item>

        <el-menu-item index="/evidence-archive">
          <el-icon><Folder /></el-icon>
          <span>证据归档沙盒</span>
        </el-menu-item>

        <el-sub-menu index="data">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>数据管理</span>
          </template>
          <el-menu-item index="/import">批量导入</el-menu-item>
          <el-menu-item index="/export">数据导出</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="app-header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentRoute.meta.title">
              {{ currentRoute.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-button text @click="showCommandPalette = true">
            <el-icon><Search /></el-icon>
            命令面板
            <el-tag size="small" type="info">Ctrl+K</el-tag>
          </el-button>

          <el-dropdown>
            <el-button text>
              <el-icon><User /></el-icon>
              采样员
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>

    <CommandPalette
      v-model="showCommandPalette"
      :commands="commands"
    />

    <ShortcutHelp v-model="showShortcutHelp" />
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  HomeFilled,
  Document,
  Location,
  Warning,
  Folder,
  DataAnalysis,
  Search,
  User,
} from '@element-plus/icons-vue'
import { CommandPalette, ShortcutHelp } from '@/components'
import { useAnomalyStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const anomalyStore = useAnomalyStore()

const currentRoute = computed(() => route)
const activeMenu = computed(() => route.path)

const showCommandPalette = ref(false)
const showShortcutHelp = ref(false)

const anomalyCount = computed(() => anomalyStore.pendingCount)

const commands = computed(() => [
  {
    key: 'dashboard',
    name: '工作台概览',
    description: '返回工作台首页',
    shortcut: 'Ctrl+H',
    action: () => router.push('/'),
  },
  {
    key: 'complaints',
    name: '投诉单列表',
    description: '查看所有投诉单',
    shortcut: 'Ctrl+1',
    action: () => router.push('/complaints'),
  },
  {
    key: 'create-complaint',
    name: '新建投诉单',
    description: '创建新的投诉单',
    shortcut: 'Ctrl+N',
    action: () => router.push('/complaints/create'),
  },
  {
    key: 'sampling',
    name: '采样点位安排',
    description: '安排采样点位工作区',
    shortcut: 'Ctrl+2',
    action: () => router.push('/sampling'),
  },
  {
    key: 'anomalies',
    name: '异常队列',
    description: '查看异常分诊队列',
    shortcut: 'Ctrl+3',
    action: () => router.push('/anomalies'),
  },
  {
    key: 'evidence',
    name: '证据归档沙盒',
    description: '打开证据归档规则沙盒',
    shortcut: 'Ctrl+4',
    action: () => router.push('/evidence-archive'),
  },
  {
    key: 'import',
    name: '批量导入',
    description: '导入数据',
    action: () => router.push('/import'),
  },
  {
    key: 'export',
    name: '数据导出',
    description: '导出数据',
    action: () => router.push('/export'),
  },
])

function handleKeydown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'k') {
      e.preventDefault()
      showCommandPalette.value = true
    } else if (e.key === '/') {
      e.preventDefault()
      showShortcutHelp.value = true
    } else if (e.key === 'h') {
      e.preventDefault()
      router.push('/')
    } else if (e.key === '1') {
      e.preventDefault()
      router.push('/complaints')
    } else if (e.key === '2') {
      e.preventDefault()
      router.push('/sampling')
    } else if (e.key === '3') {
      e.preventDefault()
      router.push('/anomalies')
    } else if (e.key === '4') {
      e.preventDefault()
      router.push('/evidence-archive')
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  anomalyStore.fetchAll()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.app-layout {
  height: 100vh;
}

.app-aside {
  background: var(--el-bg-color);
  border-right: 1px solid var(--el-border-color-light);
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--el-border-color-light);
}

.logo h1 {
  margin: 0;
  font-size: 16px;
  color: var(--el-color-primary);
}

.app-menu {
  border-right: none;
}

.menu-badge {
  margin-left: 8px;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-light);
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-main {
  background: var(--el-bg-color-page);
  padding: 0;
  overflow-y: auto;
}
</style>
