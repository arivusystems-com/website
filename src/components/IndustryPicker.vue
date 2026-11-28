<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import { appByKey, CONTACT_URL } from '../data/apps'
import { INDUSTRIES } from '../data/industries'
</script>

<template>
  <section id="industries" class="relative px-5 py-20 sm:py-28">
    <div class="mx-auto max-w-6xl">
      <div v-reveal class="max-w-3xl">
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Industries</p>
        <h2 class="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-extrabold leading-[0.95]">
          Pick yours.<br /><span class="text-ink/40">See your day.</span>
        </h2>
        <p class="mt-6 max-w-xl text-base text-ink/75 sm:text-lg">
          Every industry starts from the same customer record and switches on only the apps it needs.
          Open yours for a day-by-day walkthrough and a price for your mix.
        </p>
      </div>

      <ul class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="(d, i) in INDUSTRIES" :key="d.key" v-reveal="i * 70" class="flex">
          <RouterLink
            :to="`/solutions/${d.key}`"
            class="group relative flex w-full flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_30px_60px_-35px_rgb(26_31_54/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4"
            :style="{ '--c': d.color, outlineColor: d.color }"
          >
            <span
              class="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full opacity-60 blur-[60px] transition duration-500 group-hover:opacity-100"
              :style="{ background: 'color-mix(in oklab, var(--c) 40%, transparent)' }"
            />
            <span class="relative inline-block w-fit rounded-md px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-white" :style="{ background: 'var(--c)' }">{{ d.name }}</span>
            <h3 class="relative mt-5 font-display text-2xl font-extrabold leading-[1.05]">{{ d.headline }}</h3>

            <span class="relative mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-8">
              <span class="flex -space-x-1.5" aria-label="Apps">
                <span
                  v-for="k in d.apps"
                  :key="k"
                  class="grid size-9 place-items-center rounded-xl text-white ring-2 ring-white"
                  :style="{ background: appByKey(k).color }"
                  :title="appByKey(k).name"
                >
                  <AppIcon :path="appByKey(k).icon" :size="17" />
                  <span class="sr-only">{{ appByKey(k).name }}</span>
                </span>
              </span>
              <span class="flex items-center gap-2 whitespace-nowrap text-sm font-semibold">
                See your day
                <span aria-hidden="true" class="grid size-6 place-items-center rounded-full text-white transition group-hover:translate-x-1" :style="{ background: 'var(--c)' }">→</span>
              </span>
            </span>
          </RouterLink>
        </li>
      </ul>

      <!-- not on the list -->
      <div v-reveal class="mt-12 flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-ink/10 bg-white p-7 sm:flex-row sm:items-center sm:p-9">
        <div>
          <h3 class="font-display text-2xl font-extrabold leading-tight sm:text-3xl">Don't see your industry?</h3>
          <p class="mt-2 max-w-xl text-ink/70">
            The apps are the same everywhere. Tell us how your team works and we'll show you which ones fit.
          </p>
        </div>
        <RouterLink :to="CONTACT_URL" class="btn btn-primary shrink-0">Talk to us</RouterLink>
      </div>
    </div>
  </section>
</template>
