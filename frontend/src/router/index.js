import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('../views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '仪表盘', icon: 'Odometer' }
      },
      {
        path: 'projects',
        name: 'Projects',
        component: () => import('../views/Projects.vue'),
        meta: { title: '项目管理', icon: 'Folder' }
      },
      {
        path: 'projects/:id',
        name: 'ProjectDetail',
        component: () => import('../views/ProjectDetail.vue'),
        meta: { title: '项目详情', hidden: true }
      },
      {
        path: 'drawings',
        name: 'Drawings',
        component: () => import('../views/Drawings.vue'),
        meta: { title: '图纸管理', icon: 'Document' }
      },
      {
        path: 'drawings/:id',
        name: 'DrawingDetail',
        component: () => import('../views/DrawingDetail.vue'),
        meta: { title: '图纸详情', hidden: true }
      },
      {
        path: 'versions/:versionId',
        name: 'VersionDetail',
        component: () => import('../views/VersionDetail.vue'),
        meta: { title: '版本详情', hidden: true }
      },
      {
        path: 'reviews',
        name: 'Reviews',
        component: () => import('../views/Reviews.vue'),
        meta: { title: '审查管理', icon: 'View' }
      },
      {
        path: 'comments',
        name: 'Comments',
        component: () => import('../views/Comments.vue'),
        meta: { title: '意见管理', icon: 'ChatDotRound' }
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('../views/Statistics.vue'),
        meta: { title: '统计分析', icon: 'TrendCharts' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('../views/Users.vue'),
        meta: { title: '用户管理', icon: 'User', admin: true }
      },
      {
        path: 'disciplines',
        name: 'Disciplines',
        component: () => import('../views/Disciplines.vue'),
        meta: { title: '专业管理', icon: 'Collection', admin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (!to.meta.public && !userStore.token) {
    next('/login')
  } else if (to.meta.admin && userStore.userInfo?.role !== 'admin') {
    next('/')
  } else {
    next()
  }
})

export default router
