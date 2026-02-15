import { defineStore } from 'pinia'
import { getMessages, addMessage, updateMessage, removeMessage } from '../data/pages/messages'
import type { Message } from '../pages/messages/types'

export const useMessagesStore = defineStore('messages', {
  state: () => ({
    items: [] as Message[],
    pagination: { page: 1, perPage: 10, total: 0 },
  }),

  actions: {
    async getAll() {
      const { data, pagination } = await getMessages()
      this.items = data
      this.pagination = pagination
    },

    async add(message: Message) {
      const [newMessage] = await addMessage(message)
      this.items.unshift(newMessage)
      return newMessage
    },

    async update(message: Message) {
      const [updated] = await updateMessage(message)
      const index = this.items.findIndex(({ id }) => id === message.id)
      if (index !== -1) this.items.splice(index, 1, updated)
      return updated
    },

    async remove(message: Message) {
      const removed = await removeMessage(message)
      if (removed) {
        const index = this.items.findIndex(({ id }) => id === message.id)
        if (index !== -1) this.items.splice(index, 1)
      }
    },
  },
})
