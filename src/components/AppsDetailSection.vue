<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import { APPS, TRIAL_URL, appByKey } from '../data/apps'
import { APP_DETAILS } from '../data/appDetails'

// Scroll-spy: highlight the app whose block is under the sticky bar, and keep its pill in view.
const active = ref<string | null>(null)
const bar = ref<HTMLElement | null>(null)
const links = ref<Record<string, HTMLElement | null>>({})

// the "reading line" sits just below the header (72px) and the bar (~74px)
const LINE = 160
const ANCHOR_OFFSET = 112 // anchors sit 7rem above their block
const update = () => {
  let current: string | null = null
  for (const d of APP_DETAILS) {
    const el = document.getElementById(`app-${d.key}`)
    if (el && el.getBoundingClientRect().top + ANCHOR_OFFSET <= LINE + 40) current = d.key
  }
  // before the first block (or after the last one) nothing is highlighted
  const last = document.getElementById(`app-${APP_DETAILS[APP_DETAILS.length - 1]!.key}`)?.parentElement
  if (last && last.getBoundingClientRect().bottom < LINE) current = null
  active.value = current
}

watch(active, (k) => {
  const pill = k ? links.value[k] : null
  const nav = bar.value
  if (!pill || !nav || nav.scrollWidth <= nav.clientWidth) return
  nav.scrollTo({ left: pill.offsetLeft - nav.clientWidth / 2 + pill.offsetWidth / 2, behavior: 'smooth' })
})

onMounted(() => {
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
})
</script>

<template>
  <section id="apps" class="relative px-5 py-20 sm:py-28">
    <div class="mx-auto max-w-6xl">
      <div v-reveal class="max-w-3xl">
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">The apps</p>
        <h2 class="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-extrabold leading-[0.95]">
          Each app does its job.<br /><span class="text-ink/40">Together they do the rest.</span>
        </h2>
        <p class="mt-6 max-w-xl text-base text-ink/75 sm:text-lg">
          Start with one, add the others when you need them. Every app reads and writes the same
          customer record, so what one team learns, every team can see.
        </p>
      </div>

      <!-- jump links -->
      <!-- the bar is opaque behind the pill, so page text never shows through it -->
      <nav
        ref="bar"
        aria-label="Jump to an app"
        class="sticky top-[4.5rem] z-30 -mx-5 mt-10 overflow-x-auto bg-paper/95 px-5 py-4 backdrop-blur-md [scrollbar-width:none]"
      >
        <ul class="flex w-max gap-1 rounded-full border border-ink/10 bg-white p-1.5 shadow-sm">
          <li v-for="a in APPS" :key="a.key">
            <RouterLink v-slot="{ href, navigate }" :to="{ hash: `#app-${a.key}` }" custom>
              <a
                :ref="(el) => (links[a.key] = el as HTMLElement | null)"
                :href="href"
                class="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2"
                :class="active === a.key ? 'text-ink' : 'text-ink/70 hover:bg-ink/5 hover:text-ink'"
                :style="{
                  outlineColor: a.color,
                  ...(active === a.key && {
                    background: `color-mix(in oklab, ${a.color} 16%, white)`,
                    boxShadow: `inset 0 0 0 1.5px color-mix(in oklab, ${a.color} 55%, transparent)`,
                  }),
                }"
                :aria-current="active === a.key ? 'true' : undefined"
                @click="navigate"
              >
                <span class="size-2 rounded-full" :style="{ background: a.color }" />
                {{ a.name }}
              </a>
            </RouterLink>
          </li>
        </ul>
      </nav>

      <!-- one block per app -->
      <article
        v-for="(d, i) in APP_DETAILS"
        :key="d.key"
        class="relative mt-16 grid items-start gap-10 lg:mt-24 lg:grid-cols-2 lg:gap-16"
        :style="{ '--c': appByKey(d.key).color }"
      >
        <!-- anchor target, sitting clear of the header and the jump bar -->
        <span :id="`app-${d.key}`" class="absolute -top-28" aria-hidden="true" />
        <div v-reveal :class="i % 2 ? 'lg:order-2' : ''">
          <div class="flex items-center gap-3">
            <span class="grid size-11 place-items-center rounded-2xl text-white shadow-lg" :style="{ background: 'var(--c)' }">
              <AppIcon :path="appByKey(d.key).icon" :size="22" />
            </span>
            <span class="text-sm font-bold uppercase tracking-[0.18em] text-ink/70">{{ d.kicker }}</span>
          </div>

          <h3 class="mt-5 font-display text-[clamp(1.7rem,3.2vw,2.6rem)] font-extrabold leading-[1]">{{ d.headline }}</h3>
          <p class="mt-4 max-w-lg text-base leading-relaxed text-ink/75 sm:text-lg">{{ d.summary }}</p>

          <ul class="mt-7 space-y-4">
            <li v-for="c in d.capabilities" :key="c.title" class="flex items-start gap-3.5">
              <span class="mt-2 size-2 shrink-0 rounded-full" :style="{ background: 'var(--c)', boxShadow: '0 0 0 4px color-mix(in oklab, var(--c) 18%, transparent)' }" />
              <span>
                <b class="font-display text-lg">{{ c.title }}</b>
                <span class="block text-ink/70">{{ c.text }}</span>
              </span>
            </li>
          </ul>

          <div v-if="d.also?.length" class="mt-7">
            <p class="mb-2.5 text-xs font-bold uppercase tracking-[0.2em] text-mute">Also included</p>
            <div class="flex flex-wrap gap-2">
              <span v-for="t in d.also" :key="t" class="rounded-lg border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink/70">{{ t }}</span>
            </div>
          </div>

          <p v-if="d.priceNote" class="mt-7 max-w-lg rounded-xl border px-4 py-3 text-sm text-ink/75" :style="{ borderColor: 'color-mix(in oklab, var(--c) 35%, transparent)', background: 'color-mix(in oklab, var(--c) 7%, white)' }">
            {{ d.priceNote }}
          </p>

          <a :href="TRIAL_URL" class="group mt-8 inline-flex items-center gap-2 font-semibold text-ink">
            Try {{ appByKey(d.key).name }}
            <span aria-hidden="true" class="grid size-6 place-items-center rounded-full text-white transition group-hover:translate-x-1" :style="{ background: 'var(--c)' }">→</span>
          </a>
        </div>

        <!-- the app's path, as a stepper -->
        <div v-reveal="120" :class="i % 2 ? 'lg:order-1' : ''" class="lg:sticky lg:top-44">
          <div class="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-6 shadow-[0_30px_60px_-35px_rgb(26_31_54/0.45)] sm:p-8">
            <div class="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full blur-[70px]" :style="{ background: 'color-mix(in oklab, var(--c) 28%, transparent)' }" />
            <p class="relative text-xs font-bold uppercase tracking-[0.22em] text-ink/60">{{ d.flowTitle }}</p>

            <ol class="relative mt-6">
              <li v-for="(s, n) in d.flow" :key="s.label" class="relative flex gap-4 pb-6 last:pb-0">
                <span
                  v-if="n < d.flow.length - 1"
                  class="absolute left-[1.05rem] top-9 h-[calc(100%-1.6rem)] w-0.5 -translate-x-1/2"
                  :style="{ background: 'color-mix(in oklab, var(--c) 25%, transparent)' }"
                />
                <span class="relative grid size-[2.1rem] shrink-0 place-items-center rounded-xl text-sm font-bold text-white" :style="{ background: 'var(--c)' }">{{ n + 1 }}</span>
                <span class="pt-1">
                  <b class="font-display text-lg leading-tight">{{ s.label }}</b>
                  <span v-if="s.note" class="block text-sm text-ink/55">{{ s.note }}</span>
                </span>
              </li>
            </ol>

            <div v-if="d.worksWith?.length" class="relative mt-7 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-5">
              <span class="text-xs font-bold uppercase tracking-[0.2em] text-mute">Works with</span>
              <span v-for="w in d.worksWith" :key="w" class="rounded-full px-3 py-1 text-sm font-medium text-ink/80" :style="{ background: 'color-mix(in oklab, var(--c) 16%, white)' }">{{ w }}</span>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
