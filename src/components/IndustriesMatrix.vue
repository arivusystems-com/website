<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import { APPS } from '../data/apps'
import { INDUSTRIES } from '../data/industries'

// Which apps each industry switches on. Every row opens that industry's page.
</script>

<template>
  <div class="relative mx-auto w-full max-w-[32rem]" role="group" aria-label="Which apps each industry uses">
    <div class="pointer-events-none absolute inset-6 -z-10 rounded-full bg-gradient-to-br from-sales/15 via-marketing/10 to-audit/15 blur-3xl" aria-hidden="true" />

    <div class="rounded-[1.75rem] border border-ink/10 bg-white p-4 shadow-[0_30px_60px_-35px_rgb(26_31_54/0.45)] sm:p-5">
      <p class="px-2 pb-3 text-xs font-bold uppercase tracking-[0.2em] text-mute">Same platform, different mix</p>

      <!-- column heads: the seven apps -->
      <div class="grid grid-cols-[minmax(0,1fr)_repeat(7,1.75rem)] items-end gap-x-1 px-2 pb-2.5">
        <span />
        <span
          v-for="a in APPS"
          :key="a.key"
          class="grid size-7 place-items-center rounded-lg text-white"
          :style="{ background: a.color }"
          :title="a.name"
        >
          <AppIcon :path="a.icon" :size="15" />
          <span class="sr-only">{{ a.name }}</span>
        </span>
      </div>

      <ul>
        <li v-for="(ind, i) in INDUSTRIES" :key="ind.key">
          <RouterLink
            v-slot="{ href, navigate }"
            :to="`/solutions/${ind.key}`"
            custom
          >
            <a
              :href="href"
              class="group grid grid-cols-[minmax(0,1fr)_repeat(7,1.75rem)] items-center gap-x-1 rounded-xl px-2 py-2.5 transition hover:bg-ink/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2"
              :class="i ? 'border-t border-ink/5' : ''"
              :style="{ outlineColor: ind.color }"
              @click="navigate"
            >
              <span class="flex min-w-0 items-center gap-2.5">
                <span class="size-2 shrink-0 rounded-full" :style="{ background: ind.color }" />
                <span class="text-sm font-semibold leading-tight">{{ ind.name }}</span>
              </span>
              <span v-for="a in APPS" :key="a.key" class="grid size-7 place-items-center">
                <template v-if="ind.apps.includes(a.key)">
                  <span class="size-3 rounded-full" :style="{ background: a.color, boxShadow: `0 0 0 4px color-mix(in oklab, ${a.color} 18%, transparent)` }" />
                  <span class="sr-only">uses {{ a.name }}</span>
                </template>
                <span v-else class="size-1.5 rounded-full bg-ink/12" aria-hidden="true" />
              </span>
            </a>
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>
