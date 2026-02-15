import { defineStore } from 'pinia'
import { getEmployees, addEmployee, updateEmployee, removeEmployee } from '../data/pages/employees'
import type { Employee } from '../pages/employees/types'

export const useEmployeesStore = defineStore('employees', {
  state: () => ({
    items: [] as Employee[],
    pagination: { page: 1, perPage: 10, total: 0 },
  }),

  actions: {
    async getAll(options: { pagination?: { page: number; perPage: number }; filters?: { search?: string } } = {}) {
      const { data, pagination } = await getEmployees({ ...(options.pagination || {}), ...(options.filters || {}) })
      this.items = data
      this.pagination = pagination
    },

    async add(employee: Employee) {
      const [newEmployee] = await addEmployee(employee)
      this.items.unshift(newEmployee)
      return newEmployee
    },

    async update(employee: Employee) {
      const [updated] = await updateEmployee(employee)
      const index = this.items.findIndex(({ id }) => id === employee.id)
      if (index !== -1) this.items.splice(index, 1, updated)
      return updated
    },

    async remove(employee: Employee) {
      const removed = await removeEmployee(employee)
      if (removed) {
        const index = this.items.findIndex(({ id }) => id === employee.id)
        if (index !== -1) this.items.splice(index, 1)
      }
    },
  },
})
