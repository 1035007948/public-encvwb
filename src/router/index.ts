import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/pages/DashboardPage.vue'),
    meta: { title: '工作台概览' },
  },
  {
    path: '/complaints',
    name: 'ComplaintList',
    component: () => import('@/pages/ComplaintListPage.vue'),
    meta: { title: '投诉单总览' },
  },
  {
    path: '/complaints/create',
    name: 'ComplaintCreate',
    component: () => import('@/pages/ComplaintListPage.vue'),
    meta: { title: '新建投诉单' },
  },
  {
    path: '/complaints/:id/edit',
    name: 'ComplaintEdit',
    component: () => import('@/pages/ComplaintListPage.vue'),
    meta: { title: '编辑投诉单' },
  },
  {
    path: '/sampling',
    name: 'SamplingWorkspace',
    component: () => import('@/pages/SamplingWorkspacePage.vue'),
    meta: { title: '安排采样点位' },
  },
  {
    path: '/anomalies',
    name: 'AnomalyQueue',
    component: () => import('@/pages/AnomalyQueuePage.vue'),
    meta: { title: '异常分诊队列' },
  },
  {
    path: '/evidence-archive',
    name: 'EvidenceArchive',
    component: () => import('@/pages/EvidenceArchivePage.vue'),
    meta: { title: '证据归档规则沙盒' },
  },
  {
    path: '/import',
    name: 'Import',
    component: () => import('@/pages/ImportExportPage.vue'),
    meta: { title: '批量导入' },
  },
  {
    path: '/export',
    name: 'Export',
    component: () => import('@/pages/ImportExportPage.vue'),
    meta: { title: '数据导出' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  const title = to.meta.title as string
  document.title = title ? `${title} - 环境噪声投诉采样证据归档` : '环境噪声投诉采样证据归档'
  next()
})

export default router
