<template>
  <div class="p-6 max-w-6xl mx-auto">
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">{{ $t('timesheets.title') }}</h1>
      <p class="text-gray-600">Ver los fichajes de todos los empleados</p>
    </div>

    <!-- Filters -->
    <VaCard class="mb-6">
      <div class="p-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium mb-2">{{ $t('timesheets.employee') }}</label>
            <VaInput v-model="filters.employee" :placeholder="$t('search.placeholder')" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ $t('timesheets.date') }}</label>
            <VaInput v-model="filters.date" type="date" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ $t('timesheets.status') }}</label>
            <VaSelect v-model="filters.status" :options="statusOptions" />
          </div>
        </div>
      </div>
    </VaCard>

    <!-- Timesheets Table -->
    <VaCard>
      <div class="p-6">
        <div v-if="filteredTimesheets.length === 0" class="text-center py-8 text-gray-500">
          {{ $t('timesheets.noRecords') }}
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b-2 border-gray-200 bg-gray-50">
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.employee') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.date') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.checkIn') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.checkOut') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.status') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('menu.auth') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="timesheet in filteredTimesheets" :key="timesheet.id" class="border-b hover:bg-gray-50">
                <td class="p-3 font-medium">{{ timesheet.employeeName }}</td>
                <td class="p-3">{{ formatDate(timesheet.date) }}</td>
                <td class="p-3">
                  <div>
                    <p class="font-medium">
                      {{ timesheet.checkInTime ? formatTime(timesheet.checkInTime) : '-' }}
                    </p>
                    <p class="text-xs text-gray-500">
                      {{ timesheet.checkInLocation?.address || '' }}
                    </p>
                  </div>
                </td>
                <td class="p-3">
                  <div>
                    <p class="font-medium">
                      {{ timesheet.checkOutTime ? formatTime(timesheet.checkOutTime) : '-' }}
                    </p>
                    <p class="text-xs text-gray-500">
                      {{ timesheet.checkOutLocation?.address || '' }}
                    </p>
                  </div>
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
                <td class="p-3">
                  <button class="text-blue-600 hover:underline text-sm" @click="viewDetails(timesheet)">
                    {{ $t('timesheets.viewDetails') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </VaCard>

    <!-- Details Modal -->
    <div v-if="selectedTimesheet" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <VaCard class="w-96">
        <div class="p-6">
          <h2 class="text-2xl font-bold mb-4">{{ $t('timesheets.viewDetails') }}</h2>

          <div class="space-y-4">
            <div>
              <p class="text-sm font-medium text-gray-600">{{ $t('timesheets.employee') }}</p>
              <p class="text-lg font-semibold">{{ selectedTimesheet.employeeName }}</p>
            </div>

            <div>
              <p class="text-sm font-medium text-gray-600">{{ $t('timesheets.date') }}</p>
              <p class="text-lg">{{ formatDate(selectedTimesheet.date) }}</p>
            </div>

            <div>
              <p class="text-sm font-medium text-gray-600">{{ $t('timesheets.checkIn') }}</p>
              <p class="text-lg">
                {{ selectedTimesheet.checkInTime ? formatTime(selectedTimesheet.checkInTime) : '-' }}
              </p>
              <p class="text-sm text-gray-500">📍 {{ selectedTimesheet.checkInLocation?.address || '-' }}</p>
              <p class="text-xs text-gray-400">
                {{ selectedTimesheet.checkInLocation?.latitude }},
                {{ selectedTimesheet.checkInLocation?.longitude }}
              </p>
            </div>

            <div>
              <p class="text-sm font-medium text-gray-600">{{ $t('timesheets.checkOut') }}</p>
              <p class="text-lg">
                {{ selectedTimesheet.checkOutTime ? formatTime(selectedTimesheet.checkOutTime) : '-' }}
              </p>
              <p class="text-sm text-gray-500">📍 {{ selectedTimesheet.checkOutLocation?.address || '-' }}</p>
              <p class="text-xs text-gray-400">
                {{ selectedTimesheet.checkOutLocation?.latitude }},
                {{ selectedTimesheet.checkOutLocation?.longitude }}
              </p>
            </div>

            <div>
              <p class="text-sm font-medium text-gray-600">{{ $t('timesheets.status') }}</p>
              <VaChip :color="selectedTimesheet.status === 'closed' ? 'success' : 'warning'">
                {{ selectedTimesheet.status === 'closed' ? $t('timesheets.locked') : $t('timesheets.notLockedYet') }}
              </VaChip>
            </div>
          </div>

          <button
            class="mt-6 w-full px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            @click="selectedTimesheet = null"
          >
            {{ $t('vuestic.close') }}
          </button>
        </div>
      </VaCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTimesheetsStore } from '../../stores/timesheets'
import type { Timesheet } from './types'

const { t: $t } = useI18n()
const timesheetsStore = useTimesheetsStore()
const filters = ref({
  employee: '',
  date: '',
  status: '',
})
const selectedTimesheet = ref<Timesheet | null>(null)

const statusOptions = [
  { text: 'Todos', value: '' },
  { text: 'Abierto', value: 'open' },
  { text: 'Cerrado', value: 'closed' },
]

const timesheets = computed(() => timesheetsStore.items)

const filteredTimesheets = computed(() => {
  return timesheets.value.filter((timesheet) => {
    const matchEmployee =
      filters.value.employee === '' ||
      timesheet.employeeName.toLowerCase().includes(filters.value.employee.toLowerCase())
    const matchDate = filters.value.date === '' || timesheet.date.toString().includes(filters.value.date)
    const matchStatus = filters.value.status === '' || timesheet.status === filters.value.status
    return matchEmployee && matchDate && matchStatus
  })
})

const formatDate = (date: Date | string) => {
  const d = new Date(date)
  return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatTime = (time: Date | string) => {
  const d = new Date(time)
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

const viewDetails = (timesheet: Timesheet) => {
  selectedTimesheet.value = timesheet
}

onMounted(async () => {
  await timesheetsStore.getAll()
})
</script>

<style scoped>
.va-card {
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
