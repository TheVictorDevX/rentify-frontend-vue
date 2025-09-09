<template>
  <div class="p-8">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">Your Property Listings</h1>
      <button
        @click="openCreateModal"
        class="bg-purple-700 text-white px-4 py-2 rounded hover:bg-purple-800"
      >
        + New Listing
      </button>
    </div>
    <div v-if="error" class="mb-4 text-red-600">{{ error }}</div>
    <div v-if="success" class="mb-4 text-green-600">{{ success }}</div>
    <table class="min-w-full bg-white rounded shadow overflow-hidden">
      <thead class="bg-purple-100">
        <tr>
          <th class="px-4 py-2">ID</th>
          <th class="px-4 py-2">Name</th>
          <th class="px-4 py-2">Type</th>
          <th class="px-4 py-2">Address</th>
          <th class="px-4 py-2">Bedrooms</th>
          <th class="px-4 py-2">Price</th>
          <th class="px-4 py-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="property in properties"
          :key="property.id || property.propertyId"
          class="border-b"
        >
          <td class="px-4 py-2">{{ property.id || property.propertyId }}</td>
          <td class="px-4 py-2">{{ property.propertyName }}</td>
          <td class="px-4 py-2">{{ property.propertyType }}</td>
          <td class="px-4 py-2">
            {{ property.streetAddress }}, {{ property.city }}, {{ property.state }}
            {{ property.zipCode }}
          </td>
          <td class="px-4 py-2">{{ property.numberOfBedrooms }}</td>
          <td class="px-4 py-2">${{ property.price }} / {{ property.pricePer }}</td>
          <td class="px-4 py-2">
            <button @click="openEditModal(property)" class="text-purple-700 hover:underline mr-2">
              Edit
            </button>
            <button
              @click="deleteProperty(property.id || property.propertyId)"
              class="text-red-600 hover:underline"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="properties.length === 0">
          <td colspan="7" class="text-center py-8 text-gray-500">No listings found.</td>
        </tr>
      </tbody>
    </table>

    <!-- Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-10 relative border border-purple-100 max-h-[90vh] overflow-auto"
      >
        <button
          @click="closeModal"
          class="fixed z-50 top-6 right-6 text-3xl text-gray-400 hover:text-purple-700 bg-white bg-opacity-80 rounded-full w-12 h-12 flex items-center justify-center shadow-lg border border-purple-100"
          style="box-shadow: 0 2px 8px rgba(80, 0, 120, 0.1)"
        >
          &times;
        </button>
        <h2 class="text-2xl font-extrabold mb-6 text-purple-700 text-center tracking-tight">
          {{ isEdit ? 'Edit Listing' : 'Create Listing' }}
        </h2>
        <form
          @submit.prevent="isEdit ? submitEditProperty() : submitCreateProperty()"
          enctype="multipart/form-data"
        >
          <div class="grid grid-cols-2 gap-6">
            <div>
              <label class="block mb-1">Property Name</label>
              <input v-model="form.propertyName" required class="w-full border rounded px-2 py-1" />
            </div>
            <div>
              <label class="block mb-1">Property Type</label>
              <select
                v-model="form.propertyType"
                required
                class="w-full border rounded px-2 py-1 bg-white"
              >
                <option value="">Select Type</option>
                <option value="Room">Room</option>
                <option value="Home">Home</option>
              </select>
            </div>
            <div>
              <label class="block mb-1">Street Address</label>
              <input
                v-model="form.streetAddress"
                required
                class="w-full border rounded px-2 py-1"
              />
            </div>
            <div>
              <label class="block mb-1">City</label>
              <input v-model="form.city" required class="w-full border rounded px-2 py-1" />
            </div>
            <div>
              <label class="block mb-1">State</label>
              <input v-model="form.state" required class="w-full border rounded px-2 py-1" />
            </div>
            <div>
              <label class="block mb-1">Zip Code</label>
              <input v-model="form.zipCode" required class="w-full border rounded px-2 py-1" />
            </div>
            <div>
              <label class="block mb-1">Bedrooms</label>
              <input
                v-model.number="form.numberOfBedrooms"
                type="number"
                min="0"
                required
                class="w-full border rounded px-2 py-1"
              />
            </div>
            <div>
              <label class="block mb-1">Price</label>
              <input
                v-model.number="form.price"
                type="number"
                min="0"
                step="0.01"
                required
                class="w-full border rounded px-2 py-1"
              />
            </div>
            <div>
              <label class="block mb-1">Price Per</label>
              <select
                v-model="form.pricePer"
                required
                class="w-full border rounded px-2 py-1 bg-white"
              >
                <option value="">Select</option>
                <option value="Night">Night</option>
                <option value="Month">Month</option>
              </select>
            </div>
            <div>
              <label class="block mb-1">Description</label>
              <textarea
                v-model="form.description"
                required
                class="w-full border rounded px-2 py-1"
              ></textarea>
            </div>
            <div class="col-span-2">
              <label class="block mb-2 font-semibold text-purple-700">Amenities</label>
              <div
                class="flex flex-wrap gap-4 bg-purple-50 rounded-lg p-4 border border-purple-100"
              >
                <label
                  v-for="amenity in allAmenities"
                  :key="amenity.amenityId"
                  class="flex items-center gap-2 text-purple-800"
                >
                  <input
                    type="checkbox"
                    :value="amenity.amenityId"
                    v-model="form.amenities"
                    class="accent-purple-600 w-4 h-4"
                  />
                  <span>{{ amenity.amenityName }}</span>
                </label>
              </div>
            </div>
            <div class="col-span-2">
              <label class="block mb-2 font-semibold text-purple-700">Images</label>
              <input
                type="file"
                multiple
                @change="handleImageUpload"
                class="w-full border border-purple-200 rounded px-2 py-1"
              />
              <div class="flex flex-wrap mt-4 gap-3">
                <div v-for="(img, idx) in imagePreviews" :key="idx" class="relative group">
                  <img
                    :src="img"
                    class="w-24 h-24 object-cover rounded-lg border-2 border-purple-200 shadow group-hover:border-purple-500 transition"
                  />
                </div>
              </div>
            </div>
          </div>
          <hr class="col-span-2 my-6 border-purple-100" />
          <div class="col-span-2 flex justify-end">
            <button
              type="submit"
              class="bg-gradient-to-r from-purple-700 to-purple-500 text-white px-8 py-2.5 rounded-lg font-semibold shadow hover:from-purple-800 hover:to-purple-600 transition"
            >
              {{ isEdit ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const properties = ref([])
const showModal = ref(false)
const isEdit = ref(false)
const error = ref('')
const success = ref('')
const imagePreviews = ref([])
const form = reactive({
  id: null,
  propertyName: '',
  propertyType: '',
  streetAddress: '',
  city: '',
  state: '',
  zipCode: '',
  description: '',
  numberOfBedrooms: 1,
  price: 0,
  pricePer: '',
  amenities: [],
  images: [],
})

const allAmenities = ref([])
async function fetchAllAmenities() {
  try {
    const res = await api.get('/amenities')
    // Filter out amenities with names that are just numbers
    allAmenities.value = Array.isArray(res.data)
      ? res.data.filter((a) => isNaN(Number(a.amenityName)))
      : []
  } catch (err) {
    allAmenities.value = []
  }
}

function getAuthHeader() {
  return { Authorization: 'Bearer ' + localStorage.getItem('token') }
}

async function fetchProperties() {
  try {
    const res = await api.get('/properties')
    properties.value = res.data
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to fetch properties.'
  }
}

function openCreateModal() {
  isEdit.value = false
  Object.assign(form, {
    id: null,
    propertyName: '',
    propertyType: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    description: '',
    numberOfBedrooms: 1,
    price: 0,
    pricePer: '',
    amenities: [],
    images: [],
  })
  imagePreviews.value = []
  showModal.value = true
}

function openEditModal(property) {
  isEdit.value = true
  // Ensure the form always has a valid id for editing
  Object.assign(form, {
    ...property,
    id: property.id || property.propertyId,
    amenities: Array.isArray(property.amenities) ? property.amenities : [],
    images: [],
  })
  imagePreviews.value = (property.images || []).map((img) =>
    typeof img === 'string' ? img : img.url,
  )
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  error.value = ''
  success.value = ''
}

function handleImageUpload(e) {
  form.images = Array.from(e.target.files)
  imagePreviews.value = []
  for (const file of form.images) {
    const reader = new FileReader()
    reader.onload = (e) => imagePreviews.value.push(e.target.result)
    reader.readAsDataURL(file)
  }
}

async function submitCreateProperty() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    for (const key of [
      'propertyName',
      'propertyType',
      'streetAddress',
      'city',
      'state',
      'zipCode',
      'description',
      'numberOfBedrooms',
      'price',
      'pricePer',
    ]) {
      formData.append(key, form[key])
    }
    if (form.amenities && form.amenities.length > 0) {
      // Always send only amenity IDs
      for (const a of form.amenities) {
        const amenityId = typeof a === 'object' && a.amenityId ? a.amenityId : a
        formData.append('amenities', amenityId)
      }
    }
    for (const img of form.images) {
      formData.append('images', img)
    }
    await api.post('/properties', formData)
    success.value = 'Property created.'
    closeModal()
    fetchProperties()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to create property.'
  }
}

async function submitEditProperty() {
  error.value = ''
  success.value = ''
  try {
    const formData = new FormData()
    for (const key of [
      'propertyName',
      'propertyType',
      'streetAddress',
      'city',
      'state',
      'zipCode',
      'description',
      'numberOfBedrooms',
      'price',
      'pricePer',
    ]) {
      if (form[key] !== undefined && form[key] !== null) formData.append(key, form[key])
    }
    if (form.amenities) {
      // Always send only amenity IDs
      for (const a of form.amenities) {
        const amenityId = typeof a === 'object' && a.amenityId ? a.amenityId : a
        formData.append('amenities', amenityId)
      }
    }
    for (const img of form.images) {
      formData.append('images', img)
    }
    // Use id or propertyId for the endpoint
    const propertyId = form.id || form.propertyId
    await api.put(`/properties/${propertyId}`, formData)
    success.value = 'Property updated.'
    closeModal()
    fetchProperties()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to update property.'
  }
}

async function deleteProperty(id) {
  if (!confirm('Delete this property?')) return
  try {
    await api.delete(`/properties/${id}`)
    fetchProperties()
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to delete property.'
  }
}

onMounted(() => {
  fetchProperties()
  fetchAllAmenities()
})
</script>
