<script setup lang="ts">
const logs = [
  { level: 'INFO', message: 'POST /api/v1/tts/generate 200 OK (320ms)' },
  { level: 'INFO', message: 'Loaded model: es_MX-ald-medium.onnx' },
  { level: 'WARN', message: 'Phoneme override applied -> "Ú-ni-mo"' },
  { level: 'INFO', message: 'Audio exported to /tmp/montrer_audio_9482.wav' },
]
</script>

<template>
  <section class="space-y-5">
    <div class="border-b border-gray-300 pb-4">
      <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Panel de TI, Docker & Servidor Piper TTS</h1>
      <p class="mt-1 text-sm text-gray-600">Monitoreo técnico del backend Python, base de datos y contenedor Docker.</p>
    </div>

    <p class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">Datos ilustrativos del prototipo: no representan el estado en vivo de servicios o contenedores.</p>

    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
      <section class="space-y-4 rounded-xl border border-gray-300 bg-white p-5 shadow-sm">
        <h2 class="text-xs font-extrabold uppercase text-montrer">Estado del Sistema (Ejemplo)</h2>
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <span class="font-bold text-gray-800">Backend Python (FastAPI)</span>
            <span class="rounded border border-gray-300 bg-gray-100 px-2.5 py-0.5 font-bold text-gray-600">Sin verificar</span>
          </div>
          <div class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <span class="font-bold text-gray-800">Motor Piper TTS (.onnx)</span>
            <span class="rounded border border-gray-300 bg-gray-100 px-2.5 py-0.5 font-bold text-gray-600">Sin verificar</span>
          </div>
          <div class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <span class="font-bold text-gray-800">PostgreSQL Database</span>
            <span class="rounded border border-gray-300 bg-gray-100 px-2.5 py-0.5 font-bold text-gray-600">Sin verificar</span>
          </div>
        </div>
      </section>

      <section class="space-y-3 rounded-xl border border-gray-800 bg-black p-4 font-mono text-xs text-gray-200 xl:col-span-2">
        <div class="flex flex-wrap justify-between gap-2 border-b border-gray-800 pb-2 text-gray-500">
          <span>Vista previa de logs - Docker [piper-montrer-v0.2]</span>
          <span class="text-montrer-bright">Python 3.11</span>
        </div>
        <p class="text-[10px] text-gray-500">Ejemplo tomado del prototipo, no son logs de un servidor conectado.</p>
        <div class="custom-scrollbar max-h-52 space-y-1 overflow-y-auto text-[11px]">
          <p v-for="(log, index) in logs" :key="index">
            <span :class="log.level === 'WARN' ? 'text-amber-400' : 'text-montrer-bright'">[{{ log.level }}]</span>
            {{ log.message }}
          </p>
        </div>
      </section>
    </div>
  </section>
</template>
