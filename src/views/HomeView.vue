<template>
  <div class="max-w-6xl mx-auto py-10 px-4">
    <h1 class="text-3xl font-bold text-purple-800 mb-8 text-center">Browse All Properties</h1>
    <div v-if="error" class="mb-4 text-red-600 text-center">{{ error }}</div>
    <div v-if="properties.length === 0 && !error" class="text-center text-gray-500 py-20">
      No properties found.
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
      <div
        v-for="property in properties"
        :key="property.id || property.propertyId"
        class="bg-white rounded-xl shadow-lg overflow-hidden border border-purple-100 hover:shadow-2xl transition"
      >
        <img
          v-if="property.images && property.images.length"
          :src="property.images[0].url || property.images[0]"
          class="w-full h-48 object-cover"
          alt="Property image"
        />
        <div class="p-5">
          <h2 class="text-xl font-bold text-purple-700 mb-2">{{ property.propertyName }}</h2>
          <div class="text-gray-600 mb-1">{{ property.propertyType }}</div>
          <div class="text-gray-500 text-sm mb-2">
            {{ property.streetAddress }}, {{ property.city }}, {{ property.state }}
            {{ property.zipCode }}
          </div>
          <div class="flex items-center gap-4 mb-2">
            <span class="bg-purple-100 text-purple-700 rounded px-2 py-1 text-xs font-semibold"
              >{{ property.numberOfBedrooms }} Bedroom(s)</span
            >
            <span class="bg-green-100 text-green-700 rounded px-2 py-1 text-xs font-semibold"
              >${{ property.price }} / {{ property.pricePer }}</span
            >
          </div>
          <div class="text-gray-700 text-sm mb-2 line-clamp-2">{{ property.description }}</div>
          <div class="flex flex-wrap gap-2 mt-2">
            <span
              v-for="amenity in property.amenities"
              :key="amenity.amenityId || amenity"
              class="bg-purple-50 text-purple-700 rounded px-2 py-0.5 text-xs"
              >{{ amenity.amenityName || amenity }}</span
            >
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../axios'

const properties = ref([])
const error = ref('')
const amenitiesMap = ref({})

function getAuthHeader() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: 'Bearer ' + token } : {}
}

function getRole() {
  try {
    const roles = JSON.parse(localStorage.getItem('roles')) || []
    if (Array.isArray(roles)) {
      if (typeof roles[0] === 'string') return roles[0]
      if (roles[0] && typeof roles[0] === 'object' && roles[0].authority) return roles[0].authority
    }
  } catch (e) {}
  return null
}

async function fetchAllAmenities() {
  try {
    const res = await api.get('/amenities')
    // Build a map: amenityId -> amenityName
    amenitiesMap.value = {}
    for (const a of res.data) {
      amenitiesMap.value[a.amenityId] = a.amenityName
    }
  } catch (err) {
    // ignore
  }
}

async function fetchAllProperties() {
  try {
    let res
    const token = localStorage.getItem('token')
    const role = getRole()
    if (token && role === 'HOST') {
      res = await api.get('/properties')
    } else {
      res = await api.get('/properties/public')
    }
    // For each property, map amenity IDs to objects with amenityName
    properties.value = res.data.map((p) => {
      if (Array.isArray(p.amenities)) {
        p.amenities = p.amenities.map((am) => {
          if (typeof am === 'object' && am.amenityName) return am
          // If it's an ID, map to object
          if (amenitiesMap.value[am]) {
            return { amenityId: am, amenityName: amenitiesMap.value[am] }
          }
          return { amenityId: am, amenityName: am }
        })
      }
      return p
    })
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed to load properties.'
  }
}

onMounted(async () => {
  await fetchAllAmenities()
  await fetchAllProperties()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
