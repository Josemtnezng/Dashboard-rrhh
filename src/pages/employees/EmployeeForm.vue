<template>
  <div class="p-4">
    <form @submit.prevent="onSubmit">
      <div class="mb-2">
        <label class="block">Nombre</label>
        <input v-model="local.firstName" class="w-full" />
      </div>
      <div class="mb-2">
        <label class="block">Apellido</label>
        <input v-model="local.lastName" class="w-full" />
      </div>
      <div class="mb-2">
        <label class="block">Email</label>
        <input v-model="local.email" type="email" class="w-full" />
      </div>
      <div class="mb-2">
        <label class="block">Posición</label>
        <input v-model="local.position" class="w-full" />
      </div>
      <div class="flex gap-2 mt-3">
        <button class="va-button" type="submit">Guardar</button>
        <button class="va-button-secondary" type="button" @click="$emit('cancel')">Cancelar</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import type { Employee } from './types'
const props = defineProps<{ employee?: Employee }>()
const emit = defineEmits<{
  (e: 'save', emp: Employee): void
  (e: 'cancel'): void
}>()

const local = reactive<Employee>(
  props.employee
    ? { ...props.employee }
    : ({
        id: '',
        firstName: '',
        lastName: '',
        fullName: '',
        email: '',
        country: '',
        position: '',
        active: true,
      } as Employee),
)

function onSubmit() {
  local.fullName = `${local.firstName} ${local.lastName}`
  emit('save', { ...local })
}
</script>
