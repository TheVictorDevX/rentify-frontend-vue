import { createRouter, createWebHistory } from 'vue-router'

import MainLayout from '../layouts/MainLayout.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
import AdminUsersView from '../views/AdminUsersView.vue'
import AdminAmenitiesView from '../views/AdminAmenitiesView.vue'
import HostLayout from '../layouts/HostLayout.vue'
import HostDashboardView from '../views/HostDashboardView.vue'
import HostListingsView from '../views/HostListingsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('../views/HomeView.vue'),
        },
        {
          path: 'login',
          name: 'Login',
          component: LoginView,
        },
        {
          path: 'register',
          name: 'Register',
          component: RegisterView,
        },
      ],
    },
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        {
          path: '',
          redirect: '/admin/users',
        },
        {
          path: 'users',
          name: 'AdminUsers',
          component: AdminUsersView,
        },
        {
          path: 'amenities',
          name: 'AdminAmenities',
          component: AdminAmenitiesView,
        },
      ],
    },
    {
      path: '/host',
      component: HostLayout,
      children: [
        {
          path: '',
          redirect: '/host/listings',
        },
        {
          path: 'listings',
          name: 'HostListings',
          component: HostListingsView,
          meta: { requiresHost: true },
        },
      ],
    },
  ],
})

// Navigation guard for HOST role
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  let roles = []
  try {
    roles = JSON.parse(localStorage.getItem('roles')) || []
  } catch (e) {}
  // Normalize roles to string array
  let role = null
  if (Array.isArray(roles)) {
    if (typeof roles[0] === 'string') {
      role = roles[0]
    } else if (roles[0] && typeof roles[0] === 'object' && roles[0].authority) {
      role = roles[0].authority
    }
  }
  // Normalize to ROLE_HOST if needed
  if (role === 'HOST') role = 'ROLE_HOST'
  // ADMIN: Only allow /admin, block all else
  if (role === 'ADMIN' && token) {
    if (!to.path.startsWith('/admin')) {
      return next('/admin')
    }
    return next()
  }
  // HOST: Only allow /host, block all else
  if (role === 'ROLE_HOST' && token) {
    if (!to.path.startsWith('/host')) {
      return next('/host')
    }
    return next()
  }
  // RENTER: Block /admin and /host
  if (role === 'RENTER' && token) {
    if (to.path.startsWith('/admin') || to.path.startsWith('/host')) {
      return next('/')
    }
    return next()
  }
  // Only allow HOST to access /host routes
  if (to.matched.some((r) => r.meta.requiresHost)) {
    if (role !== 'ROLE_HOST') {
      return next('/')
    }
  }
  // Only allow ADMIN to access /admin routes
  if (to.path.startsWith('/admin')) {
    if (role !== 'ADMIN') {
      return next('/')
    }
  }
  next()
})

export default router
