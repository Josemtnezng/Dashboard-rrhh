import type { Message } from '../../pages/messages/types'

const sampleMessages: Message[] = [
  {
    id: '1',
    senderId: '1',
    senderName: 'John Doe',
    recipientId: 'admin',
    recipientName: 'Administrator',
    subject: 'Solicitud de permiso',
    content: 'Necesito permiso para ausentarme el próximo viernes',
    date: '2024-02-15 10:30:00',
    status: 'pending',
  },
  {
    id: '2',
    senderId: '2',
    senderName: 'Jane Smith',
    recipientId: 'admin',
    recipientName: 'Administrator',
    subject: 'Problema técnico',
    content: 'El sistema de fichajes no funciona correctamente',
    date: '2024-02-14 14:45:00',
    status: 'responded',
    adminResponse: 'El problema ha sido resuelto. Por favor, intenta de nuevo.',
    adminResponseDate: '2024-02-14 15:20:00',
  },
]

export const getMessages = async (): Promise<{ data: Message[]; pagination: any }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: sampleMessages,
        pagination: { page: 1, perPage: 10, total: sampleMessages.length },
      })
    }, 300)
  })
}

export const addMessage = async (message: Message): Promise<Message[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newMessage = {
        ...message,
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
      }
      resolve([newMessage])
    }, 300)
  })
}

export const updateMessage = async (message: Message): Promise<Message[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([message])
    }, 300)
  })
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const removeMessage = async (_message: Message): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, 300)
  })
}
