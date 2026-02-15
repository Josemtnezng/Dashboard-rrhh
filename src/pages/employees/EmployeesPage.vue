<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl">Empleados</h2>
      <div>
        <button class="va-button" @click="newEmployee">Nuevo empleado</button>
      </div>
    </div>

    <table class="w-full border-collapse">
      <thead>
        <tr>
          <th class="text-left p-2">Nombre</th>
          <th class="text-left p-2">Email</th>
          <th class="text-left p-2">Posición</th>
          <th class="text-left p-2">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="emp in employees" :key="emp.id" class="border-t">
          <td class="p-2">{{ emp.fullName }}</td>
          <td class="p-2">{{ emp.email }}</td>
          <td class="p-2">{{ emp.position }}</td>
          <td class="p-2">
            <button class="va-button-secondary mr-2" @click="edit(emp)">Editar</button>
            <button class="va-button-danger" @click="remove(emp)">Eliminar</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="showForm" class="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div class="bg-white rounded shadow-lg w-96">
        <EmployeeForm :employee="editing" @save="onSave" @cancel="closeForm" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useEmployeesStore } from '../../stores/employees'
import EmployeeForm from './EmployeeForm.vue'
import type { Employee } from './types'

const store = useEmployeesStore()
const employees = ref<Employee[]>([])
const showForm = ref(false)
const editing = ref<Employee | undefined>(undefined)

onMounted(async () => {
  await store.getAll()
  employees.value = store.items
})

function newEmployee() {
  editing.value = undefined
  showForm.value = true
}

function edit(emp: Employee) {
  editing.value = { ...emp }
  showForm.value = true
}

async function remove(emp: Employee) {
  if (!confirm('Eliminar empleado?')) return
  await store.remove(emp)
  employees.value = [...store.items]
}

async function onSave(emp: Employee) {
  if (!emp.id) emp.id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
  if (editing.value) {
    await store.update(emp)
  } else {
    await store.add(emp)
  }
  employees.value = [...store.items]
  closeForm()
}

function closeForm() {
  showForm.value = false
  editing.value = undefined
}
</script>
