import type { Timesheet } from '../../pages/timesheets/types'

const sampleTimesheets: Timesheet[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: 'John Doe',
    checkInTime: '2024-02-15 08:00:00',
    checkOutTime: '2024-02-15 17:00:00',
    checkInLocation: {
      latitude: 40.7128,
      longitude: -74.006,
      address: '123 Main St, New York, NY',
    },
    checkOutLocation: {
      latitude: 40.7128,
      longitude: -74.006,
      address: '123 Main St, New York, NY',
    },
    date: '2024-02-15',
    status: 'closed',
  },
  {
    id: '2',
    employeeId: '2',
    employeeName: 'Jane Smith',
    checkInTime: '2024-02-15 08:30:00',
    checkInLocation: {
      latitude: 40.7128,
      longitude: -74.006,
      address: '456 Oak Ave, New York, NY',
    },
    date: '2024-02-15',
    status: 'open',
  },
]

export const getTimesheets = async (): Promise<{ data: Timesheet[]; pagination: any }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: sampleTimesheets,
        pagination: { page: 1, perPage: 10, total: sampleTimesheets.length },
      })
    }, 300)
  })
}

export const addTimesheet = async (timesheet: Timesheet): Promise<Timesheet[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newTimesheet = {
        ...timesheet,
        id: Math.random().toString(36).substr(2, 9),
      }
      resolve([newTimesheet])
    }, 300)
  })
}

export const updateTimesheet = async (timesheet: Timesheet): Promise<Timesheet[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([timesheet])
    }, 300)
  })
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const removeTimesheet = async (_timesheet: Timesheet): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, 300)
  })
}
