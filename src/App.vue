<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AudioLibrary from './components/AudioLibrary.vue'
import PodcastStudio from './components/PodcastStudio.vue'
import PiperServerDashboard from './components/PiperServerDashboard.vue'
import ProductionDashboard from './components/ProductionDashboard.vue'
import UserManagement from './components/UserManagement.vue'
import UserProfile from './components/UserProfile.vue'
import VoiceModelManagement from './components/VoiceModelManagement.vue'
import { MAX_GENERATION_CHARACTERS } from './constants'
import { generateAudio, generateDialogueAudio, normalizeText, type DialogueAudioInput, type GeneratedAudio } from './services/ttsApi'

type AppView = 'tts' | 'podcast' | 'library' | 'production' | 'users' | 'server' | 'models' | 'profile'

const sampleText =
  'Bienvenidos a la Universidad Montrer. En esta lección abordaremos la desacoplación del frontend en Vue.js con el backend en Python y el motor local Piper TTS. Recuerda verificar la acentuación de los términos institucionales para garantizar la máxima precisión fonética.'

const voices = [
  { id: 'es_MX_1', label: 'Voz Masculina - México (Piper es_MX-ald-medium)' },
  { id: 'es_MX_2', label: 'Voz Femenina - México (Piper es_MX-carl-medium)' },
  { id: 'es_ES_1', label: 'Voz Neutra Académica (Piper es_ES)' },
]

const navigation: Array<{ id: AppView; label: string; icon: string }> = [
  { id: 'tts', label: 'Estudio TTS', icon: 'sparkles' },
  { id: 'library', label: 'Mis Audios & Descargas', icon: 'folder' },
  { id: 'production', label: 'Supervisión de Producción', icon: 'chart' },
  { id: 'users', label: 'Gestión de Usuarios', icon: 'users' },
  { id: 'server', label: 'Servidor Piper & Docker', icon: 'server' },
  { id: 'models', label: 'Modelos de Voz & Licencias', icon: 'sliders' },
]
const creatorLinks: Array<{ id: AppView; label: string }> = [
  { id: 'podcast', label: 'Podcast (2 Voces)' },
  { id: 'library', label: 'Mis Audios & Descargas' },
]
const supervisorLinks: Array<{ id: AppView; label: string }> = [
  { id: 'production', label: 'Proyectos de Producción' },
  { id: 'users', label: 'Gestión de Usuarios' },
]
const adminLinks: Array<{ id: AppView; label: string }> = [
  { id: 'server', label: 'Servidor Piper & Docker' },
  { id: 'models', label: 'Configuración de Modelos' },
]

const activeView = ref<AppView>('tts')
const scriptText = ref(sampleText)
const selectedVoice = ref(voices[0].id)
const speed = ref(1)
const sidebarOpen = ref(false)
const wireframeMode = ref(false)
const generating = ref(false)
const normalizing = ref(false)
const backendConnected = ref(false)
const feedback = ref<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
const pageNotice = ref<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
const audioResult = ref<GeneratedAudio | null>(null)
const audioUrl = ref<string | null>(null)
const podcastGenerating = ref(false)
const podcastResult = ref<GeneratedAudio | null>(null)
const podcastAudioUrl = ref<string | null>(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)

const scriptInput = ref<HTMLTextAreaElement | null>(null)
const audioPlayer = ref<HTMLAudioElement | null>(null)
const characterCount = computed(() => new Intl.NumberFormat('es-MX').format(scriptText.value.length))
const estimatedDuration = computed(() => formatTime(Math.ceil(scriptText.value.length / 14)))
const exceedsCharacterLimit = computed(() => scriptText.value.length > MAX_GENERATION_CHARACTERS)
const playbackProgress = computed(() =>
  duration.value > 0 ? Math.min((currentTime.value / duration.value) * 100, 100) : 0,
)
const audioSize = computed(() => {
  const size = audioResult.value?.blob.size ?? 0
  return size >= 1_000_000 ? `${(size / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1_000))} KB`
})

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60)
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

function navigateTo(view: AppView) {
  activeView.value = view
  sidebarOpen.value = false
  feedback.value = null
  pageNotice.value = null
}

function setPageNotice(message: string, type: 'success' | 'error' | 'info' = 'info') {
  pageNotice.value = { type, message }
}

function clearAudioResult() {
  if (audioPlayer.value && !audioPlayer.value.paused) audioPlayer.value.pause()
  if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
  audioResult.value = null
  audioUrl.value = null
  isPlaying.value = false
  currentTime.value = 0
  duration.value = 0
}

function clearPodcastResult() {
  if (podcastAudioUrl.value) URL.revokeObjectURL(podcastAudioUrl.value)
  podcastResult.value = null
  podcastAudioUrl.value = null
  pageNotice.value = null
}

watch([scriptText, selectedVoice, speed], () => {
  if (!audioResult.value) return
  clearAudioResult()
  if (feedback.value?.type === 'success') feedback.value = null
})

async function handlePodcastGenerate(input: DialogueAudioInput) {
  podcastGenerating.value = true
  pageNotice.value = null
  clearPodcastResult()

  try {
    const result = await generateDialogueAudio(input)
    podcastResult.value = result
    podcastAudioUrl.value = URL.createObjectURL(result.blob)
    backendConnected.value = true
    setPageNotice('Podcast generado correctamente.', 'success')
  } catch (error) {
    backendConnected.value = false
    setPageNotice(error instanceof Error ? error.message : 'No se pudo generar el podcast.', 'error')
  } finally {
    podcastGenerating.value = false
  }
}

async function handleGenerate() {
  if (!scriptText.value.trim()) {
    feedback.value = { type: 'error', message: 'Escribe el texto que deseas convertir a audio.' }
    return
  }
  if (exceedsCharacterLimit.value) {
    feedback.value = { type: 'error', message: `Reduce el texto a ${MAX_GENERATION_CHARACTERS.toLocaleString('es-MX')} caracteres o menos.` }
    return
  }

  clearAudioResult()
  generating.value = true
  feedback.value = null

  try {
    const result = await generateAudio({
      text: scriptText.value,
      voiceId: selectedVoice.value,
      speed: speed.value,
    })

    if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
    audioResult.value = result
    audioUrl.value = URL.createObjectURL(result.blob)
    currentTime.value = 0
    duration.value = 0
    backendConnected.value = true
    feedback.value = { type: 'success', message: 'Audio generado correctamente.' }
  } catch (error) {
    backendConnected.value = false
    feedback.value = {
      type: 'error',
      message: error instanceof Error ? error.message : 'No se pudo generar el audio.',
    }
  } finally {
    generating.value = false
  }
}

async function handleNormalize() {
  if (!scriptText.value.trim()) {
    feedback.value = { type: 'error', message: 'Escribe el texto que deseas normalizar.' }
    return
  }
  if (exceedsCharacterLimit.value) {
    feedback.value = { type: 'error', message: `Reduce el texto a ${MAX_GENERATION_CHARACTERS.toLocaleString('es-MX')} caracteres o menos.` }
    return
  }

  normalizing.value = true
  feedback.value = null

  try {
    const normalizedText = await normalizeText(scriptText.value)
    if (normalizedText.length > MAX_GENERATION_CHARACTERS) {
      throw new Error(`El texto normalizado supera el límite de ${MAX_GENERATION_CHARACTERS.toLocaleString('es-MX')} caracteres.`)
    }
    scriptText.value = normalizedText
    backendConnected.value = true
    feedback.value = { type: 'success', message: 'Pronunciación normalizada.' }
  } catch (error) {
    backendConnected.value = false
    feedback.value = {
      type: 'error',
      message: error instanceof Error ? error.message : 'No se pudo normalizar el texto.',
    }
  } finally {
    normalizing.value = false
  }
}

async function insertPause() {
  const input = scriptInput.value
  if (!input) return

  const start = input.selectionStart
  const end = input.selectionEnd
  const pause = '\n\n'
  const updatedText = `${scriptText.value.slice(0, start)}${pause}${scriptText.value.slice(end)}`
  if (updatedText.length > MAX_GENERATION_CHARACTERS) {
    feedback.value = { type: 'error', message: `La pausa superaría el límite de ${MAX_GENERATION_CHARACTERS.toLocaleString('es-MX')} caracteres.` }
    return
  }
  scriptText.value = updatedText

  await nextTick()
  input.focus()
  input.setSelectionRange(start + pause.length, start + pause.length)
}

async function togglePlayback() {
  const player = audioPlayer.value
  if (!player) return

  try {
    if (player.paused) await player.play()
    else player.pause()
  } catch (error) {
    feedback.value = {
      type: 'error',
      message: error instanceof Error ? `No se pudo reproducir el audio: ${error.message}` : 'No se pudo reproducir el audio.',
    }
  }
}

function syncPlayback() {
  if (!audioPlayer.value) return
  currentTime.value = audioPlayer.value.currentTime
  duration.value = Number.isFinite(audioPlayer.value.duration) ? audioPlayer.value.duration : 0
}

onBeforeUnmount(() => {
  clearAudioResult()
  clearPodcastResult()
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-gray-100 text-gray-900">
    <header class="flex min-h-12 flex-wrap items-center justify-between gap-3 bg-black px-4 py-2 text-sm text-white">
      <div class="flex items-center gap-3">
        <span class="rounded border border-montrer-accent bg-montrer px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide">
          Universidad Montrer
        </span>
        <span class="font-semibold text-gray-200">UNIMO Voice Studio v0.2</span>
      </div>

      <div class="flex items-center gap-3">
        <label class="flex items-center gap-2 rounded-lg border border-gray-800 bg-gray-900 px-3 py-1.5 text-xs">
          <span class="text-gray-400">Cambiar Rol:</span>
          <select aria-label="Rol actual" class="max-w-56 cursor-pointer bg-transparent font-semibold text-white focus:outline-none">
            <option class="bg-gray-900">Creador de Audios / TTS</option>
          </select>
        </label>
        <button
          type="button"
          class="rounded border border-gray-700 bg-gray-900 px-2.5 py-1 text-xs text-gray-300 transition hover:bg-gray-800"
          :aria-pressed="wireframeMode"
          @click="wireframeMode = !wireframeMode"
        >
          <svg class="mr-1 inline size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M9 21V9" />
          </svg>
          {{ wireframeMode ? 'Salir de Wireframe' : 'Modo Wireframe' }}
        </button>
      </div>
    </header>

    <header class="z-20 flex min-h-[76px] items-center justify-between gap-4 border-b border-montrer-dark bg-montrer-darker px-4 py-3 text-white shadow-md">
      <div class="flex shrink-0 items-center gap-3">
        <button
          type="button"
          class="rounded-lg p-2 text-gray-300 transition hover:bg-montrer-dark hover:text-white lg:hidden"
          aria-label="Abrir menú"
          @click="sidebarOpen = !sidebarOpen"
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div class="flex items-center gap-3">
          <div class="flex size-9 items-center justify-center rounded-lg border border-montrer-accent bg-montrer text-base font-black">UM</div>
          <div class="leading-tight">
            <span class="block text-sm font-extrabold tracking-tight">UNIVERSIDAD MONTRER</span>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-montrer-bright">UNIMO Voice Studio</span>
          </div>
        </div>
      </div>

      <nav class="hidden items-center gap-0.5 text-xs font-medium xl:flex" aria-label="Navegación principal">
        <button
          v-for="item in navigation"
          :key="item.label"
          type="button"
          class="flex max-w-36 items-center gap-2 rounded-lg px-2 py-2 text-center transition"
          :class="activeView === item.id ? 'bg-montrer text-white' : 'text-gray-300 hover:bg-montrer-dark hover:text-white'"
          :aria-current="activeView === item.id ? 'page' : undefined"
          @click="navigateTo(item.id)"
        >
          <svg v-if="item.icon === 'sparkles'" class="size-4 shrink-0 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
            <path d="m19 14 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z" />
          </svg>
          <svg v-else-if="item.icon === 'folder'" class="size-4 shrink-0 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M3 6h7l2 2h9v10H3z" />
          </svg>
          <svg v-else-if="item.icon === 'chart'" class="size-4 shrink-0 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M4 19V5m0 14h16" />
            <path d="m7 15 4-4 3 2 5-6" />
          </svg>
          <svg v-else-if="item.icon === 'users'" class="size-4 shrink-0 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="9" cy="8" r="3" />
            <path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1" />
          </svg>
          <svg v-else-if="item.icon === 'server'" class="size-4 shrink-0 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="3" y="4" width="18" height="6" rx="1" />
            <rect x="3" y="14" width="18" height="6" rx="1" />
            <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" />
          </svg>
          <svg v-else class="size-4 shrink-0 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M4 7h9m4 0h3M4 17h3m4 0h9" />
            <circle cx="15" cy="7" r="2" />
            <circle cx="9" cy="17" r="2" />
          </svg>
          <span class="leading-tight">{{ item.label }}</span>
        </button>
      </nav>

      <div class="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          class="relative rounded-full p-2 text-gray-300 transition hover:bg-montrer-dark hover:text-white"
          aria-label="Notificaciones"
          @click="setPageNotice('Las notificaciones se mostrarán cuando se conecte el servicio institucional.')"
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <span class="absolute right-1.5 top-1.5 size-2 rounded-full bg-montrer-bright" />
        </button>
        <div class="hidden h-6 w-px bg-montrer-dark sm:block" />
        <button
          type="button"
          class="hidden items-center gap-2 rounded-lg p-1.5 text-left transition hover:bg-montrer-dark sm:flex"
          @click="navigateTo('profile')"
        >
          <div class="flex size-8 items-center justify-center rounded-full border-2 border-montrer-bright bg-emerald-900 text-xs font-bold">AM</div>
          <span class="hidden sm:block">
            <span class="block text-xs font-bold">Ana Martínez</span>
            <span class="block text-[10px] text-montrer-bright">Desarrollador de Audios</span>
          </span>
          <svg class="hidden size-3 text-gray-400 sm:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
    </header>

    <div class="relative flex min-h-0 flex-1">
      <button
        v-if="sidebarOpen"
        type="button"
        class="fixed inset-0 z-20 bg-black/40 lg:hidden"
        aria-label="Cerrar menú"
        @click="sidebarOpen = false"
      />
      <aside
        class="fixed inset-y-0 left-0 z-30 flex w-60 -translate-x-full flex-col border-r border-gray-800 bg-black text-gray-300 transition-transform duration-200 lg:static lg:translate-x-0"
        :class="sidebarOpen ? 'translate-x-0' : ''"
      >
        <div class="border-b border-gray-900 p-4 text-[11px] font-bold uppercase tracking-wider text-montrer-bright">Menú Institucional</div>
        <div class="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-2 py-3">
          <div class="space-y-1">
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition"
              :class="activeView === 'tts' ? 'bg-montrer text-white' : 'text-gray-200 hover:bg-montrer hover:text-white'"
              :aria-current="activeView === 'tts' ? 'page' : undefined"
              @click="navigateTo('tts')"
            >
              <svg class="size-4 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M12 3v18m6-15-12 9m12 3L6 6" />
                <circle cx="12" cy="12" r="9" />
              </svg>
              Generador Texto a Voz
            </button>
            <button
              v-for="item in creatorLinks"
              :key="item.id"
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-200 transition hover:bg-montrer hover:text-white"
              :class="activeView === item.id ? 'bg-montrer text-white' : ''"
              :aria-current="activeView === item.id ? 'page' : undefined"
              @click="navigateTo(item.id)"
            >
              <svg class="size-4 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path v-if="item.id === 'podcast'" d="M4 10v4h3l5 4V6l-5 4H4Zm12-2a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14" />
                <path v-else d="M4 5h16v14H4zM8 9h8M8 13h5" />
              </svg>
              {{ item.label }}
            </button>
          </div>

          <div class="space-y-1 border-t border-gray-900 pt-3">
            <p class="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">Supervisión</p>
            <button
              v-for="item in supervisorLinks"
              :key="item.id"
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-200 transition hover:bg-montrer hover:text-white"
              :class="activeView === item.id ? 'bg-montrer text-white' : ''"
              :aria-current="activeView === item.id ? 'page' : undefined"
              @click="navigateTo(item.id)"
            >
              <svg class="size-4 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
                <path d="m7 6 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2" />
              </svg>
              {{ item.label }}
            </button>
          </div>

          <div class="space-y-1 border-t border-gray-900 pt-3">
            <p class="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">Administración y TI</p>
            <button
              v-for="item in adminLinks"
              :key="item.id"
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-200 transition hover:bg-montrer hover:text-white"
              :class="activeView === item.id ? 'bg-montrer text-white' : ''"
              :aria-current="activeView === item.id ? 'page' : undefined"
              @click="navigateTo(item.id)"
            >
              <svg class="size-4 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
                <circle cx="8" cy="7" r="1.5" />
                <circle cx="15" cy="12" r="1.5" />
                <circle cx="10" cy="17" r="1.5" />
              </svg>
              {{ item.label }}
            </button>
          </div>

          <div class="border-t border-gray-900 pt-3">
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-200 transition hover:bg-montrer hover:text-white"
              :class="activeView === 'profile' ? 'bg-montrer text-white' : ''"
              :aria-current="activeView === 'profile' ? 'page' : undefined"
              @click="navigateTo('profile')"
            >
              <svg class="size-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <circle cx="12" cy="9" r="3" />
                <path d="M8 17h8" />
              </svg>
              Perfil de Usuario
            </button>
          </div>
        </div>
        <div class="flex items-center justify-between border-t border-gray-900 bg-gray-950 p-4 text-xs text-gray-400">
          <span>Piper TTS: es_MX</span>
          <span
            class="size-2.5 rounded-full"
            :class="backendConnected ? 'bg-montrer-bright' : 'bg-amber-400'"
            :aria-label="backendConnected ? 'Backend conectado' : 'Backend sin verificar'"
            :title="backendConnected ? 'Backend conectado' : 'Backend sin verificar'"
          />
        </div>
      </aside>

      <main class="custom-scrollbar min-w-0 flex-1 overflow-y-auto p-4 md:p-6" :class="{ 'wireframe-grid': wireframeMode }">
        <div
          v-if="pageNotice"
          class="mb-4 rounded-lg border px-3 py-2.5 text-sm"
          :class="{
            'border-green-200 bg-green-50 text-green-800': pageNotice.type === 'success',
            'border-red-200 bg-red-50 text-red-800': pageNotice.type === 'error',
            'border-blue-200 bg-blue-50 text-blue-800': pageNotice.type === 'info',
          }"
          role="status"
        >
          {{ pageNotice.message }}
        </div>

        <template v-if="activeView === 'tts'">
        <div class="mb-5 flex flex-col justify-between gap-3 border-b border-gray-300 pb-4 sm:flex-row sm:items-center">
          <div>
            <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Generador de Voz Institucional (TTS)</h1>
            <p class="mt-1 text-sm text-gray-600">Convierte guiones académicos y comunicados en audios sintéticos en español.</p>
          </div>
          <button
            type="button"
            class="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-montrer/30 bg-montrer-soft px-4 py-2 text-sm font-semibold text-montrer transition hover:bg-emerald-100"
            @click="navigateTo('podcast')"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="9" cy="8" r="3" />
              <path d="M3 20v-1a6 6 0 0 1 12 0v1m2-11h4m-2-2v4" />
            </svg>
            Modo Diálogo (2 Voces)
          </button>
        </div>

        <div v-if="feedback" class="mb-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm" :class="{
          'border-green-200 bg-green-50 text-green-800': feedback.type === 'success',
          'border-red-200 bg-red-50 text-red-800': feedback.type === 'error',
          'border-blue-200 bg-blue-50 text-blue-800': feedback.type === 'info',
        }" role="status">
          <svg class="mt-0.5 size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5m0-8h.01" />
          </svg>
          {{ feedback.message }}
        </div>

        <div class="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,0.95fr)]">
          <section class="space-y-4" aria-label="Configuración de voz">
            <div class="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                <label for="script-text" class="text-xs font-extrabold uppercase tracking-wider text-montrer">Texto de Entrada</label>
                <div class="flex items-center gap-2 text-xs font-medium text-gray-500">
                  <span :class="exceedsCharacterLimit ? 'font-bold text-red-700' : ''">
                    {{ characterCount }} / {{ MAX_GENERATION_CHARACTERS.toLocaleString('es-MX') }} caracteres
                  </span>
                  <span aria-hidden="true">•</span>
                  <span>Duración aproximada: ~{{ estimatedDuration }}</span>
                </div>
              </div>

              <textarea
                id="script-text"
                ref="scriptInput"
                v-model="scriptText"
                rows="7"
                :maxlength="MAX_GENERATION_CHARACTERS"
                :disabled="generating || normalizing"
                aria-describedby="script-hint"
                class="w-full resize-y rounded-lg border border-gray-200 p-3 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-montrer focus:ring-1 focus:ring-montrer"
                placeholder="Escribe o pega aquí el texto para convertir a audio..."
              />
              <p id="script-hint" class="mt-1 text-xs text-gray-500">
                La duración es una aproximación; puede variar según la voz, el ritmo y la pronunciación.
              </p>
              <p v-if="!scriptText.trim()" class="mt-1 text-xs font-medium text-amber-800" role="status">
                Escribe el texto que deseas convertir a audio.
              </p>

              <div class="mt-3 flex flex-col items-stretch justify-between gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center">
                <div class="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-800 transition hover:bg-montrer-soft disabled:cursor-wait disabled:opacity-60"
                    :disabled="normalizing || generating"
                    @click="handleNormalize"
                  >
                    <svg class="size-3.5 text-montrer" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="m5 12 4 4L19 6" />
                      <path d="M4 4h3m-1.5-1.5v3" />
                    </svg>
                    {{ normalizing ? 'Normalizando…' : 'Normalizar Pronunciación (G2P)' }}
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-800 transition hover:bg-montrer-soft disabled:cursor-wait disabled:opacity-60"
                    :disabled="normalizing || generating"
                    @click="insertPause"
                  >
                    <svg class="size-3.5 text-montrer" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M8 5v14m8-14v14" />
                    </svg>
                    Pausa (1s)
                  </button>
                </div>

                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-2 rounded-lg bg-montrer px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-montrer-dark disabled:cursor-wait disabled:opacity-70"
                  :disabled="generating || normalizing || !scriptText.trim() || exceedsCharacterLimit"
                  @click="handleGenerate"
                >
                  <svg v-if="generating" class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
                  </svg>
                  <svg v-else class="size-4 text-montrer-bright" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="m12 3 1.8 5.4L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.6L12 3Z" />
                    <path d="m19 14 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z" />
                  </svg>
                  {{ generating ? 'Generando audio…' : 'Generar Audio Sintético' }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 rounded-xl border border-gray-300 bg-white p-4 shadow-sm md:grid-cols-2">
              <div>
                <label for="voice-model" class="mb-1 block text-xs font-bold text-gray-700">Modelo de Voz Principal</label>
                <select
                  id="voice-model"
                  v-model="selectedVoice"
                  :disabled="generating || normalizing"
                  class="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-medium outline-none focus:border-montrer focus:ring-1 focus:ring-montrer"
                >
                  <option v-for="voice in voices" :key="voice.id" :value="voice.id">{{ voice.label }}</option>
                </select>
              </div>
              <div>
                <label for="speech-speed" class="mb-1 block text-xs font-bold text-gray-700">Velocidad / Ritmo de Habla</label>
                <div class="flex items-center gap-3 pt-1">
                  <input
                    id="speech-speed"
                    v-model.number="speed"
                    type="range"
                    min="0.8"
                    max="1.4"
                    step="0.1"
                    :disabled="generating || normalizing"
                    class="w-full accent-montrer"
                  />
                  <span class="min-w-9 text-xs font-bold text-montrer-dark">{{ speed.toFixed(1) }}x</span>
                </div>
              </div>
            </div>
          </section>

          <aside class="space-y-4" aria-label="Resultado de audio">
            <section class="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
              <h2 class="mb-3 flex items-center justify-between border-b border-gray-100 pb-2 text-sm font-bold text-gray-900">
                <span>Resultado Actual</span>
                <span
                  class="rounded border px-2 py-0.5 text-[10px] font-bold"
                  :class="audioResult ? 'border-montrer/20 bg-montrer-soft text-montrer' : 'border-gray-200 bg-gray-100 text-gray-500'"
                >
                  {{ audioResult ? 'Procesado' : 'Pendiente' }}
                </span>
              </h2>

              <div class="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="truncate font-bold text-gray-800">{{ audioResult?.filename ?? 'Aún no hay audio generado' }}</span>
                  <span v-if="audioResult" class="shrink-0 text-gray-500">{{ audioSize }}</span>
                </div>

                <div class="space-y-2">
                  <div class="flex h-10 items-center justify-center gap-1 overflow-hidden rounded-lg border border-montrer/20 bg-montrer-soft px-3" aria-hidden="true">
                    <span
                      v-for="(height, index) in [12, 21, 16, 29, 19, 25, 13, 22, 16, 28, 12, 20, 25, 14, 23, 17, 29, 12, 21, 16, 25, 14, 20, 11]"
                      :key="index"
                      class="w-1 rounded bg-montrer transition-opacity"
                      :class="audioResult ? 'opacity-80' : 'opacity-30'"
                      :style="{ height: `${height}px` }"
                    />
                  </div>
                  <div class="flex items-center justify-between text-[11px] font-semibold text-gray-500">
                    <span>{{ formatTime(currentTime) }}</span>
                    <span>{{ formatTime(duration) }}</span>
                  </div>
                  <div class="h-1 overflow-hidden rounded-full bg-gray-200">
                    <div class="h-full bg-montrer transition-all" :style="{ width: `${playbackProgress}%` }" />
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    class="flex flex-1 items-center justify-center gap-1 rounded-lg bg-montrer py-2 text-xs font-bold text-white shadow-sm transition hover:bg-montrer-dark disabled:cursor-not-allowed disabled:opacity-50"
                    :disabled="!audioResult"
                    @click="togglePlayback"
                  >
                    <svg v-if="isPlaying" class="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                    <svg v-else class="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7 4.5a1 1 0 0 1 1.5-.86l11 6.5a2.15 2.15 0 0 1 0 3.72l-11 6.5A1 1 0 0 1 7 19.5v-15Z" />
                    </svg>
                    {{ isPlaying ? 'Pausar' : 'Reproducir' }}
                  </button>
                  <a
                    v-if="audioUrl && audioResult"
                    :href="audioUrl"
                    :download="audioResult.filename"
                    class="rounded-lg bg-gray-200 p-2 text-gray-700 transition hover:bg-gray-300"
                    aria-label="Descargar audio"
                  >
                    <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3" />
                    </svg>
                  </a>
                  <button v-else type="button" class="rounded-lg bg-gray-200 p-2 text-gray-400" aria-label="Descarga disponible después de generar audio" disabled>
                    <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3" />
                    </svg>
                  </button>
                </div>
              </div>

              <audio
                v-if="audioUrl"
                ref="audioPlayer"
                class="sr-only"
                :src="audioUrl"
                preload="metadata"
                @play="isPlaying = true"
                @pause="isPlaying = false"
                @timeupdate="syncPlayback"
                @loadedmetadata="syncPlayback"
                @ended="isPlaying = false"
              />
            </section>

            <section class="rounded-xl border border-montrer/30 bg-montrer-soft p-4">
              <h2 class="mb-1 flex items-center gap-1.5 text-xs font-bold text-montrer">
                <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5m0-8h.01" />
                </svg>
                Guía Vocabulario Montrer
              </h2>
              <p class="text-xs leading-relaxed text-gray-700">
                Para forzar la pronunciación de siglas como <strong>UNIMO</strong>, escribe preferentemente
                <em> “Ú-ni-mo” </em> en el editor de texto.
              </p>
            </section>
          </aside>
        </div>
        </template>

        <PodcastStudio
          v-else-if="activeView === 'podcast'"
          :busy="podcastGenerating"
          :result="podcastResult"
          :result-url="podcastAudioUrl"
          @back="navigateTo('tts')"
          @generate="handlePodcastGenerate"
          @invalidate="clearPodcastResult"
        />
        <AudioLibrary v-else-if="activeView === 'library'" />
        <ProductionDashboard v-else-if="activeView === 'production'" />
        <UserManagement v-else-if="activeView === 'users'" />
        <PiperServerDashboard v-else-if="activeView === 'server'" />
        <VoiceModelManagement v-else-if="activeView === 'models'" />
        <UserProfile v-else-if="activeView === 'profile'" />
      </main>
    </div>
  </div>
</template>
