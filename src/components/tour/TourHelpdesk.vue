<script setup lang="ts">
/**
 * Helpdesk case tour beat — CS-1042 “Fabric batch delayed” (Acme), SLA at risk → reply → SLA met.
 * Mirrors: CaseRecordPage, CaseRecordHeader, CaseTimelineFeed, CaseSlaPanel, reply composer.
 * One pass; reduced-motion jumps to the final composition.
 */
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkIcon,
  ChevronDownIcon,
  ClockIcon,
  EllipsisVerticalIcon,
  EnvelopeIcon,
  LifebuoyIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  UserCircleIcon,
} from '@heroicons/vue/24/outline'

type Beat = 'land' | 'suggest' | 'type' | 'sent' | 'met'

const CASE_ID = 'CS-1042'
const CASE_TITLE = 'Fabric batch delayed'
const ASK_REPLY =
  'Priya — we’ve expedited the replacement lot from Warehouse 2. ETA tomorrow 2pm. Tracking in CS-1042.'

const beat = ref<Beat>('land')
const timers: number[] = []
const typed = ref('')
const slaMinutes = ref(18)
const slaPct = ref(86)

const recordTabTitle = inject<Ref<string | null>>('tourRecordTabTitle', ref(null))
watch(
  beat,
  () => {
    recordTabTitle.value = CASE_TITLE
  },
  { immediate: true },
)

const showSuggest = computed(() => beat.value === 'suggest' || beat.value === 'type')
const showTyped = computed(() => beat.value === 'type' || beat.value === 'sent' || beat.value === 'met')
const showOutbound = computed(() => beat.value === 'sent' || beat.value === 'met')
const slaMet = computed(() => beat.value === 'met')

const meera = { initials: 'MK', bg: 'bg-violet-100', text: 'text-violet-700' }

function jumpToFinal() {
  typed.value = ASK_REPLY
  slaMinutes.value = 18
  slaPct.value = 100
  beat.value = 'met'
}

function runChoreography() {
  // Beat budget ~10.5s: land on at-risk SLA → suggest → type → send → met hold.
  // 1.2s — Knowledge suggested reply (let SLA panel read first)
  timers.push(window.setTimeout(() => (beat.value = 'suggest'), 1200))

  // 2.9s — insert into composer + type
  timers.push(
    window.setTimeout(() => {
      beat.value = 'type'
      typed.value = ''
      let i = 0
      const id = window.setInterval(() => {
        i += 1
        typed.value = ASK_REPLY.slice(0, i)
        if (i >= ASK_REPLY.length) clearInterval(id)
      }, 15)
      timers.push(id)
    }, 2900),
  )

  // Tick SLA clock down while typing
  timers.push(
    window.setTimeout(() => {
      const tick = window.setInterval(() => {
        if (slaMinutes.value > 14) slaMinutes.value -= 1
        else clearInterval(tick)
      }, 650)
      timers.push(tick)
    }, 1300),
  )

  // 5.9s — send
  timers.push(
    window.setTimeout(() => {
      typed.value = ASK_REPLY
      beat.value = 'sent'
    }, 5900),
  )

  // 6.7s — first response SLA met; hold through end of screen
  timers.push(
    window.setTimeout(() => {
      slaPct.value = 100
      beat.value = 'met'
    }, 6700),
  )
}

onMounted(async () => {
  await nextTick()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    jumpToFinal()
    return
  }
  runChoreography()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  timers.forEach(clearInterval)
  recordTabTitle.value = null
})
</script>

<template>
  <div class="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white" :data-tour-beat="beat">
    <!-- Case header -->
    <div class="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
      <div class="flex min-w-0 items-center gap-2">
        <button type="button" tabindex="-1" class="inline-flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-500 opacity-40">
          <ArrowLeftIcon class="h-4 w-4" />
        </button>
        <button type="button" tabindex="-1" class="inline-flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-500">
          <ArrowRightIcon class="h-4 w-4" />
        </button>
        <div class="min-w-0">
          <div class="flex min-w-0 items-center gap-2">
            <LifebuoyIcon class="h-4 w-4 shrink-0 text-success-600" />
            <h1 class="truncate text-sm font-semibold text-gray-900">{{ CASE_TITLE }}</h1>
            <span class="shrink-0 font-mono text-xs text-gray-500">{{ CASE_ID }}</span>
          </div>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <button type="button" tabindex="-1" class="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700">
          <span class="flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-medium" :class="[meera.bg, meera.text]">{{ meera.initials }}</span>
          Meera Krishnan
          <ChevronDownIcon class="h-3.5 w-3.5 text-gray-400" />
        </button>
        <button type="button" tabindex="-1" class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-amber-900" style="background-color: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.28)">
          In Progress
          <ChevronDownIcon class="h-3.5 w-3.5" />
        </button>
        <button type="button" tabindex="-1" class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-amber-800" style="background-color: rgba(217, 119, 6, 0.12); border: 1px solid rgba(217, 119, 6, 0.28)">
          High
          <ChevronDownIcon class="h-3.5 w-3.5" />
        </button>
        <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><EllipsisVerticalIcon class="h-5 w-5" /></button>
      </div>
    </div>

    <div class="flex min-h-0 flex-1 overflow-hidden">
      <!-- Conversation -->
      <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div class="flex shrink-0 items-center gap-1 border-b border-gray-200 px-4">
          <button type="button" tabindex="-1" class="border-b-2 border-indigo-600 px-3 py-2.5 text-xs font-semibold text-indigo-700">Conversation</button>
          <button type="button" tabindex="-1" class="px-3 py-2.5 text-xs font-medium text-gray-500">Tasks</button>
          <button type="button" tabindex="-1" class="px-3 py-2.5 text-xs font-medium text-gray-500">Activity logs</button>
          <button type="button" tabindex="-1" class="px-3 py-2.5 text-xs font-medium text-gray-500">Internal Comments</button>
        </div>

        <div class="fu flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden bg-gray-50 px-4 py-4" style="--d: 0.04s">
          <!-- Inbound customer -->
          <div class="max-w-[85%] self-start rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3.5 py-2.5 shadow-sm">
            <div class="mb-1 flex items-center gap-2">
              <span class="text-xs font-semibold text-gray-900">Priya Raman</span>
              <span class="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">Via Email</span>
              <span class="text-[11px] text-gray-400">32 mins ago</span>
            </div>
            <p class="text-sm leading-relaxed text-gray-800">
              The Spring catalogue fabric lot is still marked delayed at Warehouse 2. We need a confirmed ETA today — production starts Monday.
            </p>
          </div>

          <!-- System -->
          <div class="flex items-center gap-2 px-1 text-[12px] text-gray-500">
            <span class="h-1 w-1 rounded-full bg-slate-400" />
            <span>SLA first response entered <span class="font-semibold text-amber-800">At risk</span></span>
            <span class="text-gray-400">· 18 mins ago</span>
          </div>

          <!-- Suggested reply card -->
          <div
            v-if="showSuggest && !showOutbound"
            class="tour-suggest max-w-[92%] self-stretch rounded-xl border border-indigo-200 bg-indigo-50/60 px-3.5 py-3"
          >
            <div class="flex items-start gap-2">
              <span class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-neutral-200/70">
                <img src="/app/ai-logo.svg" alt="" class="h-4 w-4 object-contain" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">Suggested reply</p>
                <p class="mt-1 text-sm leading-relaxed text-gray-800">{{ ASK_REPLY }}</p>
                <p class="mt-1.5 text-[11px] text-gray-500">Review and edit before sending. Never auto-sent.</p>
                <div class="mt-2 flex gap-2">
                  <button type="button" tabindex="-1" class="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-medium text-white">Insert</button>
                  <button type="button" tabindex="-1" class="rounded-full border border-gray-200 bg-white px-3 py-1 text-[11px] text-gray-600">Dismiss</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Outbound after send -->
          <div
            v-if="showOutbound"
            class="tour-outbound max-w-[85%] self-end rounded-2xl rounded-br-md border border-indigo-200 bg-indigo-50 px-3.5 py-2.5"
          >
            <div class="mb-1 flex items-center justify-end gap-2">
              <span class="text-[11px] text-gray-400">just now</span>
              <span class="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">Via Email</span>
              <span class="text-xs font-semibold text-gray-900">Meera Krishnan</span>
            </div>
            <p class="text-sm leading-relaxed text-gray-800">{{ ASK_REPLY }}</p>
          </div>

          <div
            v-if="slaMet"
            class="tour-sla-met flex items-center gap-2 px-1 text-[12px] text-emerald-700"
          >
            <span class="h-1 w-1 rounded-full bg-emerald-500" />
            <span class="font-medium">First response SLA met</span>
            <span class="text-emerald-600/80">· just now</span>
          </div>
        </div>

        <!-- Composer -->
        <div class="shrink-0 border-t border-gray-200 bg-white px-4 py-3">
          <div class="mb-2 flex items-center gap-3 text-xs text-gray-500">
            <span>Via <span class="font-medium text-gray-700">Email</span></span>
            <span>From <span class="font-medium text-gray-700">meera@arivu.example</span></span>
            <label class="ml-auto inline-flex items-center gap-1.5">
              <span class="h-3.5 w-3.5 rounded border border-gray-300 bg-white" />
              Internal Comment
            </label>
          </div>
          <div
            class="rounded-xl border bg-white px-3 py-2.5 shadow-sm transition-colors"
            :class="beat === 'type' ? 'border-indigo-300 ring-2 ring-indigo-500/20' : 'border-gray-200'"
          >
            <div class="min-h-[3rem] text-sm" :class="showTyped && typed ? 'text-gray-900' : 'text-gray-400'">
              <template v-if="showTyped && typed">
                {{ typed }}<span v-if="beat === 'type' && typed.length < ASK_REPLY.length" class="tour-caret">|</span>
              </template>
              <template v-else>Reply to customer or add an internal comment…</template>
            </div>
            <div class="mt-2 flex items-center justify-between">
              <button type="button" tabindex="-1" class="rounded p-1 text-gray-400"><PaperClipIcon class="h-4 w-4" /></button>
              <button
                type="button"
                tabindex="-1"
                class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-colors"
                :class="showTyped && typed.length >= ASK_REPLY.length && beat === 'type' ? 'bg-indigo-600' : showOutbound ? 'bg-indigo-600 opacity-50' : 'bg-indigo-600 opacity-40'"
              >
                <PaperAirplaneIcon class="h-3.5 w-3.5" />
                Send
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Details + SLA -->
      <aside class="flex w-[min(17.5rem,32%)] shrink-0 flex-col overflow-hidden border-l border-gray-200 bg-white">
        <div class="flex shrink-0 gap-1 border-b border-gray-200 px-2">
          <button type="button" tabindex="-1" class="px-2.5 py-2.5 text-[11px] font-medium text-gray-500">Details</button>
          <button type="button" tabindex="-1" class="border-b-2 border-indigo-600 px-2.5 py-2.5 text-[11px] font-semibold text-indigo-700">SLA</button>
          <button type="button" tabindex="-1" class="px-2.5 py-2.5 text-[11px] font-medium text-gray-500">Contact</button>
        </div>

        <div class="fu min-h-0 flex-1 space-y-4 overflow-hidden px-3.5 py-3" style="--d: 0.08s">
          <div>
            <div class="flex items-center justify-between gap-2">
              <p class="text-xs font-semibold text-gray-900">First response</p>
              <span
                class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                :class="
                  slaMet
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                "
              >
                {{ slaMet ? 'Met' : 'At risk' }}
              </span>
            </div>
            <p class="mt-1 text-sm font-medium tabular-nums" :class="slaMet ? 'text-emerald-700' : 'text-amber-800'">
              {{ slaMet ? 'Responded on time' : `Due in ${slaMinutes}m` }}
            </p>
            <div class="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                class="h-full rounded-full transition-[width,background-color] duration-700"
                :class="slaMet ? 'bg-emerald-500' : 'bg-amber-500'"
                :style="{ width: `${slaPct}%` }"
              />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between gap-2">
              <p class="text-xs font-semibold text-gray-900">Resolution</p>
              <span class="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                On track
              </span>
            </div>
            <p class="mt-1 text-sm text-gray-600">Due in 7h</p>
            <div class="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
              <div class="h-full w-[28%] rounded-full bg-indigo-500" />
            </div>
          </div>

          <div class="rounded-lg border border-gray-200 bg-gray-50/80 p-2.5 text-xs text-gray-600">
            <p class="font-medium text-gray-800">Organization</p>
            <p class="mt-0.5">Acme Textiles</p>
            <p class="mt-2 font-medium text-gray-800">Related deal</p>
            <p class="mt-0.5 truncate">Spring catalogue · Negotiation</p>
          </div>

          <div class="flex items-center gap-2 text-xs text-gray-500">
            <ClockIcon class="h-3.5 w-3.5" />
            Opened 42 mins ago
          </div>
          <div class="flex items-center gap-2 text-xs text-gray-500">
            <UserCircleIcon class="h-3.5 w-3.5" />
            Contact · Priya Raman
          </div>
          <div class="flex items-center gap-2 text-xs text-gray-500">
            <EnvelopeIcon class="h-3.5 w-3.5" />
            priya@acme-textiles.example
          </div>
          <div class="flex items-center gap-2 text-xs text-gray-500">
            <BookmarkIcon class="h-3.5 w-3.5" />
            Linked from Home alert
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.tour-suggest {
  animation: tour-suggest-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes tour-suggest-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tour-outbound {
  animation: tour-outbound-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes tour-outbound-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.tour-sla-met {
  animation: tour-suggest-in 400ms ease both;
}

.tour-caret {
  display: inline-block;
  margin-left: 1px;
  animation: tour-blink 0.9s step-end infinite;
  color: rgb(79 70 229);
}
@keyframes tour-blink {
  50% {
    opacity: 0;
  }
}
</style>
