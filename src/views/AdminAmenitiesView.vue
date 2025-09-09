<template>
  <div>
    <h1 class="text-2xl font-bold text-purple-800 mb-6">Amenity Management</h1>
    <div class="mb-4 flex justify-between items-center">
      <button
        @click="openCreateModal"
        class="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800 transition font-semibold"
      >
        Create Amenity
      </button>
      <span v-if="error" class="text-red-600">{{ error }}</span>
      <span v-if="success" class="text-green-600">{{ success }}</span>
    </div>
    <div class="overflow-x-auto">
      <table class="min-w-full bg-white rounded-xl shadow-lg overflow-hidden">
        <thead>
          <tr class="bg-gradient-to-r from-purple-200 to-purple-100 text-purple-900">
            <th class="py-3 px-5 text-left font-semibold">ID</th>
            <th class="py-3 px-5 text-left font-semibold">Amenity Name</th>
            <th class="py-3 px-5 text-left font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(amenity, idx) in amenities"
            :key="amenity.amenityId"
            :class="[idx % 2 === 0 ? 'bg-purple-50' : 'bg-white', 'hover:bg-purple-100 transition']"
          >
            <td class="py-3 px-5">{{ amenity.amenityId }}</td>
            <td class="py-3 px-5 font-medium">{{ amenity.amenityName }}</td>
            <td class="py-3 px-5 flex gap-2">
              <button
                @click="openEditModal(amenity)"
                class="bg-yellow-400 text-white px-3 py-1 rounded shadow hover:bg-yellow-500 transition"
              >
                Edit
              </button>
              <button
                @click="deleteAmenity(amenity.amenityId)"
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
      <div class="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
        <button
          @click="closeModal"
          class="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
        >
          &times;
        </button>
        <h2 class="text-xl font-bold mb-4 text-purple-700">
          {{ isEdit ? 'Edit Amenity' : 'Create Amenity' }}
        </h2>
        <form @submit.prevent="isEdit ? submitEditAmenity() : submitCreateAmenity()">
          <div class="mb-6">
            <label class="block text-purple-700 mb-1" for="amenityName">Amenity Name</label>
            <input
              v-model="form.amenityName"
              id="amenityName"
              name="amenityName"
              type="text"
              required
              class="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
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

const amenities = ref([])
const error = ref('')
const success = ref('')
const showModal = ref(false)
const isEdit = ref(false)
const form = reactive({
  id: null,
  amenityId: null,
  amenityName: '',
})

async function fetchAmenities() {
  error.value = ''
  try {
    const res = await api.get('/admin/amenities')
    amenities.value = res.data
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to fetch amenities.'
  }
}

function openCreateModal() {
  isEdit.value = false
  Object.assign(form, { id: null, amenityId: null, amenityName: '' })
  showModal.value = true
}
function openEditModal(amenity) {
  isEdit.value = true
  Object.assign(form, { ...amenity, id: amenity.amenityId })
  showModal.value = true
}
function closeModal() {
  showModal.value = false
}

async function submitCreateAmenity() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    formData.append('amenityName', form.amenityName)
    await api.post('/admin/amenities', formData)
    success.value = 'Amenity created.'
    closeModal()
    fetchAmenities()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to create amenity.'
  }
}

async function submitEditAmenity() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    formData.append('amenityName', form.amenityName)
    await api.put(`/admin/amenities/${form.amenityId || form.id}`, formData)
    success.value = 'Amenity updated.'
    closeModal()
    fetchAmenities()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to update amenity.'
  }
}

async function deleteAmenity(id) {
  if (!confirm('Are you sure you want to delete this amenity?')) return
  error.value = ''
  success.value = ''
  try {
    await api.delete(`/admin/amenities/${id}`)
    success.value = 'Amenity deleted.'
    fetchAmenities()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to delete amenity.'
  }
}

onMounted(fetchAmenities)
</script>

<style scoped></style>
