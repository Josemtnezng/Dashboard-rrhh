import { Employee } from '../../pages/employees/types'
import seed from '../employeesSeed'

const STORAGE_KEY = 'employees_v1'

const load = (): Employee[] => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as Employee[]
    } catch (e) {
      console.error('Failed to parse employees from localStorage', e)
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
  return seed as Employee[]
}

const save = (items: Employee[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items))

export type Pagination = {
  page: number
  perPage: number
  total: number
}

export const getEmployees = async (filters: Partial<Pagination & { search?: string }>) => {
  const { page = 1, perPage = 10, search = '' } = filters || {}
  let items = load()
  if (search) {
    items = items.filter(
      (e) =>
        e.fullName.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase()),
    )
  }
  const start = (page - 1) * perPage
  const data = items.slice(start, start + perPage)
  return { data, pagination: { page, perPage, total: items.length } }
}

export const addEmployee = async (employee: Employee) => {
  const items = load()
  items.unshift(employee)
  save(items)
  return [employee]
}

export const updateEmployee = async (employee: Employee) => {
  const items = load()
  const idx = items.findIndex((i) => i.id === employee.id)
  if (idx !== -1) {
    items.splice(idx, 1, employee)
    save(items)
    return [employee]
  }
  throw new Error('Employee not found')
}

export const removeEmployee = async (employee: Employee) => {
  const items = load()
  const idx = items.findIndex((i) => i.id === employee.id)
  if (idx !== -1) {
    items.splice(idx, 1)
    save(items)
    return true
  }
  return false
}
