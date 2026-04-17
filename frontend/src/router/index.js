import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue')
  },

  // ── Tester ───────────────────────────────────────────
  {
    path: '/tester',
    component: () => import('@/views/tester/TesterLayout.vue'),
    meta: { role: 'tester' },
    children: [
      { path: '',           redirect: '/tester/dashboard' },
      { path: 'dashboard',  name: 'TesterDashboard', component: () => import('@/views/tester/TesterDashboardView.vue') },
      { path: 'create-qa',  name: 'TesterCreateQA',  component: () => import('@/views/tester/TesterCreateQAView.vue') },
      { path: 'qa/:id',     name: 'TesterQADetail',  component: () => import('@/views/tester/TesterQADetailView.vue') },
      { path: 'projects',   name: 'TesterProjects',  component: () => import('@/views/tester/TesterProjectsView.vue') },
    ]
  },

  // ── BrSE / PM ────────────────────────────────────────
  {
    path: '/brse',
    component: () => import('@/views/brse/BrseLayout.vue'),
    meta: { role: ['brse', 'pm'] },
    children: [
      { path: '',          redirect: '/brse/dashboard' },
      { path: 'dashboard', name: 'BrseDashboard', component: () => import('@/views/brse/BrseDashboardView.vue') },
      { path: 'queue',     name: 'BrseQueue',     component: () => import('@/views/brse/BrseQueueView.vue') },
      { path: 'projects',  name: 'BrseProjects',  component: () => import('@/views/brse/BrseProjectsView.vue') },
      { path: 'qa/:id',    name: 'BrseQADetail',  component: () => import('@/views/brse/BrseQADetailView.vue') },
    ]
  },

  // ── Customer ──────────────────────────────────────────
  {
    path: '/customer',
    component: () => import('@/views/customer/CustomerLayout.vue'),
    meta: { role: 'customer' },
    children: [
      { path: '',          redirect: '/customer/dashboard' },
      { path: 'dashboard', name: 'CustomerDashboard', component: () => import('@/views/customer/CustomerDashboardView.vue') },
      { path: 'queue',     name: 'CustomerQueue',     component: () => import('@/views/customer/CustomerQueueView.vue') },
      { path: 'projects',  name: 'CustomerProjects',  component: () => import('@/views/customer/CustomerDashboardView.vue') },
      { path: 'qa/:id',    name: 'CustomerQADetail',  component: () => import('@/views/customer/CustomerQADetailView.vue') },
    ]
  },

  { path: '/', redirect: '/login' },
  { path: '/:pathMatch(.*)*', redirect: '/login' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.path === '/login') return true
  if (!auth.isLoggedIn) return '/login'

  const required = to.meta.role
  if (!required) return true

  const userRole = auth.role
  if (Array.isArray(required)) {
    if (!required.includes(userRole)) return `/${userRole}`
  } else {
    if (userRole !== required) return `/${userRole}`
  }
  return true
})

export default router
