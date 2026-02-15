const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`

export const initialEmployees = [
  {
    id: makeId(),
    firstName: 'María',
    lastName: 'González',
    fullName: 'María González',
    email: 'maria.gonzalez@example.com',
    country: 'Argentina',
    position: 'Analista de RRHH',
    active: true,
  },
  {
    id: makeId(),
    firstName: 'Carlos',
    lastName: 'López',
    fullName: 'Carlos López',
    email: 'carlos.lopez@example.com',
    country: 'Chile',
    position: 'Recruiter',
    active: true,
  },
  {
    id: makeId(),
    firstName: 'Ana',
    lastName: 'Martínez',
    fullName: 'Ana Martínez',
    email: 'ana.martinez@example.com',
    country: 'Perú',
    position: 'Coordinadora',
    active: true,
  },
]

export default initialEmployees
