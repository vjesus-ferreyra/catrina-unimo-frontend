<template>
  <section class="space-y-5">
    <div class="border-b border-gray-300 pb-4">
      <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Perfil Institucional</h1>
      <p class="mt-1 text-sm text-gray-600">Información del usuario autenticado en el sistema Montrer.</p>
    </div>

    <p class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">Perfil de ejemplo; la identidad y autenticación institucional aún no están conectadas.</p>

    <section class="max-w-xl space-y-4 rounded-xl border border-gray-300 bg-white p-6 shadow-sm">
      <div class="flex items-center gap-4">
        <div class="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-montrer bg-montrer-soft text-lg font-extrabold text-montrer" aria-label="Iniciales de Ana Martínez">AM</div>
        <div class="min-w-0">
          <h2 class="text-lg font-extrabold text-gray-900">Ana Martínez</h2>
          <p class="break-all text-xs font-medium text-gray-600">ana.martinez@unimo.edu.mx</p>
          <span class="mt-1 inline-block rounded border border-gray-300 bg-gray-100 px-2.5 py-0.5 text-[10px] font-bold text-gray-600">Autenticación sin conectar</span>
        </div>
      </div>

      <div class="space-y-3 border-t border-gray-200 pt-4 text-xs">
        <label for="user-role" class="block font-bold text-gray-700">
          Rol de Usuario
          <input id="user-role" type="text" disabled value="Desarrollador de Audios / Creador TTS" class="mt-1 w-full rounded border border-gray-300 bg-gray-100 p-2 font-semibold text-gray-700 disabled:opacity-100" />
        </label>
      </div>
    </section>
  </section>
</template>
