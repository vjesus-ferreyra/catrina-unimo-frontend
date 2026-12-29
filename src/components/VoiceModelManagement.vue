<script setup lang="ts">
import { ref } from 'vue'

const notice = ref('')
</script>

<template>
  <section class="space-y-5">
    <div class="border-b border-gray-300 pb-4">
      <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Modelos de Voz y Licencias</h1>
      <p class="mt-1 text-sm text-gray-600">Administración de voces Piper TTS y proyectos de voces institucionales.</p>
    </div>

    <p class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">Modelos de ejemplo; disponibilidad y licencias deben confirmarse con el backend y sus responsables.</p>
    <p v-if="notice" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">{{ notice }}</p>

    <section class="space-y-4 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
      <h2 class="text-xs font-extrabold uppercase text-montrer">Voces Disponibles</h2>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article class="flex items-center justify-between gap-3 rounded-xl border border-gray-300 bg-gray-50 p-4">
          <div>
            <h3 class="text-sm font-bold text-gray-900">es_MX-ald-medium (Piper)</h3>
            <p class="mt-1 text-xs text-gray-500">Español México • Licencia MIT</p>
          </div>
          <span class="shrink-0 rounded border border-gray-300 bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-600">Por verificar</span>
        </article>
        <article class="flex items-center justify-between gap-3 rounded-xl border border-gray-300 bg-gray-50 p-4">
          <div>
            <h3 class="text-sm font-bold text-gray-900">Voz Oficial Universidad Montrer</h3>
            <p class="mt-1 text-xs text-gray-500">Grabación en Estudio UNIMO</p>
          </div>
          <span class="shrink-0 rounded bg-gray-200 px-2.5 py-1 text-xs font-bold text-gray-600">Fase 3 (Planeado)</span>
        </article>
      </div>
      <button type="button" class="rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-200" @click="notice = 'La edición de voces se habilitará al definir el endpoint de administración de modelos.'">
        Administrar modelos
      </button>
    </section>
  </section>
</template>
