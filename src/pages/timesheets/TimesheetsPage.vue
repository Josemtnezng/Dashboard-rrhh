<template>
  <div class="p-6 max-w-6xl mx-auto">
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">{{ $t('timesheets.title') }}</h1>
      <p class="text-gray-600">{{ $t('timesheets.myTimesheets') }}</p>
    </div>

    <!-- Check In / Check Out Buttons -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      <VaCard>
        <div class="p-6">
          <h3 class="text-xl font-semibold mb-4">{{ $t('timesheets.checkIn') }}</h3>
          <button
            :disabled="isCheckingIn || currentStatus === 'checked-in'"
            class="va-button w-full mb-2"
            @click="checkIn"
          >
            <span v-if="isCheckingIn">{{ $t('timesheets.gettingLocation') }}</span>
            <span v-else-if="currentStatus === 'checked-in'">
              {{ $t('timesheets.locked') }}
            </span>
            <span v-else>{{ $t('timesheets.clockIn') }}</span>
          </button>
          <div v-if="lastCheckIn" class="text-sm text-gray-600 mt-3">
            <p>
              <strong>{{ $t('timesheets.time') }}:</strong> {{ formatTime(lastCheckIn.checkInTime) }}
            </p>
            <p>
              <strong>{{ $t('timesheets.location') }}:</strong> {{ lastCheckIn.checkInLocation?.address }}
            </p>
          </div>
        </div>
      </VaCard>

      <VaCard>
        <div class="p-6">
          <h3 class="text-xl font-semibold mb-4">{{ $t('timesheets.checkOut') }}</h3>
          <button
            :disabled="isCheckingOut || currentStatus !== 'checked-in'"
            class="va-button w-full mb-2"
            :class="{ 'opacity-50 cursor-not-allowed': currentStatus !== 'checked-in' }"
            @click="checkOut"
          >
            <span v-if="isCheckingOut">{{ $t('timesheets.gettingLocation') }}</span>
            <span v-else-if="currentStatus !== 'checked-in'">
              {{ $t('timesheets.notLockedYet') }}
            </span>
            <span v-else>{{ $t('timesheets.clockOut') }}</span>
          </button>
          <div v-if="lastCheckOut" class="text-sm text-gray-600 mt-3">
            <p>
              <strong>{{ $t('timesheets.time') }}:</strong> {{ formatTime(lastCheckOut.checkOutTime) }}
            </p>
            <p>
              <strong>{{ $t('timesheets.location') }}:</strong> {{ lastCheckOut.checkOutLocation?.address }}
            </p>
          </div>
        </div>
      </VaCard>
    </div>

    <!-- Timesheets History -->
    <VaCard>
      <div class="p-6">
        <h2 class="text-2xl font-bold mb-4">{{ $t('timesheets.title') }}</h2>

        <div v-if="timesheets.length === 0" class="text-center py-8 text-gray-500">
          {{ $t('timesheets.noRecords') }}
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b-2 border-gray-200">
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.date') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.checkIn') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.checkOut') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.location') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.status') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="timesheet in timesheets" :key="timesheet.id" class="border-b hover:bg-gray-50">
                <td class="p-3">{{ formatDate(timesheet.date) }}</td>
                <td class="p-3">{{ timesheet.checkInTime ? formatTime(timesheet.checkInTime) : '-' }}</td>
                <td class="p-3">{{ timesheet.checkOutTime ? formatTime(timesheet.checkOutTime) : '-' }}</td>
                <td class="p-3 text-sm">
                  <span v-if="timesheet.checkInLocation">
                    {{ timesheet.checkInLocation.address }}
                  </span>
                  <span v-else>-</span>
                </td>
                <td class="p-3">
                  <VaChip
                    :key="timesheet.status"
                    size="small"
                    :color="timesheet.status === 'closed' ? 'success' : 'warning'"
                  >
                    {{ timesheet.status === 'closed' ? $t('timesheets.locked') : $t('timesheets.notLockedYet') }}
                  </VaChip>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </VaCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTimesheetsStore } from '../../stores/timesheets'
import { useAuthStore } from '../../stores/auth'
import type { Timesheet } from './types'

const { t: $t } = useI18n()
const timesheetsStore = useTimesheetsStore()
const authStore = useAuthStore()
const isCheckingIn = ref(false)
const isCheckingOut = ref(false)
const currentStatus = ref<'checked-in' | 'checked-out'>('checked-out')

const timesheets = computed(() => timesheetsStore.items)

const lastCheckIn = computed(() => {
  const today = timesheets.value.find((t) => new Date(t.date).toDateString() === new Date().toDateString())
  return today?.checkInTime ? today : null
})

const lastCheckOut = computed(() => {
  const today = timesheets.value.find((t) => new Date(t.date).toDateString() === new Date().toDateString())
  return today?.checkOutTime ? today : null
})

const formatDate = (date: Date | string) => {
  const d = new Date(date)
  return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatTime = (time: Date | string | undefined) => {
  if (!time) return '-'
  const d = new Date(time)
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

const getLocation = async (): Promise<{ latitude: number; longitude: number; address: string }> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        // In a real app, you would use a geocoding service to get the address
        const address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        resolve({ latitude, longitude, address })
      },
      (error) => reject(error),
    )
  })
}

const checkIn = async () => {
  isCheckingIn.value = true
  try {
    const location = await getLocation()
    const newTimesheet: Timesheet = {
      id: '',
      employeeId: authStore.current?.id || '',
      employeeName: authStore.current?.name || '',
      checkInTime: new Date().toISOString(),
      checkInLocation: location,
      date: new Date().toISOString(),
      status: 'open',
    }
    await timesheetsStore.add(newTimesheet)
    currentStatus.value = 'checked-in'
  } catch (error) {
    console.error('Error checking in:', error)
  } finally {
    isCheckingIn.value = false
  }
}

const checkOut = async () => {
  isCheckingOut.value = true
  try {
    const location = await getLocation()
    const todayTimesheet = timesheets.value.find((t) => new Date(t.date).toDateString() === new Date().toDateString())
    if (todayTimesheet) {
      const updated: Timesheet = {
        ...todayTimesheet,
        checkOutTime: new Date().toISOString(),
        checkOutLocation: location,
        status: 'closed',
      }
      await timesheetsStore.update(updated)
      currentStatus.value = 'checked-out'
    }
  } catch (error) {
    console.error('Error checking out:', error)
  } finally {
    isCheckingOut.value = false
  }
}

onMounted(async () => {
  await timesheetsStore.getAll()
  const todayTimesheet = timesheets.value.find((t) => new Date(t.date).toDateString() === new Date().toDateString())
  if (todayTimesheet?.status === 'open') {
    currentStatus.value = 'checked-in'
  }
})
</script>

<style scoped>
.va-card {
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.va-button {
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.va-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
