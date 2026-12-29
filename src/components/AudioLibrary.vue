<script setup lang="ts">
import { computed, ref } from 'vue'

type AudioKind = 'Monólogo' | 'Diálogo (2 Voces)'

const audioRows = [
  { id: 1, name: 'Lección_Montrer_v1.mp3', kind: 'Monólogo' as AudioKind, voice: 'es_MX - Voz Masculina', duration: '01:45 min', date: '21 Oct 2026' },
  { id: 2, name: 'Podcast_Bienvenida_Montrer.wav', kind: 'Diálogo (2 Voces)' as AudioKind, voice: 'es_MX (Masc / Fem)', duration: '03:12 min', date: '20 Oct 2026' },
]

const query = ref('')
const filter = ref<'Todos' | AudioKind>('Todos')
const notice = ref('')
const visibleRows = computed(() =>
  audioRows.filter((row) => {
    const matchesText = `${row.name} ${row.voice}`.toLocaleLowerCase('es-MX').includes(query.value.toLocaleLowerCase('es-MX'))
    return matchesText && (filter.value === 'Todos' || row.kind === filter.value)
  }),
)

function cycleFilter() {
  filter.value = filter.value === 'Todos' ? 'Monólogo' : filter.value === 'Monólogo' ? 'Diálogo (2 Voces)' : 'Todos'
}

function explainDemoAction(action: string) {
  notice.value = `${action}: los registros mostrados son de demostración y no incluyen archivos de audio conectados.`
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-col justify-between gap-3 border-b border-gray-300 pb-4 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Biblioteca de Audios y Historial</h1>
        <p class="mt-1 text-sm text-gray-600">Administración y descarga de archivos de voz procesados.</p>
      </div>
      <div class="flex items-center gap-2">
        <label class="sr-only" for="audio-search">Buscar audio</label>
        <input id="audio-search" v-model="query" type="search" placeholder="Buscar audio..." class="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none focus:border-montrer sm:w-48 sm:flex-none" />
        <button type="button" class="inline-flex items-center gap-2 rounded-lg bg-gray-200 px-3 py-2 text-xs font-bold text-gray-800 transition hover:bg-gray-300" :aria-label="`Filtro actual: ${filter}`" @click="cycleFilter">
          <svg class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3 5h18l-7 8v5l-4 2v-7L3 5Z" />
          </svg>
          <span class="hidden sm:inline">{{ filter }}</span>
        </button>
      </div>
    </div>

    <p class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">Registros de demostración; el historial real se cargará al conectar el backend.</p>
    <p v-if="notice" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">{{ notice }}</p>

    <div class="overflow-x-auto rounded-xl border border-gray-300 bg-white shadow-sm">
      <table class="w-full min-w-[760px] text-left text-xs text-gray-700">
        <thead class="bg-montrer-darker font-bold uppercase tracking-wider text-white">
          <tr>
            <th class="p-3.5">Nombre del Archivo</th>
            <th class="p-3.5">Tipo</th>
            <th class="p-3.5">Voz Asignada</th>
            <th class="p-3.5">Duración</th>
            <th class="p-3.5">Fecha</th>
            <th class="p-3.5 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-for="row in visibleRows" :key="row.id" class="transition hover:bg-gray-50">
            <td class="whitespace-nowrap p-3.5 font-bold text-gray-900">
              <span class="mr-2 inline-flex size-5 items-center justify-center rounded bg-montrer-soft text-montrer" aria-hidden="true">♫</span>{{ row.name }}
            </td>
            <td class="whitespace-nowrap p-3.5">
              <span class="rounded border px-2 py-0.5 text-[10px] font-bold" :class="row.kind === 'Monólogo' ? 'border-montrer/20 bg-montrer-soft text-montrer' : 'border-black bg-black text-white'">{{ row.kind }}</span>
            </td>
            <td class="whitespace-nowrap p-3.5">{{ row.voice }}</td>
            <td class="whitespace-nowrap p-3.5 font-semibold">{{ row.duration }}</td>
            <td class="whitespace-nowrap p-3.5">{{ row.date }}</td>
            <td class="whitespace-nowrap p-3.5 text-right">
              <div class="flex justify-end gap-3">
                <button type="button" class="text-gray-700 transition hover:text-montrer" aria-label="Reproducir audio" @click="explainDemoAction('Reproducción')">
                  <svg class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5a1 1 0 0 1 1.5-.86l11 6.5a2.15 2.15 0 0 1 0 3.72l-11 6.5A1 1 0 0 1 7 19.5v-15Z" /></svg>
                </button>
                <button type="button" class="text-gray-700 transition hover:text-montrer" aria-label="Descargar audio" @click="explainDemoAction('Descarga')">
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3" /></svg>
                </button>
                <button type="button" class="text-gray-400 transition hover:text-red-600" aria-label="Eliminar audio" @click="explainDemoAction('Eliminación')">
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="visibleRows.length === 0">
            <td colspan="6" class="p-8 text-center text-sm text-gray-500">No hay audios que coincidan con la búsqueda.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
