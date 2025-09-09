<template>
  <div>
    <h1 class="text-2xl font-bold text-purple-800 mb-6">User Management</h1>
    <div class="mb-4 flex justify-between items-center">
      <button
        @click="openCreateModal"
        class="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition font-semibold"
      >
        Create User
      </button>
      <span v-if="error" class="text-red-600">{{ error }}</span>
      <span v-if="success" class="text-green-600">{{ success }}</span>
    </div>
    <div class="overflow-x-auto">
      <table class="min-w-full bg-white rounded-xl shadow-lg overflow-hidden">
        <thead>
          <tr class="bg-gradient-to-r from-purple-200 to-purple-100 text-purple-900">
            <th class="py-3 px-5 text-left font-semibold">ID</th>
            <th class="py-3 px-5 text-left font-semibold">Profile</th>
            <th class="py-3 px-5 text-left font-semibold">Username</th>
            <th class="py-3 px-5 text-left font-semibold">Display Name</th>
            <th class="py-3 px-5 text-left font-semibold">Email</th>
            <th class="py-3 px-5 text-left font-semibold">Roles</th>
            <th class="py-3 px-5 text-left font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(user, idx) in users"
            :key="user.id"
            :class="[idx % 2 === 0 ? 'bg-purple-50' : 'bg-white', 'hover:bg-purple-100 transition']"
          >
            <td class="py-3 px-5">{{ user.id }}</td>
            <td class="py-3 px-5">
              <img
                v-if="user.imageUrl"
                :src="user.imageUrl"
                alt="Profile"
                class="w-10 h-10 rounded-full object-cover border border-purple-200"
              />
              <span
                v-else
                class="w-10 h-10 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center font-bold"
                >{{ user.username ? user.username[0].toUpperCase() : '?' }}</span
              >
            </td>
            <td class="py-3 px-5">{{ user.username }}</td>
            <td class="py-3 px-5">{{ user.displayname }}</td>
            <td class="py-3 px-5">{{ user.email }}</td>
            <td class="py-3 px-5">
              {{
                Array.isArray(user.roles)
                  ? user.roles
                      .map((r) =>
                        typeof r === 'string' ? r : r.name || r.role || JSON.stringify(r),
                      )
                      .join(', ')
                  : ''
              }}
            </td>
            <td class="py-3 px-5 flex gap-2">
              <button
                @click="openEditModal(user)"
                class="bg-yellow-400 text-white px-3 py-1 rounded shadow hover:bg-yellow-500 transition"
              >
                Edit
              </button>
              <button
                @click="deleteUser(user.id)"
                class="bg-red-500 text-white px-3 py-1 rounded shadow hover:bg-red-600 transition"
              >
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create/Edit Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
    >
      <div class="bg-white rounded-lg shadow-lg p-8 w-full max-w-lg relative">
        <button
          @click="closeModal"
          class="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
        >
          &times;
        </button>
        <h2 class="text-xl font-bold mb-4 text-purple-700">
          {{ isEdit ? 'Edit User' : 'Create User' }}
        </h2>
        <form
          @submit.prevent="isEdit ? submitEditUser() : submitCreateUser()"
          enctype="multipart/form-data"
        >
          <div class="mb-4">
            <label class="block text-purple-700 mb-1" for="username">Username</label>
            <input
              v-model="form.username"
              id="username"
              name="username"
              type="text"
              required
              class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
              :disabled="isEdit"
            />
          </div>
          <div class="mb-4">
            <label class="block text-purple-700 mb-1" for="password"
              >Password
              <span v-if="isEdit" class="text-xs text-gray-400"
                >(leave blank to keep unchanged)</span
              ></label
            >
            <input
              v-model="form.password"
              id="password"
              name="password"
              type="password"
              :required="!isEdit"
              class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>
          <div class="mb-4">
            <label class="block text-purple-700 mb-1" for="displayname">Display Name</label>
            <input
              v-model="form.displayname"
              id="displayname"
              name="displayname"
              type="text"
              required
              class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>
          <div class="mb-4">
            <label class="block text-purple-700 mb-1" for="email">Email</label>
            <input
              v-model="form.email"
              id="email"
              name="email"
              type="email"
              required
              class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>
          <div class="mb-4">
            <label class="block text-purple-700 mb-1" for="role">Role</label>
            <select
              v-model="form.role"
              id="role"
              name="role"
              required
              class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="HOST">HOST</option>
            </select>
          </div>
          <div class="mb-6">
            <label class="block text-purple-700 mb-1" for="image">Profile Image</label>
            <div class="flex items-center gap-4 mb-2">
              <img
                v-if="imagePreview"
                :src="imagePreview"
                alt="Preview"
                class="w-16 h-16 rounded-full object-cover border border-purple-200"
              />
              <span v-else-if="form.imageUrl" class="inline-block">
                <img
                  :src="form.imageUrl"
                  alt="Current"
                  class="w-16 h-16 rounded-full object-cover border border-purple-200"
                />
              </span>
              <span
                v-else
                class="w-16 h-16 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center font-bold"
                >{{ form.username ? form.username[0].toUpperCase() : '?' }}</span
              >
            </div>
            <input
              @change="onFileChange"
              id="image"
              name="image"
              type="file"
              accept="image/*"
              class="w-full"
            />
          </div>
          <button
            type="submit"
            class="w-full bg-purple-700 text-white py-2 rounded hover:bg-purple-800 transition font-semibold"
          >
            {{ isEdit ? 'Update' : 'Create' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../axios'

const users = ref([])
const error = ref('')
const success = ref('')
const showModal = ref(false)
const isEdit = ref(false)
const form = reactive({
  id: null,
  username: '',
  password: '',
  displayname: '',
  email: '',
  role: '',
  roles: [],
  image: null,
  imageUrl: '',
})
const imagePreview = ref('')

function getAuthHeader() {
  const token = localStorage.getItem('token')
  return { Authorization: `Bearer ${token}` }
}

async function fetchUsers() {
  error.value = ''
  try {
    const res = await api.get('/admin/users')
    users.value = res.data
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to fetch users.'
  }
}

function openCreateModal() {
  isEdit.value = false
  Object.assign(form, {
    id: null,
    username: '',
    password: '',
    displayname: '',
    email: '',
    role: '',
    roles: [],
    image: null,
    imageUrl: '',
  })
  imagePreview.value = ''
  showModal.value = true
}
function openEditModal(user) {
  isEdit.value = true
  Object.assign(form, { ...user, password: '', image: null, imageUrl: user.imageUrl || '' })
  // Set form.role to the first role string, and form.roles to an array
  if (Array.isArray(user.roles)) {
    if (typeof user.roles[0] === 'string') {
      form.role = user.roles[0]
      form.roles = [user.roles[0]]
    } else if (
      user.roles[0] &&
      typeof user.roles[0] === 'object' &&
      (user.roles[0].name || user.roles[0].role)
    ) {
      form.role = user.roles[0].name || user.roles[0].role
      form.roles = [form.role]
    }
  } else {
    form.role = ''
    form.roles = []
  }
  imagePreview.value = ''
  showModal.value = true
}
function closeModal() {
  showModal.value = false
}
function onFileChange(e) {
  const file = e.target.files[0]
  form.image = file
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

async function submitCreateUser() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    formData.append('username', form.username)
    formData.append('password', form.password)
    formData.append('displayname', form.displayname)
    formData.append('email', form.email)
    // Always send roles as an array
    form.roles = [form.role]
    form.roles.forEach((role) => formData.append('roles', role))
    if (form.image) formData.append('image', form.image)
    await api.post('/admin/users', formData)
    success.value = 'User created.'
    closeModal()
    fetchUsers()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to create user.'
  }
}

async function submitEditUser() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    if (form.password) formData.append('password', form.password)
    if (form.displayname) formData.append('displayname', form.displayname)
    if (form.email) formData.append('email', form.email)
    // Always send roles as an array
    form.roles = [form.role]
    form.roles.forEach((role) => formData.append('roles', role))
    if (form.image) formData.append('image', form.image)
    await api.put(`/admin/users/${form.id}`, formData)
    success.value = 'User updated.'
    closeModal()
    fetchUsers()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to update user.'
  }
}

async function deleteUser(id) {
  if (!confirm('Are you sure you want to delete this user?')) return
  error.value = ''
  success.value = ''
  try {
    await api.delete(`/admin/users/${id}`)
    success.value = 'User deleted.'
    fetchUsers()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to delete user.'
  }
}

onMounted(fetchUsers)
</script>

<style scoped></style>
