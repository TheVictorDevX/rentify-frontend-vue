<template>
  <div class="flex min-h-screen">
    <aside class="w-64 bg-purple-800 text-white flex flex-col py-8 px-4 justify-between">
      <div>
        <div class="text-2xl font-bold mb-10 text-center tracking-wide">Admin Panel</div>
        <nav class="flex flex-col gap-2">
          <router-link
            to="/admin/users"
            class="py-2 px-4 rounded hover:bg-purple-700 hover:text-white"
            active-class="bg-white text-purple-800 font-semibold"
            >User Management</router-link
          >
          <router-link
            to="/admin/amenities"
            class="py-2 px-4 rounded hover:bg-purple-700 hover:text-white"
            active-class="bg-white text-purple-800 font-semibold"
            >Amenity Management</router-link
          >
        </nav>
      </div>
      <button
        @click="logout"
        class="mt-10 py-2 px-4 rounded bg-purple-600 hover:bg-purple-900 text-white font-semibold transition"
      >
        Logout
      </button>
    </aside>
    <main class="flex-1 bg-purple-50 p-8 min-h-screen">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
function logout() {
  localStorage.removeItem('token')
  router.push('/login')
}
</script>

<style scoped></style>
