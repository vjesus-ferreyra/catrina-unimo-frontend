export interface GenerateAudioInput {
  text: string
  voiceId: string
  speed: number
}

export interface GeneratedAudio {
  blob: Blob
  filename: string
}

export interface DialogueAudioInput {
  voiceA: string
  voiceB: string
  utterances: Array<{ speaker: 'A' | 'B'; text: string }>
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')
const endpoints = {
  generate: '/api/v1/tts/generate',
  normalize: '/api/v1/tts/normalize',
  dialogue: '/api/v1/tts/dialogue/generate',
}

function getApiUrl(path: string) {
  if (!apiBaseUrl) {
    throw new Error('Configura VITE_API_BASE_URL en .env.local para conectar con el backend.')
  }

  return `${apiBaseUrl}${path}`
}

async function request(path: string, init: RequestInit) {
  const response = await fetch(getApiUrl(path), init)
  if (!response.ok) {
    const details = await response.text()
    throw new Error(details || `El backend respondió con el estado ${response.status}.`)
  }

  return response
}

function getFilename(contentDisposition: string | null) {
  const match = contentDisposition?.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i)
  const filename = match?.[1] ?? match?.[2]
  return filename ? filename.split(/[\\/]/).pop() ?? 'unimo-audio.mp3' : 'unimo-audio.mp3'
}

async function readAudio(response: Response): Promise<GeneratedAudio> {
  const blob = await response.blob()
  if (!blob.size) {
    throw new Error('El backend respondió sin contenido de audio.')
  }

  return {
    blob,
    filename: getFilename(response.headers.get('Content-Disposition')),
  }
}

export async function generateAudio(input: GenerateAudioInput): Promise<GeneratedAudio> {
  const response = await request(endpoints.generate, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: input.text,
      voice_id: input.voiceId,
      speed: input.speed,
    }),
  })

  return readAudio(response)
}

export async function generateDialogueAudio(input: DialogueAudioInput): Promise<GeneratedAudio> {
  const response = await request(endpoints.dialogue, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      voice_a_id: input.voiceA,
      voice_b_id: input.voiceB,
      utterances: input.utterances,
    }),
  })

  return readAudio(response)
}

export async function normalizeText(text: string): Promise<string> {
  const response = await request(endpoints.normalize, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  const payload: unknown = await response.json()

  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('normalized_text' in payload) ||
    typeof payload.normalized_text !== 'string'
  ) {
    throw new Error('La respuesta de normalización no tiene el formato esperado (normalized_text).')
  }

  return payload.normalized_text
}
