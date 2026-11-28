<script setup lang="ts">
import { computed } from 'vue'
import PageHero from '../components/PageHero.vue'
import AppsOrbit from '../components/AppsOrbit.vue'
import AppIcon from '../components/AppIcon.vue'
import FounderSection from '../components/FounderSection.vue'
import { appByKey, TRIAL_URL } from '../data/apps'
import { INDUSTRIES, industryByKey, planQuery } from '../data/industries'

// The route guard has already rejected unknown industries; the fallback only keeps the
// template safe while this page is being torn down.
const props = defineProps<{ industry: string }>()
const d = computed(() => industryByKey(props.industry) ?? INDUSTRIES[0]!)
const others = computed(() => INDUSTRIES.filter((i) => i.key !== d.value.key))
const priceLink = computed(() => ({ path: '/pricing', query: planQuery(d.value), hash: '#pricing' }))
</script>

<template>
  <!-- keyed, so moving between industries replays the entrance instead of reusing the DOM -->
  <div :key="d.key" :style="{ '--c': d.color }">
    <PageHero :eyebrow="`Solutions · ${d.name}`" :title="d.hero.title" :accent="d.hero.accent" :lede="d.hero.lede">
      <a :href="TRIAL_URL" class="btn btn-primary">Start free trial</a>
      <RouterLink :to="priceLink" class="btn btn-ghost">Price it for {{ d.name }}</RouterLink>
      <template #visual><AppsOrbit :keys="d.apps" /></template>
    </PageHero>

    <!-- today, and with Arivu -->
    <section class="relative px-5 py-16 sm:py-24">
      <div class="mx-auto max-w-6xl">
        <div v-reveal class="max-w-3xl">
          <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Today, and with Arivu</p>
          <h2 class="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-extrabold leading-[0.95]">
            Fewer tools.<br /><span class="text-ink/40">One record.</span>
          </h2>
        </div>

        <div class="mt-12 hidden grid-cols-[1fr_3rem_1fr] gap-x-4 px-2 pb-3 text-xs font-bold uppercase tracking-[0.2em] text-mute md:grid">
          <span>How it usually runs</span>
          <span />
          <span>On Arivu</span>
        </div>
        <ul class="space-y-3 md:mt-0">
          <li
            v-for="(r, i) in d.replaces"
            :key="r.today"
            v-reveal="i * 70"
            class="grid items-center gap-3 md:grid-cols-[1fr_3rem_1fr] md:gap-x-4"
          >
            <p class="rounded-2xl border border-dashed border-ink/20 px-5 py-4 text-ink/60">{{ r.today }}</p>
            <span
              class="mx-auto grid size-10 place-items-center rounded-xl text-white shadow-md"
              :style="{ background: appByKey(r.app).color }"
              aria-hidden="true"
            >
              <AppIcon :path="appByKey(r.app).icon" :size="19" />
            </span>
            <p class="rounded-2xl border border-ink/10 bg-white px-5 py-4 shadow-sm">
              <b class="block text-xs font-bold uppercase tracking-[0.18em]" :style="{ color: appByKey(r.app).color }">{{ appByKey(r.app).name }}</b>
              <span class="font-semibold">{{ r.now }}</span>
            </p>
          </li>
        </ul>
      </div>
    </section>

    <!-- the day, step by step -->
    <section class="relative px-5 py-16 sm:py-24">
      <div class="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div v-reveal>
          <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Day to day</p>
          <h2 class="font-display text-[clamp(1.9rem,3.8vw,3.1rem)] font-extrabold leading-[0.98]">{{ d.headline }}</h2>
          <p class="mt-5 max-w-lg text-base leading-relaxed text-ink/75 sm:text-lg">{{ d.body }}</p>

          <ul class="mt-7 space-y-3.5">
            <li v-for="p in d.points" :key="p" class="flex items-start gap-3.5">
              <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white" :style="{ background: 'var(--c)' }">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
              </span>
              <span class="font-medium">{{ p }}</span>
            </li>
          </ul>
        </div>

        <!-- each step is tagged with the app that handles it -->
        <div v-reveal="120">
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
                <span class="relative grid size-[2.1rem] shrink-0 place-items-center rounded-xl text-white" :style="{ background: appByKey(s.app).color }">
                  <AppIcon :path="appByKey(s.app).icon" :size="17" />
                </span>
                <span class="min-w-0 flex-1 pt-0.5">
                  <span class="flex items-baseline justify-between gap-3">
                    <b class="font-display text-lg leading-tight">{{ s.label }}</b>
                    <span class="shrink-0 text-xs font-semibold" :style="{ color: appByKey(s.app).color }">{{ appByKey(s.app).name }}</span>
                  </span>
                  <span v-if="s.note" class="block text-sm text-ink/55">{{ s.note }}</span>
                </span>
              </li>
            </ol>

            <div class="relative mt-7 flex items-center gap-2 border-t border-ink/10 pt-5 text-sm font-medium text-ink/65">
              <span class="size-2 rounded-full bg-helpdesk" /> All sharing the same customer record
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- the apps -->
    <section class="relative px-5 py-16 sm:py-24">
      <div class="mx-auto max-w-6xl">
        <div v-reveal class="max-w-3xl">
          <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">The apps</p>
          <h2 class="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-extrabold leading-[0.95]">
            {{ d.apps.length }} apps.<br /><span class="text-ink/40">Switch on only these.</span>
          </h2>
        </div>

        <ul class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="(k, i) in d.apps" :key="k" v-reveal="i * 70" class="flex">
            <RouterLink
              :to="{ path: '/product', hash: `#app-${k}` }"
              class="group flex w-full flex-col rounded-3xl border border-ink/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-ink/25 focus-visible:outline-2 focus-visible:outline-offset-4"
              :style="{ outlineColor: appByKey(k).color }"
            >
              <span class="grid size-12 place-items-center rounded-2xl text-white" :style="{ background: appByKey(k).color }">
                <AppIcon :path="appByKey(k).icon" :size="23" />
              </span>
              <b class="mt-4 font-display text-xl">{{ appByKey(k).name }}</b>
              <span class="mt-1 text-ink/70">{{ appByKey(k).blurb }}</span>
              <span class="mt-auto flex items-center gap-2 pt-5 text-sm font-semibold">
                How {{ appByKey(k).name }} works
                <span aria-hidden="true" class="transition group-hover:translate-x-1">→</span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- price it for this industry -->
    <section class="relative isolate px-5 py-16 sm:py-24">
      <div class="noise relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-ink px-6 py-14 text-white sm:px-14 sm:py-20">
        <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div class="absolute -left-20 -top-20 size-[26rem] rounded-full opacity-60 blur-[120px]" :style="{ background: 'var(--c)' }" />
          <div class="absolute -right-20 bottom-[-6rem] size-[26rem] rounded-full bg-marketing/30 blur-[120px]" />
        </div>
        <div class="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div v-reveal>
            <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/60">Pricing</p>
            <h2 class="font-display text-[clamp(1.9rem,4vw,3.3rem)] font-extrabold leading-[0.95]">
              See the price for <span class="gradient-text">{{ d.name }}.</span>
            </h2>
            <p class="mt-5 max-w-lg text-base text-white/70 sm:text-lg">
              The price builder opens with these apps already switched on. Set your seats and see your exact total.
            </p>
            <div class="mt-6 flex flex-wrap gap-2">
              <span
                v-for="k in d.apps"
                :key="k"
                class="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3.5 text-sm font-semibold ring-1 ring-white/15"
              >
                <span class="grid size-6 place-items-center rounded-full text-white" :style="{ background: appByKey(k).color }">
                  <AppIcon :path="appByKey(k).icon" :size="13" />
                </span>
                {{ appByKey(k).name }}
              </span>
            </div>
          </div>
          <div v-reveal="120" class="flex flex-col gap-3 lg:items-stretch">
            <RouterLink :to="priceLink" class="btn btn-light justify-center text-lg">Build your price</RouterLink>
            <a :href="TRIAL_URL" class="btn justify-center border border-white/25 text-white hover:bg-white/10">Start free trial</a>          </div>
        </div>
      </div>
    </section>

    <!-- a real customer, only when there is one -->
    <section v-if="d.proof" class="relative px-5 py-8 sm:py-12">
      <figure v-reveal class="mx-auto max-w-3xl text-center">
        <blockquote class="font-display text-[clamp(1.5rem,3vw,2.3rem)] font-bold leading-snug">“{{ d.proof.quote }}”</blockquote>
        <figcaption class="mt-5 text-sm text-ink/65">
          <b class="text-ink">{{ d.proof.name }}</b>, {{ d.proof.role }}, {{ d.proof.company }}
        </figcaption>
      </figure>
    </section>

    <!-- other industries -->
    <section class="relative px-5 pb-6 pt-16 sm:pt-24">
      <div class="mx-auto max-w-6xl">
        <div v-reveal class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Not your industry?</p>
            <h2 class="font-display text-[clamp(1.7rem,3.2vw,2.6rem)] font-extrabold leading-[1]">See how others run on Arivu.</h2>
          </div>
          <RouterLink to="/solutions" class="text-sm font-semibold underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink">All solutions</RouterLink>
        </div>
        <ul v-reveal="80" class="mt-8 flex flex-wrap gap-3">
          <li v-for="o in others" :key="o.key">
            <RouterLink
              :to="`/solutions/${o.key}`"
              class="flex items-center gap-2.5 rounded-full border border-ink/10 bg-white px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2"
              :style="{ outlineColor: o.color }"
            >
              <span class="size-2.5 rounded-full" :style="{ background: o.color }" />
              {{ o.name }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <FounderSection />
  </div>
</template>
