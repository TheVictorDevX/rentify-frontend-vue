<template>
  <nav class="flex items-center justify-between bg-purple-700 px-6 py-4">
    <router-link
      to="/"
      class="text-white text-2xl font-bold tracking-wide hover:text-purple-200 transition-colors"
      >Rentify</router-link
    >
    <div class="flex space-x-4">
      <template v-if="!token">
        <router-link to="/login" custom v-slot="{ isActive, href, navigate }">
          <a
            :href="href"
            @click="navigate"
            :class="[
              'px-4 py-2 rounded transition',
              isActive
                ? 'bg-white text-purple-700 font-semibold'
                : 'text-white hover:bg-purple-800',
            ]"
            >Login</a
          >
        </router-link>
        <router-link to="/register" custom v-slot="{ isActive, href, navigate }">
          <a
            :href="href"
            @click="navigate"
            :class="[
              'px-4 py-2 rounded transition',
              isActive
                ? 'bg-white text-purple-700 font-semibold'
                : 'text-white hover:bg-purple-100',
            ]"
            >Register</a
          >
        </router-link>
      </template>
      <template v-else-if="role !== 'HOST'">
        <router-link to="/" custom v-slot="{ isActive, href, navigate }">
          <a
            :href="href"
            @click="navigate"
            :class="[
              'px-4 py-2 rounded transition',
              isActive
                ? 'bg-white text-purple-700 font-semibold'
                : 'text-white hover:bg-purple-800',
            ]"
            >Browse Listings</a
          >
        </router-link>
        <button
          @click="logout"
          class="px-4 py-2 rounded bg-purple-600 hover:bg-purple-900 text-white font-semibold transition"
        >
          Logout
        </button>
      </template>
    </div>
  </nav>
  <main>
    <router-view />
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const token = ref(localStorage.getItem('token'))
const roles = ref([])
function updateAuthState() {
  token.value = localStorage.getItem('token')
  try {
    roles.value = JSON.parse(localStorage.getItem('roles')) || []
  } catch (e) {
    roles.value = []
  }
}
const role = computed(() => {
  if (Array.isArray(roles.value)) {
    if (typeof roles.value[0] === 'string') return roles.value[0]
    if (roles.value[0] && typeof roles.value[0] === 'object' && roles.value[0].authority)
      return roles.value[0].authority
  }
  return null
})

// Fetch latest user info from backend if logged in
async function fetchUserRole() {
  if (!token.value) return
  try {
    const res = await axios.get('http://localhost:8080/api/users/me', {
      headers: { Authorization: 'Bearer ' + token.value },
    })
    // Assume res.data.roles is the latest roles array
    if (res.data && res.data.roles) {
      localStorage.setItem('roles', JSON.stringify(res.data.roles))
      roles.value = res.data.roles
    }
  } catch (e) {}
}

let poller = null
onMounted(() => {
  poller = setInterval(updateAuthState, 500)
  fetchUserRole()
})
onUnmounted(() => {
  if (poller) clearInterval(poller)
})

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('roles')
  updateAuthState()
  router.push('/')
}
</script>

<style scoped></style>
