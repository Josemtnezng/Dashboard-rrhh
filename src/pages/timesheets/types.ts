export interface Timesheet {
  id: string
  employeeId: string
  employeeName: string
  checkInTime?: Date | string
  checkOutTime?: Date | string
  checkInLocation?: { latitude: number; longitude: number; address: string }
  checkOutLocation?: { latitude: number; longitude: number; address: string }
  date: Date | string
  status: 'open' | 'closed'
}

export interface TimesheetRecord extends Timesheet {}
