<template>
  <div class="p-6 max-w-6xl mx-auto">
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">{{ $t('messages.title') }}</h1>
      <p class="text-gray-600">Gestiona tus comunicados con el administrador</p>
    </div>

    <!-- New Message Button -->
    <div class="mb-6">
      <button class="va-button" @click="showComposeForm = true">✉️ {{ $t('messages.compose') }}</button>
    </div>

    <!-- Messages List -->
    <VaCard>
      <div class="p-6">
        <h2 class="text-2xl font-bold mb-4">{{ $t('messages.title') }}</h2>

        <div v-if="messages.length === 0" class="text-center py-8 text-gray-500">
          {{ $t('messages.noMessages') }}
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="message in messages"
            :key="message.id"
            class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
            @click="selectedMessage = message"
          >
            <div class="flex justify-between items-start">
              <div class="flex-1">
                <p class="font-semibold text-lg">{{ message.subject }}</p>
                <p class="text-sm text-gray-600">{{ message.content.substring(0, 100) }}...</p>
                <p class="text-xs text-gray-500 mt-2">{{ formatDate(message.date) }}</p>
              </div>
              <VaChip :color="getStatusColor(message.status)" size="small">
                {{ getStatusLabel(message.status) }}
              </VaChip>
            </div>
          </div>
        </div>
      </div>
    </VaCard>

    <!-- Compose Message Modal -->
    <div v-if="showComposeForm" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <VaCard class="w-full max-w-2xl">
        <div class="p-6">
          <h2 class="text-2xl font-bold mb-4">{{ $t('messages.compose') }}</h2>

          <form class="space-y-4" @submit.prevent="sendMessage">
            <div>
              <label class="block text-sm font-medium mb-2">{{ $t('messages.subject') }}</label>
              <VaInput v-model="newMessage.subject" :placeholder="$t('messages.subject')" />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">{{ $t('messages.content') }}</label>
              <textarea
                v-model="newMessage.content"
                :placeholder="$t('messages.message')"
                class="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="6"
              />
            </div>

            <div class="flex gap-3 justify-end">
              <button
                type="button"
                class="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                @click="showComposeForm = false"
              >
                {{ $t('vuestic.cancel') }}
              </button>
              <button
                type="submit"
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                :disabled="!newMessage.subject || !newMessage.content"
              >
                {{ $t('messages.send') }}
              </button>
            </div>
          </form>
        </div>
      </VaCard>
    </div>

    <!-- Message Details Modal -->
    <div v-if="selectedMessage" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <VaCard class="w-full max-w-2xl">
        <div class="p-6">
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-2xl font-bold">{{ selectedMessage.subject }}</h2>
            <button class="text-2xl text-gray-400 hover:text-gray-600" @click="selectedMessage = null">✕</button>
          </div>

          <div class="bg-gray-50 p-4 rounded-lg mb-4">
            <p class="text-sm text-gray-600 mb-2">
              <strong>{{ $t('messages.from') }}:</strong> {{ selectedMessage.senderName }}
            </p>
            <p class="text-sm text-gray-600 mb-4">
              <strong>{{ $t('timesheets.date') }}:</strong> {{ formatDate(selectedMessage.date) }}
            </p>
            <p class="whitespace-pre-wrap">{{ selectedMessage.content }}</p>
          </div>

          <div
            v-if="selectedMessage.status === 'responded'"
            class="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200"
          >
            <p class="text-sm font-semibold text-blue-800 mb-2">💬 {{ $t('messages.responses') }}</p>
            <p class="text-sm text-gray-600 mb-2">
              <strong>{{ $t('messages.from') }}:</strong> Administrador
            </p>
            <p class="text-sm text-gray-600 mb-2">
              <strong>{{ $t('timesheets.date') }}:</strong>
              {{ formatDate(selectedMessage.adminResponseDate || '') }}
            </p>
            <p class="whitespace-pre-wrap text-gray-700">{{ selectedMessage.adminResponse }}</p>
          </div>

          <div class="flex gap-3 justify-end">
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
import { useAuthStore } from '../../stores/auth'
import type { Message } from './types'

const { t: $t } = useI18n()
const messagesStore = useMessagesStore()
const authStore = useAuthStore()
const showComposeForm = ref(false)
const selectedMessage = ref<Message | null>(null)
const newMessage = ref({
  subject: '',
  content: '',
})

const messages = computed(() => {
  return messagesStore.items.filter((m) => m.senderId === authStore.current?.id)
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

const sendMessage = async () => {
  const message: Message = {
    id: '',
    senderId: authStore.current?.id || '',
    senderName: authStore.current?.name || '',
    recipientId: 'admin',
    recipientName: 'Administrador',
    subject: newMessage.value.subject,
    content: newMessage.value.content,
    date: new Date().toISOString(),
    status: 'pending',
  }

  await messagesStore.add(message)
  newMessage.value = { subject: '', content: '' }
  showComposeForm.value = false
}

onMounted(async () => {
  await messagesStore.getAll()
})
</script>

<style scoped>
.va-button {
  padding: 10px 20px;
  background-color: #1e88e5;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.va-button:hover {
  background-color: #1565c0;
}

.va-card {
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
