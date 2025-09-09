<template>
  <div class="flex min-h-screen items-center justify-center bg-purple-50">
    <form
      @submit.prevent="handleRegister"
      class="bg-white p-8 rounded shadow-md w-full max-w-md"
      enctype="multipart/form-data"
    >
      <h2 class="text-2xl font-bold text-purple-700 mb-6 text-center">Register</h2>
      <div class="mb-4">
        <label class="block text-purple-700 mb-2" for="username">Username</label>
        <input
          v-model="username"
          id="username"
          name="username"
          type="text"
          required
          class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>
      <div class="mb-4">
        <label class="block text-purple-700 mb-2" for="password">Password</label>
        <input
          v-model="password"
          id="password"
          name="password"
          type="password"
          required
          class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>
      <div class="mb-4">
        <label class="block text-purple-700 mb-2" for="displayname">Display Name</label>
        <input
          v-model="displayname"
          id="displayname"
          name="displayname"
          type="text"
          required
          class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>
      <div class="mb-4">
        <label class="block text-purple-700 mb-2" for="email">Email</label>
        <input
          v-model="email"
          id="email"
          name="email"
          type="email"
          required
          class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>
      <div class="mb-6">
        <label class="block text-purple-700 mb-2" for="image">Profile Image (optional)</label>
        <input
          @change="onFileChange"
          id="image"
          name="image"
          type="file"
          accept="image/*"
          class="w-full"
        />
        <div v-if="imagePreview" class="mt-3 flex justify-center">
          <img
            :src="imagePreview"
            alt="Preview"
            class="w-24 h-24 rounded-full object-cover border border-purple-200 shadow"
          />
        </div>
      </div>
      <button
        type="submit"
        class="w-full bg-purple-700 text-white py-2 rounded hover:bg-purple-800 transition"
      >
        Register
      </button>
      <p v-if="success" class="text-green-600 mt-4 text-center">{{ success }}</p>
      <p v-if="error" class="text-red-600 mt-2 text-center">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const username = ref('')
const password = ref('')
const displayname = ref('')
const email = ref('')
const image = ref(null)
const imagePreview = ref('')
const error = ref('')
const success = ref('')

function onFileChange(e) {
  const file = e.target.files[0]
  image.value = file
  if (file) {
    const reader = new FileReader()
    reader.onload = (ev) => {
      imagePreview.value = ev.target.result
    }
    reader.readAsDataURL(file)
  } else {
    imagePreview.value = ''
  }
}

async function handleRegister() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    formData.append('username', username.value)
    formData.append('password', password.value)
    formData.append('displayname', displayname.value)
    formData.append('email', email.value)
    if (image.value) {
      formData.append('image', image.value)
    }
    const res = await axios.post('http://localhost:8080/api/auth/register', formData)
    success.value = 'Registration successful!'
  } catch (err) {
    error.value = err.response?.data?.error || 'Registration failed.'
  }
}
</script>

<style scoped></style>
