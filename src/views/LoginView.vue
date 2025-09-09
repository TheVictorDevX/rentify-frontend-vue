<template>
  <div
    class="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-100 via-white to-purple-200"
  >
    <form
      @submit.prevent="handleLogin"
      class="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-md border border-purple-100"
    >
      <div class="flex flex-col items-center mb-6">
        <div class="bg-purple-700 rounded-full p-3 mb-2 shadow-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-8 w-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
        <h2 class="text-3xl font-extrabold text-purple-700 mb-1 tracking-tight">Login</h2>
        <p class="text-purple-400 text-sm">Welcome back! Please sign in to your account.</p>
      </div>
      <div class="mb-5">
        <label class="block text-purple-700 mb-2 font-medium" for="username">Username</label>
        <input
          v-model="username"
          id="username"
          name="username"
          type="text"
          required
          class="w-full px-4 py-2 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition"
        />
      </div>
      <div class="mb-7">
        <label class="block text-purple-700 mb-2 font-medium" for="password">Password</label>
        <input
          v-model="password"
          id="password"
          name="password"
          type="password"
          required
          class="w-full px-4 py-2 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition"
        />
      </div>
      <button
        type="submit"
        class="w-full bg-gradient-to-r from-purple-700 to-purple-500 text-white py-2.5 rounded-lg font-semibold shadow hover:from-purple-800 hover:to-purple-600 transition"
      >
        Login
      </button>
      <p v-if="error" class="text-red-600 mt-5 text-center">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../axios'

const username = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

async function handleLogin() {
  error.value = ''
  try {
    const formData = new FormData()
    formData.append('username', username.value)
    formData.append('password', password.value)
    const res = await api.post('/auth/login', formData)
    const { token, roles } = res.data
    if (token) {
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
      localStorage.setItem('token', token)
      if (role) {
        localStorage.setItem('roles', JSON.stringify([role]))
      } else if (roles) {
        localStorage.setItem('roles', JSON.stringify(roles))
      }
      if (role === 'ADMIN') {
        router.push('/admin/users')
      } else if (role === 'ROLE_HOST') {
        router.push('/host')
      } else {
        router.push('/')
      }
    } else {
      alert('Login successful!')
    }
  } catch (err) {
    error.value = err.response?.data?.error || 'Login failed.'
  }
}
</script>

<style scoped></style>
