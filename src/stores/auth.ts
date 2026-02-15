import { defineStore } from 'pinia'
import seed from '../data/authUsers'

const STORAGE_KEY = 'auth_current_user'
const USERS_KEY = 'auth_users_v1'

type AuthUser = { id: string; email: string; password: string; role: string; name?: string }

const loadUsers = (): AuthUser[] => {
  const raw = localStorage.getItem(USERS_KEY)
  if (raw) return JSON.parse(raw)
  localStorage.setItem(USERS_KEY, JSON.stringify(seed))
  return seed as AuthUser[]
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    current:
      typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY)
        ? JSON.parse(localStorage.getItem(STORAGE_KEY) as string)
        : null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.current,
    role: (state) => (state.current ? state.current.role : null),
  },

  actions: {
    login(email: string, password: string) {
      const users = loadUsers()
      const found = users.find((u) => u.email === email && u.password === password)
      if (found) {
        this.current = { id: found.id, email: found.email, role: found.role, name: found.name }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.current))
        return true
      }
      return false
    },

    logout() {
      this.current = null
      localStorage.removeItem(STORAGE_KEY)
    },

    getCurrent() {
      return this.current
    },
  },
})
