<template>
  <div class="p-6 max-w-6xl mx-auto">
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">{{ $t('messages.title') }}</h1>
      <p class="text-gray-600">Gestiona los comunicados de los empleados</p>
    </div>

    <!-- Filters -->
    <VaCard class="mb-6">
      <div class="p-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium mb-2">{{ $t('messages.sender') }}</label>
            <VaInput v-model="filters.sender" :placeholder="$t('search.placeholder')" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ $t('messages.status') }}</label>
            <VaSelect v-model="filters.status" :options="statusOptions" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">{{ $t('messages.subject') }}</label>
            <VaInput v-model="filters.subject" :placeholder="$t('search.placeholder')" />
          </div>
        </div>
      </div>
    </VaCard>

    <!-- Messages Table -->
    <VaCard>
      <div class="p-6">
        <div v-if="filteredMessages.length === 0" class="text-center py-8 text-gray-500">
          {{ $t('messages.noMessages') }}
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b-2 border-gray-200 bg-gray-50">
                <th class="text-left p-3 font-semibold">{{ $t('messages.sender') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('messages.subject') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('timesheets.date') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('messages.status') }}</th>
                <th class="text-left p-3 font-semibold">{{ $t('menu.auth') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="message in filteredMessages" :key="message.id" class="border-b hover:bg-gray-50">
                <td class="p-3 font-medium">{{ message.senderName }}</td>
                <td class="p-3">{{ message.subject }}</td>
                <td class="p-3">{{ formatDate(message.date) }}</td>
                <td class="p-3">
                  <VaChip :color="getStatusColor(message.status)" size="small">
                    {{ getStatusLabel(message.status) }}
                  </VaChip>
                </td>
                <td class="p-3">
                  <button
                    class="text-blue-600 hover:underline text-sm font-medium"
                    @click="openMessageDetails(message)"
                  >
                    {{ $t('messages.view') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </VaCard>

    <!-- Message Details Modal -->
    <div v-if="selectedMessage" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <VaCard class="w-full max-w-2xl max-h-screen overflow-y-auto">
        <div class="p-6">
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-2xl font-bold">{{ selectedMessage.subject }}</h2>
            <button class="text-2xl text-gray-400 hover:text-gray-600" @click="selectedMessage = null">✕</button>
          </div>

          <!-- Original Message -->
          <div class="bg-gray-50 p-4 rounded-lg mb-4 border border-gray-200">
            <p class="text-sm font-semibold text-gray-700 mb-2">{{ selectedMessage.senderName }}</p>
            <p class="text-sm text-gray-600 mb-3">{{ formatDate(selectedMessage.date) }}</p>
            <p class="whitespace-pre-wrap text-gray-700">{{ selectedMessage.content }}</p>
          </div>

          <!-- Admin Response -->
          <div
            v-if="selectedMessage.status === 'responded'"
            class="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200"
          >
            <p class="text-sm font-semibold text-blue-800 mb-2">💬 {{ $t('messages.responses') }}</p>
            <p class="text-sm text-gray-600 mb-2">Administrador</p>
            <p class="text-sm text-gray-600 mb-3">
              {{ formatDate(selectedMessage.adminResponseDate || '') }}
            </p>
            <p class="whitespace-pre-wrap text-gray-700">{{ selectedMessage.adminResponse }}</p>
          </div>

          <!-- Response Form -->
          <div
            v-if="selectedMessage.status !== 'responded'"
            class="bg-yellow-50 p-4 rounded-lg mb-4 border border-yellow-200"
          >
            <label class="block text-sm font-medium mb-2">{{ $t('messages.reply') }}</label>
            <textarea
              v-model="responseText"
              :placeholder="$t('messages.message')"
              class="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
            />
          </div>

          <!-- Action Buttons -->
          <div class="flex gap-3 justify-end">
            <button
              v-if="selectedMessage.status === 'pending'"
              class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              @click="declineMessage(selectedMessage)"
            >
              {{ $t('messages.decline') }}
            </button>
            <button
              v-if="selectedMessage.status === 'pending'"
              class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              @click="acceptMessage(selectedMessage)"
            >
              {{ $t('messages.accept') }}
            </button>
            <button
              v-if="selectedMessage.status !== 'responded' && responseText"
              class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              @click="respondMessage(selectedMessage)"
            >
              {{ $t('messages.reply') }}
            </button>
            <button
              class="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              @click="selectedMessage = null"
            >
              {{ $t('vuestic.close') }}
            </button>
          </div>
        </div>
      </VaCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useMessagesStore } from '../../stores/messages'
import type { Message } from './types'

const { t: $t } = useI18n()
const messagesStore = useMessagesStore()
const filters = ref({
  sender: '',
  status: '',
  subject: '',
})
const selectedMessage = ref<Message | null>(null)
const responseText = ref('')

const statusOptions = [
  { text: 'Todos', value: '' },
  { text: 'Pendiente', value: 'pending' },
  { text: 'Aceptado', value: 'accepted' },
  { text: 'Declinado', value: 'declined' },
  { text: 'Respondido', value: 'responded' },
]

const messages = computed(() => {
  return messagesStore.items.filter((m) => m.recipientId === 'admin')
})

const filteredMessages = computed(() => {
  return messages.value.filter((message) => {
    const matchSender =
      filters.value.sender === '' || message.senderName.toLowerCase().includes(filters.value.sender.toLowerCase())
    const matchStatus = filters.value.status === '' || message.status === filters.value.status
    const matchSubject =
      filters.value.subject === '' || message.subject.toLowerCase().includes(filters.value.subject.toLowerCase())
    return matchSender && matchStatus && matchSubject
  })
})

const formatDate = (date: Date | string) => {
  const d = new Date(date)
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: 'warning',
    accepted: 'success',
    declined: 'danger',
    responded: 'info',
  }
  return colors[status] || 'default'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: 'Pendiente',
    accepted: 'Aceptado',
    declined: 'Declinado',
    responded: 'Respondido',
  }
  return labels[status] || status
}

const openMessageDetails = (message: Message) => {
  selectedMessage.value = message
  responseText.value = ''
}

const acceptMessage = async (message: Message) => {
  const updated: Message = {
    ...message,
    status: 'accepted',
  }
  await messagesStore.update(updated)
  selectedMessage.value = updated
}

const declineMessage = async (message: Message) => {
  const updated: Message = {
    ...message,
    status: 'declined',
  }
  await messagesStore.update(updated)
  selectedMessage.value = updated
}

const respondMessage = async (message: Message) => {
  const updated: Message = {
    ...message,
    status: 'responded',
    adminResponse: responseText.value,
    adminResponseDate: new Date().toISOString(),
  }
  await messagesStore.update(updated)
  selectedMessage.value = updated
  responseText.value = ''
}

onMounted(async () => {
  await messagesStore.getAll()
})
</script>

<style scoped>
.va-card {
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
