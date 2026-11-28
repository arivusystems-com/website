<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import OfflinePhone from './OfflinePhone.vue'

// 13 languages shipped in the product — [greeting, native name, isRtl]
const hellos: [string, string, boolean][] = [
  ['Hello', 'English', false],
  ['नमस्ते', 'हिन्दी', false],
  ['مرحبا', 'العربية', true],
  ['こんにちは', '日本語', false],
  ['안녕하세요', '한국어', false],
  ['Bonjour', 'Français', false],
  ['Hola', 'Español', false],
  ['Hallo', 'Deutsch', false],
  ['Ciao', 'Italiano', false],
  ['Olá', 'Português', false],
  ['Привет', 'Русский', false],
  ['你好', '中文', false],
  ['Hoi', 'Nederlands', false],
]

const tenants = [
  { name: 'Acme', kind: 'Dedicated DB' },
  { name: 'Globex', kind: 'Dedicated DB' },
  { name: 'Initech', kind: 'Own K8s instance' },
]

const perms = [
  { role: 'Admin', mode: 'Edit', c: '#00b894', value: '$48,000' },
  { role: 'Standard', mode: 'View', c: '#ff9f1c', value: '$48,000' },
  { role: 'Portal', mode: 'Hidden', c: '#ff4d8d', value: '••••••' },
]

const trail = [
  { who: 'Priya changed stage', what: 'Negotiation → Won', restore: false },
  { who: 'Meera deleted a task', what: 'Moved to trash', restore: false },
  { who: 'Admin restored it', what: 'Back in 1 click', restore: true },
]

// Live-bars: varied heights so it reads as a signal, not a progress bar
const bars = [38, 62, 46, 80, 54, 92, 66, 44, 74, 58, 86, 48, 70, 40]

// One shared clock drives every animation, and only runs while the section is on screen.
const tick = ref(0)
const h = computed(() => Math.floor(tick.value / 2) % hellos.length) // 1.4s
const perm = computed(() => Math.floor(tick.value / 3) % perms.length) // 2.1s
const shown = computed(() => 1 + (Math.floor(tick.value / 3) % trail.length)) // 2.1s

const root = ref<HTMLElement | null>(null)
const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
let timer = 0
let io: IntersectionObserver | undefined

const start = () => {
  if (reduced || timer) return
  timer = window.setInterval(() => tick.value++, 700)
}
const stop = () => {
  clearInterval(timer)
  timer = 0
}

onMounted(() => {
  if (reduced) {
    // Show the end state of each demo instead of looping
    tick.value = 11
    return
  }
  io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.15 })
  if (root.value) io.observe(root.value)
})
onBeforeUnmount(() => {
  stop()
  io?.disconnect()
})
</script>

<template>
  <section id="trust" ref="root" class="relative px-5 py-20 sm:py-28">
    <div class="mx-auto max-w-6xl">
      <div v-reveal class="max-w-3xl">
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Built to be trusted</p>
        <h2 class="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-extrabold leading-[0.95]">
          Boring where it matters. <span class="gradient-text">Fast everywhere else.</span>
        </h2>
      </div>

      <div class="mt-12 grid auto-rows-[minmax(14rem,auto)] gap-4 sm:mt-16 md:grid-cols-6">
        <!-- isolation -->
        <div v-reveal class="relative flex flex-col overflow-hidden rounded-[2rem] bg-ink p-8 text-white md:col-span-4">
          <h3 class="font-display text-3xl font-bold">Your own database.</h3>
          <p class="mt-2 max-w-sm text-white/60">Every tenant can get a dedicated database or Kubernetes instance. Your data never shares a table with a stranger's.</p>
          <div class="mt-auto grid grid-cols-1 gap-3 pt-8 sm:grid-cols-3">
            <div v-for="(t, i) in tenants" :key="t.name" class="relative rounded-2xl border border-white/15 bg-white/5 p-4 text-center">
              <svg class="mx-auto text-white/80" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></svg>
              <div class="mt-2 text-sm font-semibold">{{ t.name }}</div>
              <div class="mt-0.5 text-[0.7rem] text-white/50">{{ t.kind }}</div>
              <span class="absolute right-3 top-3 size-2 rounded-full bg-helpdesk" :style="{ animation: `wave 2s ${i * 0.4}s ease-in-out infinite` }" />
            </div>
          </div>
        </div>

        <!-- languages -->
        <div v-reveal="80" class="relative flex flex-col overflow-hidden rounded-[2rem] bg-sales p-8 text-white md:col-span-2">
          <div class="text-sm font-semibold uppercase tracking-widest text-white/70">13 languages</div>
          <div class="relative mt-6 h-24" aria-live="off">
            <Transition name="fade-slide" mode="out-in">
              <div :key="h" class="absolute inset-0" :dir="hellos[h][2] ? 'rtl' : 'ltr'" :lang="hellos[h][2] ? 'ar' : undefined">
                <div class="font-display text-5xl font-extrabold leading-tight">{{ hellos[h][0] }}</div>
                <div class="mt-1 text-white/70">{{ hellos[h][1] }}</div>
              </div>
            </Transition>
          </div>
          <div class="mt-auto pt-4">
            <div class="flex gap-1" aria-hidden="true">
              <i v-for="(_, i) in hellos" :key="i" class="h-1 rounded-full bg-white transition-all duration-500" :class="i === h ? 'w-5 opacity-100' : 'w-1.5 opacity-30'" />
            </div>
            <p class="mt-3 text-sm text-white/70">Right-to-left included.</p>
          </div>
        </div>

        <!-- mobile -->
        <div v-reveal class="relative flex flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-8 md:col-span-2 md:row-span-2">
          <h3 class="font-display text-3xl font-bold">Works offline.</h3>
          <p class="mt-2 text-ink/60">Field audits keep running with no signal, then sync.</p>
          <div class="flex flex-1 items-center justify-center pt-6">
            <OfflinePhone />
          </div>
        </div>

        <!-- permissions -->
        <div v-reveal="80" class="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-8 md:col-span-2">
          <h3 class="font-display text-2xl font-bold">Down to the field.</h3>
          <p class="mt-1 text-sm text-ink/60">Roles, profiles and sharing rules.</p>

          <!-- what the current role actually sees -->
          <div class="mt-5 flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition-colors duration-500" :class="perm === 0 ? 'border-ink/30 bg-white' : 'border-ink/10 bg-paper'">
            <span class="text-ink/50">Deal amount</span>
            <Transition name="fade-slide" mode="out-in">
              <span :key="perm" class="font-semibold tabular-nums" :class="perms[perm].mode === 'Hidden' ? 'tracking-widest text-ink/40' : ''">{{ perms[perm].value }}</span>
            </Transition>
          </div>

          <div class="mt-3 space-y-2">
            <div v-for="(p, i) in perms" :key="p.role" class="flex items-center justify-between rounded-xl px-4 py-2 text-sm transition-all duration-500" :class="i === perm ? 'scale-[1.03] bg-ink text-white shadow-lg' : 'bg-paper'">
              <span class="font-semibold">{{ p.role }}</span>
              <span class="rounded-full px-2.5 py-0.5 text-xs font-bold text-white" :style="{ background: p.c }">{{ p.mode }}</span>
            </div>
          </div>
        </div>

        <!-- audit trail -->
        <div v-reveal="160" class="relative overflow-hidden rounded-[2rem] bg-audit p-8 text-ink md:col-span-2">
          <h3 class="font-display text-2xl font-bold">Nothing just vanishes.</h3>
          <p class="mt-1 text-sm text-ink/70">Trails, soft-delete and one-click restore.</p>
          <ul class="mt-5 space-y-2">
            <li
              v-for="(t, i) in trail"
              :key="t.who"
              class="flex items-start gap-2.5 rounded-xl bg-white/70 px-4 py-2.5 text-sm transition-all duration-500"
              :class="i < shown ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'"
            >
              <span class="mt-1.5 size-2 shrink-0 rounded-full" :class="t.restore ? 'bg-helpdesk' : 'bg-ink/40'" aria-hidden="true" />
              <span><b>{{ t.who }}</b> <span class="text-ink/60">· {{ t.what }}</span></span>
            </li>
          </ul>
        </div>

        <!-- realtime + security -->
        <div v-reveal class="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-8 md:col-span-4">
          <div class="flex flex-wrap items-center justify-between gap-6">
            <div class="max-w-md">
              <h3 class="font-display text-3xl font-bold">Live, without the refresh.</h3>
              <p class="mt-2 text-ink/60">Notifications, inbox and team chat stream in as they happen.</p>
              <ul class="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                <li class="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" /></svg>
                  CSRF protection
                </li>
                <li class="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                  Rate limiting
                </li>
              </ul>
            </div>
            <div class="flex h-20 items-end gap-1.5" aria-hidden="true">
              <i v-for="(b, n) in bars" :key="n" class="eq-bar w-2.5 rounded-full bg-sales" :style="{ height: b + '%', animationDelay: n * 0.09 + 's', opacity: 0.35 + b / 150 }" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.eq-bar {
  transform-origin: bottom;
  animation: eq 1.4s ease-in-out infinite;
}
@keyframes eq {
  0%,
  100% {
    transform: scaleY(0.4);
  }
  50% {
    transform: scaleY(1);
  }
}
</style>
