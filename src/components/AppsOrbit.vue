<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import { computed } from 'vue'
import { APPS, type AppKey } from '../data/apps'

// Apps arranged around one customer record (all seven by default, or the `keys` you pass).
// Each node jumps to that app's section on the Product page.
const props = defineProps<{ keys?: AppKey[] }>()
const R = 37
const nodes = computed(() => {
  const apps = props.keys ? APPS.filter((a) => props.keys!.includes(a.key)) : APPS
  return apps.map((a, i) => {
    const angle = (-90 + (360 / apps.length) * i) * (Math.PI / 180)
    return { ...a, x: 50 + R * Math.cos(angle), y: 50 + R * Math.sin(angle) }
  })
})
const label = computed(() => `${nodes.value.length === 7 ? 'Seven' : nodes.value.length} apps connected to one customer record`)
</script>

<template>
  <div class="relative mx-auto aspect-square w-full max-w-[28rem]" role="group" :aria-label="label">
    <div class="pointer-events-none absolute inset-6 -z-10 rounded-full bg-gradient-to-br from-sales/15 via-marketing/10 to-audit/15 blur-3xl" aria-hidden="true" />

    <svg class="absolute inset-0 size-full" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="50" cy="50" :r="R" stroke="rgb(26 31 54 / 0.08)" stroke-width="0.4" />
      <line
        v-for="n in nodes"
        :key="n.key"
        x1="50"
        y1="50"
        :x2="n.x"
        :y2="n.y"
        :stroke="n.color"
        stroke-opacity="0.45"
        stroke-width="0.5"
        stroke-dasharray="1.5 1.5"
        style="animation: dash 2.4s linear infinite"
      />
    </svg>

    <!-- the customer record -->
    <div class="absolute left-1/2 top-1/2 grid w-[9.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center gap-1 rounded-3xl bg-ink px-4 py-5 text-center text-white shadow-[0_24px_50px_-20px_rgb(26_31_54/0.6)]">
      <span class="grid size-10 place-items-center rounded-full bg-white/12 ring-1 ring-white/20">
        <AppIcon path="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" :size="20" />
      </span>
      <span class="font-display text-base font-bold leading-tight">One customer</span>
      <span class="whitespace-nowrap text-[11px] text-white/60">Shared by every app</span>
    </div>

    <!-- the apps -->
    <RouterLink
      v-for="n in nodes"
      :key="n.key"
      v-slot="{ href, navigate }"
      :to="{ path: '/product', hash: `#app-${n.key}` }"
      custom
    >
      <a
        :href="href"
        class="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 focus-visible:outline-none"
        :style="{ left: n.x + '%', top: n.y + '%' }"
        @click="navigate"
      >
        <span
          class="grid size-12 place-items-center rounded-2xl text-white shadow-[0_10px_22px_-10px_var(--c)] ring-4 ring-paper transition duration-300 group-hover:-translate-y-0.5 group-focus-visible:ring-ink/30"
          :style="{ background: n.color, '--c': n.color }"
        >
          <AppIcon :path="n.icon" :size="22" />
        </span>
        <span class="text-xs font-semibold text-ink/75 transition group-hover:text-ink">{{ n.name }}</span>
      </a>
    </RouterLink>
  </div>
</template>
