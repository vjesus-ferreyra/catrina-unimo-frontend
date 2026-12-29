<script setup lang="ts">
import { ref } from 'vue'
import type { DialogueAudioInput, GeneratedAudio } from '../services/ttsApi'

interface DialogueLine {
  id: number
  speaker: 'A' | 'B'
  text: string
}

const props = defineProps<{
  busy: boolean
  result: GeneratedAudio | null
  resultUrl: string | null
}>()

const emit = defineEmits<{
  back: []
  generate: [payload: DialogueAudioInput]
}>()

const voiceA = ref('es_MX_1')
const voiceB = ref('es_MX_2')
const nextSpeaker = ref<'A' | 'B'>('A')
const lines = ref<DialogueLine[]>([
  { id: 1, speaker: 'A', text: 'Hola Laura, ¿listas las pruebas del motor Piper TTS para la Universidad Montrer?' },
  { id: 2, speaker: 'B', text: '¡Hola Profesor! Sí, hemos generado las voces sintéticas y la pronunciación es natural.' },
])
const notice = ref('')
let nextId = 3

function addLine() {
  lines.value.push({ id: nextId++, speaker: nextSpeaker.value, text: '' })
  nextSpeaker.value = nextSpeaker.value === 'A' ? 'B' : 'A'
}

function removeLine(id: number) {
  if (lines.value.length > 1) lines.value = lines.value.filter((line) => line.id !== id)
}

function generate() {
  const utterances = lines.value.filter((line) => line.text.trim())
  if (!utterances.length) {
    notice.value = 'Agrega texto en al menos una intervención para generar el podcast.'
    return
  }

  notice.value = ''
  emit('generate', {
    voiceA: voiceA.value,
    voiceB: voiceB.value,
    utterances: utterances.map(({ speaker, text }) => ({ speaker, text })),
  })
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-col justify-between gap-3 border-b border-gray-300 pb-4 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Podcast Institucional (2 Interlocutores)</h1>
        <p class="mt-1 text-sm text-gray-600">Configuración de diálogos alternados entre dos voces sintéticas.</p>
      </div>
      <button type="button" class="inline-flex items-center gap-2 self-start rounded-lg bg-gray-200 px-3 py-2 text-xs font-bold text-gray-800 transition hover:bg-gray-300" @click="emit('back')">
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="m15 18-6-6 6-6M9 12h12" />
        </svg>
        Volver a Monólogo
      </button>
    </div>

    <div class="space-y-4 rounded-xl border border-gray-300 bg-white p-4 shadow-sm sm:p-5">
      <div class="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 md:grid-cols-2">
        <div class="flex min-w-0 items-center gap-3">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-montrer text-xs font-extrabold text-white">A</span>
          <div class="min-w-0 flex-1">
            <label for="voice-a" class="block text-[11px] font-bold text-gray-700">Interlocutor 1 (Voz Masculina)</label>
            <select id="voice-a" v-model="voiceA" class="mt-1 w-full rounded border border-gray-300 bg-white p-2 text-xs font-medium outline-none focus:border-montrer focus:ring-1 focus:ring-montrer">
              <option value="es_MX_1">es_MX - Prof. Montrer (Masculino)</option>
              <option value="es_MX_2">es_MX - Voz Femenina (Piper)</option>
              <option value="es_ES_1">es_ES - Voz Neutra Académica</option>
            </select>
          </div>
        </div>

        <div class="flex min-w-0 items-center gap-3">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-black text-xs font-extrabold text-white">B</span>
          <div class="min-w-0 flex-1">
            <label for="voice-b" class="block text-[11px] font-bold text-gray-700">Interlocutor 2 (Voz Femenina)</label>
            <select id="voice-b" v-model="voiceB" class="mt-1 w-full rounded border border-gray-300 bg-white p-2 text-xs font-medium outline-none focus:border-montrer focus:ring-1 focus:ring-montrer">
              <option value="es_MX_2">es_MX - Alumna Montrer (Femenina)</option>
              <option value="es_MX_1">es_MX - Voz Masculina (Piper)</option>
              <option value="es_ES_1">es_ES - Voz Neutra Académica</option>
            </select>
          </div>
        </div>
      </div>

      <article
        v-for="line in lines"
        :key="line.id"
        class="flex items-start gap-3 rounded-xl border p-4"
        :class="line.speaker === 'A' ? 'border-montrer/20 bg-montrer-soft/50' : 'border-gray-200 bg-gray-100'"
      >
        <span class="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white" :class="line.speaker === 'A' ? 'bg-montrer' : 'bg-black'">
          {{ line.speaker }}
        </span>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center justify-between gap-3 text-xs font-bold text-gray-600">
            <label :for="`dialogue-${line.id}`">{{ line.speaker === 'A' ? 'Profesor (Voz A)' : 'Estudiante (Voz B)' }}</label>
            <button type="button" class="rounded p-1 text-gray-400 transition hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40" :disabled="lines.length === 1" :aria-label="`Eliminar intervención ${line.id}`" @click="removeLine(line.id)">
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
              </svg>
            </button>
          </div>
          <textarea :id="`dialogue-${line.id}`" v-model="line.text" rows="2" class="w-full resize-y rounded-lg border border-gray-200 bg-white p-2.5 text-sm outline-none focus:border-montrer focus:ring-1 focus:ring-montrer" :placeholder="`Intervención Voz ${line.speaker}...`" />
        </div>
      </article>

      <p v-if="notice" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">{{ notice }}</p>

      <div class="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
        <button type="button" class="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-gray-200 bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-800 transition hover:bg-montrer-soft" @click="addLine">
          <svg class="size-4 text-montrer" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M12 5v14m-7-7h14" />
          </svg>
          Añadir Intervención
        </button>
        <button type="button" class="inline-flex items-center justify-center gap-2 rounded-lg bg-montrer px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-montrer-dark disabled:cursor-wait disabled:opacity-60" :disabled="props.busy" @click="generate">
          <svg v-if="props.busy" class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
          </svg>
          {{ props.busy ? 'Generando podcast…' : 'Generar Podcast Completo' }}
        </button>
      </div>

      <section v-if="props.result && props.resultUrl" class="space-y-2 border-t border-gray-200 pt-4">
        <h2 class="text-sm font-bold text-gray-900">Podcast generado: {{ props.result.filename }}</h2>
        <audio class="w-full" controls :src="props.resultUrl">Tu navegador no puede reproducir este archivo de audio.</audio>
        <a class="inline-flex items-center gap-2 text-sm font-semibold text-montrer hover:underline" :href="props.resultUrl" :download="props.result.filename">
          Descargar podcast
        </a>
      </section>
    </div>
  </section>
</template>
