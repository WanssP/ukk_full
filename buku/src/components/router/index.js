import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../views/LandingPage.vue'
import Login from '../views/Sign&Log/Login.vue'
import Register from '../views/Sign&Log/Register.vue'
import DashboardAdmin from '../views/Dashboard.vue'
import DashboardUser from '../views/DashboardUser.vue'
import Books from '../views/Books.vue'
import Transactions from '../views/Transactions.vue'
import AppData from '../views/AppData.vue'
import AdminTransactions from '../views/AdminTransactions.vue'
import AdminBooks from '../views/CatalogAdmin.vue'

const routes = [
  {
    path: '/',
    name: 'LandingPage',
    component: LandingPage
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    redirect: () => {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      return user.role === 'admin' ? '/dashboard-admin' : '/dashboard-user'
    },
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard-admin',
    name: 'DashboardAdmin',
    component: DashboardAdmin,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/dashboard-user',
    name: 'DashboardUser',
    component: DashboardUser,
    meta: { requiresAuth: true }
  },
  {
    path: '/books',
    name: 'Books',
    component: Books,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin-books',
    name: 'AdminBooks',
    component: AdminBooks,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/transactions',
    name: 'Transactions',
    component: Transactions,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin-transactions',
    name: 'AdminTransactions',
    component: AdminTransactions,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/appdata',
    name: 'AppData',
    component: AppData,
    meta: { requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresAdmin && user.role !== 'admin') {
    next('/dashboard')
  } else {
    next()
  }
})

export default router