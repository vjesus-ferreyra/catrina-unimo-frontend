<script setup lang="ts">
import { ref } from 'vue'

const showForm = ref(false)
const notice = ref('')
const email = ref('')
const role = ref('Creador TTS')

function submitRegistration() {
  notice.value = `No se guardó ${email.value || 'el usuario'}: el endpoint de gestión de usuarios aún no está conectado.`
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-col justify-between gap-3 border-b border-gray-300 pb-4 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Usuarios y Auditoría de Audios</h1>
        <p class="mt-1 text-sm text-gray-600">Control de acceso y seguimiento de actividades por usuario.</p>
      </div>
      <button type="button" class="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-montrer px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-montrer-dark" @click="showForm = true">
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm9-3v6m-3-3h6" />
        </svg>
        Registrar Usuario
      </button>
    </div>

    <p class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">Usuario y actividad de ejemplo; el registro y la auditoría requieren conexión al backend.</p>
    <p v-if="notice" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">{{ notice }}</p>

    <div class="overflow-x-auto rounded-xl border border-gray-300 bg-white shadow-sm">
      <table class="w-full min-w-[700px] text-left text-xs text-gray-700">
        <thead class="bg-montrer-darker font-bold uppercase text-white">
          <tr>
            <th class="p-3.5">Usuario Institucional</th>
            <th class="p-3.5">Rol</th>
            <th class="p-3.5">Audios Generados</th>
            <th class="p-3.5">Último Acceso</th>
            <th class="p-3.5 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr class="divide-x divide-gray-100">
            <td class="p-3.5 font-bold text-gray-900">
              <span class="mr-2 inline-flex size-7 items-center justify-center rounded-full bg-montrer text-[10px] text-white">AM</span>
              Ana Martínez (ana.martinez@unimo.edu.mx)
            </td>
            <td class="p-3.5"><span class="rounded border border-gray-300 bg-gray-100 px-2 py-0.5 font-bold text-gray-800">Creador TTS</span></td>
            <td class="p-3.5 font-semibold">64 audios</td>
            <td class="p-3.5">Hace 10 min</td>
            <td class="p-3.5 text-right">
              <button type="button" class="font-bold text-montrer hover:underline" @click="notice = 'El historial por usuario aparecerá al conectar el endpoint de auditoría.'">Ver Historial</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" @click.self="showForm = false">
      <form class="w-full max-w-md space-y-4 rounded-xl bg-white p-5 shadow-xl" aria-labelledby="register-title" @submit.prevent="submitRegistration">
        <div class="flex items-center justify-between gap-3">
          <h2 id="register-title" class="text-lg font-bold text-gray-900">Registrar Usuario</h2>
          <button type="button" class="rounded p-1 text-gray-500 hover:bg-gray-100" aria-label="Cerrar formulario" @click="showForm = false">✕</button>
        </div>
        <p class="text-xs text-gray-600">Formulario de vista previa. No se guardarán cambios sin el endpoint de usuarios.</p>
        <label class="block text-xs font-semibold text-gray-700">
          Correo institucional
          <input v-model="email" type="email" required placeholder="nombre@unimo.edu.mx" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-montrer focus:ring-1 focus:ring-montrer" />
        </label>
        <label class="block text-xs font-semibold text-gray-700">
          Rol
          <select v-model="role" class="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-montrer focus:ring-1 focus:ring-montrer">
            <option>Creador TTS</option>
            <option>Supervisor</option>
            <option>Administrador</option>
          </select>
        </label>
        <p class="text-xs text-gray-500">Rol seleccionado: {{ role }}</p>
        <div class="flex justify-end gap-2">
          <button type="button" class="rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200" @click="showForm = false">Cancelar</button>
          <button type="submit" class="rounded-lg bg-montrer px-3 py-2 text-xs font-bold text-white hover:bg-montrer-dark">Guardar usuario</button>
        </div>
      </form>
    </div>
  </section>
</template>
