import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('../views/ForgotPasswordView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/agenda',
    name: 'Agenda',
    component: () => import('../views/AgendaView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/clientes',
    name: 'Clients',
    component: () => import('../views/ClientsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/servicos',
    name: 'Services',
    component: () => import('../views/ServicesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pacotes',
    name: 'Packages',
    component: () => import('../views/PackagesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/catalogo-digital',
    name: 'DigitalCatalog',
    component: () => import('../views/DigitalCatalogView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/site/:slug',
    name: 'PublicCatalog',
    component: () => import('../views/PublicCatalogView.vue'),
    meta: { requiresGuest: false } // Public route
  },
  {
    path: '/financeiro',
    name: 'Financial',
    component: () => import('../views/FinancialView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/marketing',
    name: 'Marketing',
    component: () => import('../views/MarketingView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/configuracoes',
    name: 'Settings',
    component: () => import('../views/SettingsView.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('evalli_auth') === 'true'
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && isAuthenticated) {
    next('/agenda')
  } else {
    next()
  }
})

export default router

