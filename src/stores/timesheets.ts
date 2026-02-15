import { defineStore } from 'pinia'
import { getTimesheets, addTimesheet, updateTimesheet, removeTimesheet } from '../data/pages/timesheets'
import type { Timesheet } from '../pages/timesheets/types'

export const useTimesheetsStore = defineStore('timesheets', {
  state: () => ({
    items: [] as Timesheet[],
    pagination: { page: 1, perPage: 10, total: 0 },
  }),

  actions: {
    async getAll() {
      const { data, pagination } = await getTimesheets()
      this.items = data
      this.pagination = pagination
    },

    async add(timesheet: Timesheet) {
      const [newTimesheet] = await addTimesheet(timesheet)
      this.items.unshift(newTimesheet)
      return newTimesheet
    },

    async update(timesheet: Timesheet) {
      const [updated] = await updateTimesheet(timesheet)
      const index = this.items.findIndex(({ id }) => id === timesheet.id)
      if (index !== -1) this.items.splice(index, 1, updated)
      return updated
    },

    async remove(timesheet: Timesheet) {
      const removed = await removeTimesheet(timesheet)
      if (removed) {
        const index = this.items.findIndex(({ id }) => id === timesheet.id)
        if (index !== -1) this.items.splice(index, 1)
      }
    },
  },
})
