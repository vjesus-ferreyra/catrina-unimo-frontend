<template>
  <section class="space-y-5">
    <div class="border-b border-gray-300 pb-4">
      <h1 class="text-xl font-extrabold tracking-tight text-montrer-darker">Panel de Supervisión y Producción</h1>
      <p class="mt-1 text-sm text-gray-600">Monitoreo global de generación de audio y métricas institucionales.</p>
    </div>

    <p class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">Métricas ilustrativas del prototipo; se reemplazarán por datos del backend.</p>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article class="rounded-xl border border-gray-300 border-l-4 border-l-montrer bg-white p-5 shadow-sm">
        <p class="text-xs font-bold uppercase text-gray-500">Audios Generados (Mes)</p>
        <p class="mt-1 text-3xl font-black text-gray-900">428</p>
        <p class="mt-1 text-[11px] font-bold text-montrer">↑ 14% de incremento</p>
      </article>
      <article class="rounded-xl border border-gray-300 border-l-4 border-l-black bg-white p-5 shadow-sm">
        <p class="text-xs font-bold uppercase text-gray-500">Horas Sintetizadas</p>
        <p class="mt-1 text-3xl font-black text-gray-900">18.5 hrs</p>
        <p class="mt-1 text-[11px] text-gray-500">Ahorro en créditos externos</p>
      </article>
      <article class="rounded-xl border border-gray-300 border-l-4 border-l-montrer-accent bg-white p-5 shadow-sm">
        <p class="text-xs font-bold uppercase text-gray-500">Usuarios Creadores</p>
        <p class="mt-1 text-3xl font-black text-montrer">12</p>
        <p class="mt-1 text-[11px] text-gray-500">Cuentas activas @unimo</p>
      </article>
    </div>
  </section>
</template>
