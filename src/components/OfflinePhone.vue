<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

type RowState = 'todo' | 'queued' | 'syncing' | 'synced'

const stores = [
  { name: 'Store 14', city: 'Pune' },
  { name: 'Store 22', city: 'Mumbai' },
  { name: 'Store 31', city: 'Surat' },
]

/*
 * One loop, ~9s:
 *  0      offline, nothing done yet
 *  1-3    audits are completed one by one and saved on the device
 *  4      still offline, queue is full
 *  5-7    signal returns, each audit syncs in turn
 *  8-13   everything synced
 *  14     reset
 */
const CYCLE = 15
const tick = ref(0)
const t = computed(() => tick.value % CYCLE)

const online = computed(() => t.value >= 5 && t.value < 14)
const rows = computed<RowState[]>(() =>
  stores.map((_, i) => {
    const v = t.value
    if (v >= 14 || v < 1 + i) return 'todo'
    if (v < 5 + i) return 'queued'
    if (v < 6 + i) return 'syncing'
    return 'synced'
  }),
)
const pending = computed(() => rows.value.filter((r) => r === 'queued' || r === 'syncing').length)
const allSynced = computed(() => rows.value.every((r) => r === 'synced'))
const syncing = computed(() => online.value && !allSynced.value)

const badge = computed(() =>
  !online.value ? { label: 'Offline', cls: 'bg-audit' } : syncing.value ? { label: 'Syncing', cls: 'bg-sales' } : { label: 'Synced', cls: 'bg-helpdesk' },
)

const label: Record<RowState, string> = {
  todo: 'To do',
  queued: 'Saved on device',
  syncing: 'Syncing…',
  synced: 'Synced',
}
const subCls: Record<RowState, string> = {
  todo: 'text-ink/40',
  queued: 'text-[#b86e00]',
  syncing: 'text-sales',
  synced: 'text-helpdesk',
}
const dotCls: Record<RowState, string> = {
  todo: 'border-2 border-ink/15 bg-white text-transparent',
  queued: 'bg-audit text-white',
  syncing: 'bg-sales text-white',
  synced: 'bg-helpdesk text-white',
}

const root = ref<HTMLElement | null>(null)
const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
let timer = 0
let io: IntersectionObserver | undefined
const start = () => {
  if (!timer) timer = window.setInterval(() => tick.value++, 650)
}
const stop = () => {
  clearInterval(timer)
  timer = 0
}
onMounted(() => {
  if (reduced) {
    tick.value = 10 // show the finished "all synced" state
    return
  }
  io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.3 })
  if (root.value) io.observe(root.value)
})
onBeforeUnmount(() => {
  stop()
  io?.disconnect()
})
</script>

<template>
  <div ref="root" class="relative mx-auto w-[13.5rem]" role="img" aria-label="A phone app that keeps recording audits while offline and syncs them when the signal returns">
    <!-- soft glow that follows the connection state -->
    <div
      class="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-2xl transition-colors duration-700"
      :class="!online ? 'bg-audit/25' : syncing ? 'bg-sales/20' : 'bg-helpdesk/25'"
    />

    <div class="rounded-[2.2rem] border-[6px] border-ink bg-paper p-3 shadow-xl" aria-hidden="true">
      <div class="mx-auto mb-2 h-1.5 w-12 rounded-full bg-ink/20" />

      <!-- status bar -->
      <div class="flex items-center justify-between px-1 text-[0.6rem] font-semibold text-ink/70">
        <span>9:41</span>
        <span class="flex items-end gap-[2px]">
          <i
            v-for="n in 4"
            :key="n"
            class="w-[3px] rounded-[1px] transition-colors duration-500"
            :class="online ? 'bg-ink' : 'bg-ink/20'"
            :style="{ height: 3 + n * 2 + 'px', transitionDelay: online ? n * 90 + 'ms' : '0ms' }"
          />
          <svg v-if="!online" class="ml-1 text-audit" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M4 4l16 16" /></svg>
        </span>
      </div>

      <!-- header -->
      <div class="mt-2 flex items-center justify-between">
        <div>
          <div class="text-[0.75rem] font-bold leading-none">Audits</div>
          <div class="mt-1 text-[0.55rem] text-ink/45">Western route · today</div>
        </div>
        <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-semibold text-white transition-colors duration-500" :class="badge.cls">
          <svg v-if="syncing" class="animate-spin" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M12 3a9 9 0 019 9" /></svg>
          <i v-else class="size-1.5 rounded-full bg-white/90" />
          {{ badge.label }}
        </span>
      </div>

      <!-- rows -->
      <div class="mt-3 space-y-1.5">
        <div v-for="(s, i) in stores" :key="s.name" class="flex items-center gap-2 rounded-xl bg-white p-2 shadow-sm">
          <span class="grid size-5 shrink-0 place-items-center rounded-full transition-all duration-500" :class="dotCls[rows[i]]">
            <svg v-if="rows[i] === 'syncing'" class="animate-spin" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M12 3a9 9 0 019 9" /></svg>
            <svg v-else-if="rows[i] !== 'todo'" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10" /></svg>
          </span>
          <div class="min-w-0 leading-tight">
            <div class="truncate text-[0.68rem] font-semibold">{{ s.name }} · {{ s.city }}</div>
            <div class="mt-0.5 text-[0.55rem] font-medium transition-colors duration-500" :class="subCls[rows[i]]">{{ label[rows[i]] }}</div>
          </div>
        </div>
      </div>

      <!-- queue footer -->
      <div
        class="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-[0.58rem] font-semibold transition-colors duration-500"
        :class="pending ? (online ? 'bg-sales/10 text-sales' : 'bg-audit/20 text-[#9a5a00]') : allSynced ? 'bg-helpdesk/15 text-[#007a63]' : 'bg-ink/5 text-ink/45'"
      >
        <template v-if="pending">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
          {{ pending }} waiting to sync
        </template>
        <template v-else-if="allSynced">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10" /></svg>
          All caught up
        </template>
        <template v-else>No signal needed</template>
      </div>

      <div class="mt-2.5 grid grid-cols-4 gap-1.5 text-center text-[0.55rem] font-semibold text-ink/40">
        <span>Home</span><span>Inbox</span><span class="text-ink">Audits</span><span>More</span>
      </div>
    </div>
  </div>
</template>
