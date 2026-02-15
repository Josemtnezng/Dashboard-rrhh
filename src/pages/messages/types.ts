export interface Message {
  id: string
  senderId: string
  senderName: string
  recipientId: string
  recipientName: string
  subject: string
  content: string
  date: Date | string
  status: 'pending' | 'accepted' | 'declined' | 'responded'
  adminResponse?: string
  adminResponseDate?: Date | string
}

export interface MessageRecord extends Message {}
