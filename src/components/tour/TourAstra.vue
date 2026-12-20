<script setup lang="ts">
// Astra AI Global Copilot (/astra) — kinetic beat after Helpdesk.
// Story: Meera asks across Acme deal + CS-1042; Astra proposes confirmable next moves.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  MagnifyingGlassIcon,
  MicrophoneIcon,
  PaperAirplaneIcon,
  PlusIcon,
  Squares2X2Icon,
} from '@heroicons/vue/24/outline'

type Beat = 'idle' | 'typing' | 'thinking' | 'answer' | 'propose' | 'confirm'

const ASK =
  'Acme is in Negotiation and CS-1042 is at risk — what should I do next across both?'

const beat = ref<Beat>('idle')
const typed = ref('')
const confirmPulse = ref(false)
const timers: number[] = []

const chats = [
  { id: '1', title: 'Acme Textiles · deal + case', active: true },
  { id: '2', title: 'Pipeline pulse this week', active: false },
  { id: '3', title: 'SLA risk on Sunrise Clinics', active: false },
]

const proposal = {
  label: 'Send Priya the ship-to confirmation',
  rationale: 'Deal is Negotiation; QT-0148 accepted. Attach INV-0231 and Warehouse 2 (Pune).',
  details: [
    ['To', 'priya@acme-textiles.example'],
    ['Deal', 'Spring catalogue · Negotiation'],
    ['Case', 'CS-1042 · First response met'],
  ],
}

const next = {
  label: 'Close the loop on CS-1042',
  rationale: 'Meera’s ETA reply met first response. Mark resolution summary once the lot ships tomorrow.',
}

const showAsk = computed(() => ['typing', 'thinking', 'answer', 'propose', 'confirm'].includes(beat.value))
const showThinking = computed(() => beat.value === 'thinking')
const showAnswer = computed(() => ['answer', 'propose', 'confirm'].includes(beat.value))
const showPropose = computed(() => ['propose', 'confirm'].includes(beat.value))

function jumpToFinal() {
  typed.value = ASK
  beat.value = 'confirm'
  confirmPulse.value = true
}

function runChoreography() {
  // Beat budget ~11s: hero → typed ask → think → answer → propose → confirm hold.
  // 0.9s — start typing (brief Astra AI hero first)
  timers.push(
    window.setTimeout(() => {
      beat.value = 'typing'
      typed.value = ''
      let i = 0
      const id = window.setInterval(() => {
        i += 1
        typed.value = ASK.slice(0, i)
        if (i >= ASK.length) clearInterval(id)
      }, 20)
      timers.push(id)
    }, 900),
  )

  // 3.5s — thinking
  timers.push(
    window.setTimeout(() => {
      typed.value = ASK
      beat.value = 'thinking'
    }, 3500),
  )

  // 4.6s — answer (ties deal + case)
  timers.push(window.setTimeout(() => (beat.value = 'answer'), 4600))

  // 6.1s — proposed actions
  timers.push(window.setTimeout(() => (beat.value = 'propose'), 6100))

  // 7.8s — confirm pulse; hold through end of screen
  timers.push(
    window.setTimeout(() => {
      beat.value = 'confirm'
      confirmPulse.value = true
    }, 7800),
  )
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    jumpToFinal()
    return
  }
  runChoreography()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  timers.forEach(clearInterval)
})
</script>

<template>
  <div class="astra-copilot relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-neutral-50" :data-tour-beat="beat">
    <div class="flex min-h-0 flex-1 overflow-hidden">
      <!-- Conversation sidebar -->
      <div class="relative hidden h-full w-[17.5rem] shrink-0 overflow-hidden md:block">
        <aside class="flex h-full w-full min-h-0 flex-col border-r border-neutral-200/70 bg-white/90">
          <div class="flex shrink-0 flex-col gap-2 px-3 py-2.5">
            <div class="flex items-center justify-between gap-1.5">
              <p class="min-w-0 truncate text-[11px] font-medium uppercase tracking-wide text-neutral-400">Chats</p>
              <div class="flex shrink-0 items-center gap-1">
                <button type="button" tabindex="-1" class="inline-flex items-center gap-1 rounded-lg bg-primary-500 px-2 py-1 text-[11px] font-medium text-white">
                  <PlusIcon class="h-3.5 w-3.5" />
                  New chat
                </button>
                <button type="button" tabindex="-1" class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200/80 text-neutral-500" aria-label="Collapse sidebar">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3.75" y="4.75" width="16.5" height="14.5" rx="2.25" stroke="currentColor" stroke-width="1.5" />
                    <path d="M9.25 5v14" stroke="currentColor" stroke-width="1.5" />
                    <path d="M5.75 9h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                    <path d="M5.75 12h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                    <path d="M5.75 15h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="flex rounded-lg bg-neutral-100/90 p-0.5" role="tablist">
              <button type="button" tabindex="-1" class="flex-1 rounded-md bg-white px-1.5 py-1 text-[11px] font-medium text-neutral-900 shadow-sm">All</button>
              <button type="button" tabindex="-1" class="flex-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-neutral-500">Chats</button>
              <button type="button" tabindex="-1" class="flex-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-neutral-500">Canvases</button>
            </div>
          </div>

          <div class="min-h-0 flex-1 overflow-hidden px-1.5 pb-2">
            <section>
              <p class="px-2 pb-0.5 pt-1 text-[10px] font-medium uppercase tracking-wide text-neutral-400">Today</p>
              <ul class="space-y-px">
                <li v-for="(c, i) in chats" :key="c.id">
                  <div
                    class="fu group flex items-center gap-0.5 rounded-lg px-1.5 py-1"
                    :class="c.active ? 'bg-primary-50' : ''"
                    :style="{ '--d': 0.06 + i * 0.05 + 's' }"
                  >
                    <button
                      type="button"
                      tabindex="-1"
                      class="flex min-w-0 flex-1 items-center gap-1.5 truncate text-left text-[13px] font-normal leading-5"
                      :class="c.active ? 'text-primary-800' : 'text-neutral-700'"
                    >
                      <span class="truncate">{{ c.title }}</span>
                    </button>
                  </div>
                </li>
              </ul>
            </section>
          </div>
        </aside>
      </div>

      <!-- Chat column -->
      <section class="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-neutral-50">
        <div class="relative z-10 flex min-h-0 flex-1 flex-col">
          <div class="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 py-5 sm:px-6">
            <div class="mx-auto flex w-full max-w-3xl flex-col justify-end space-y-5">
              <!-- Empty hero before ask -->
              <div v-if="beat === 'idle'" class="fu flex flex-1 flex-col items-center justify-center py-10 text-center" style="--d: 0s">
                <img src="/app/ai-logo.svg" alt="" class="h-14 w-14 object-contain" />
                <p class="mt-3 text-lg font-semibold text-neutral-900">Astra AI</p>
                <p class="mt-1 text-sm text-neutral-500">The intelligence behind your work.</p>
              </div>

              <!-- User turn (typed) -->
              <div v-if="showAsk" class="fu flex justify-end gap-3" style="--d: 0s">
                <div class="max-w-[85%] rounded-3xl rounded-br-lg bg-sky-50 px-4 py-2.5 text-sm text-sky-950">
                  <p class="whitespace-pre-wrap break-words">
                    {{ typed }}<span v-if="beat === 'typing' && typed.length < ASK.length" class="tour-caret">|</span>
                  </p>
                </div>
              </div>

              <div v-if="showThinking" class="fu flex items-center gap-2 text-sm text-neutral-500" style="--d: 0.04s">
                <img src="/app/ai-logo.svg" alt="" class="h-5 w-5 animate-pulse object-contain" />
                Reading Deals · Helpdesk · Inventory…
              </div>

              <!-- Astra turn -->
              <div v-if="showAnswer" class="fu flex justify-start gap-3" style="--d: 0.05s">
                <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-neutral-200/70">
                  <img src="/app/ai-logo.svg" alt="" class="h-5 w-5 object-contain" />
                </div>
                <div class="min-w-0 max-w-[min(100%,42rem)] flex-1 space-y-3">
                  <div class="space-y-3 text-sm leading-relaxed text-neutral-800">
                    <p>
                      Two threads, one customer.
                      <span class="font-semibold text-neutral-900">Spring catalogue</span> is in
                      <span class="font-medium text-primary-700">Negotiation</span> at
                      <span class="font-semibold tabular-nums">₹420,000</span>, and
                      <span class="font-semibold text-neutral-900">CS-1042</span> just cleared first-response SLA.
                    </p>
                    <ul class="space-y-1.5 rounded-2xl border border-neutral-200/80 bg-white px-4 py-3 text-[13px] text-neutral-700 shadow-sm">
                      <li class="flex gap-2"><span class="text-emerald-500">✓</span><span>QT-0148 accepted · stock reserved</span></li>
                      <li class="flex gap-2"><span class="text-emerald-500">✓</span><span>CS-1042 — ETA reply sent (SLA met)</span></li>
                      <li class="flex gap-2"><span class="text-amber-500">→</span><span>Confirm ship-to with Priya to move Contract Sent</span></li>
                    </ul>
                  </div>

                  <div v-if="showPropose" class="fu space-y-2 rounded-2xl border border-neutral-200 bg-white p-3" style="--d: 0.08s">
                    <p class="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Proposed actions</p>

                    <div
                      class="rounded-xl border px-3 py-2.5 transition-shadow"
                      :class="confirmPulse ? 'tour-confirm border-primary-300 shadow-[0_0_0_3px_rgba(79,70,229,0.18)]' : 'border-neutral-100'"
                    >
                      <p class="text-sm font-medium text-neutral-900">{{ proposal.label }}</p>
                      <p class="mt-0.5 whitespace-pre-line text-xs text-neutral-500">{{ proposal.rationale }}</p>
                      <dl class="mt-2 space-y-1 border-t border-neutral-100 pt-2">
                        <div v-for="row in proposal.details" :key="row[0]" class="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-2 text-xs">
                          <dt class="text-neutral-400">{{ row[0] }}</dt>
                          <dd class="truncate text-neutral-700">{{ row[1] }}</dd>
                        </div>
                      </dl>
                      <div class="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          tabindex="-1"
                          class="rounded-full px-3 py-1 text-xs font-medium text-white"
                          :class="confirmPulse ? 'bg-primary-600' : 'bg-primary-500'"
                        >
                          {{ confirmPulse ? 'Confirmed' : 'Confirm' }}
                        </button>
                        <button type="button" tabindex="-1" class="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600">
                          Dismiss
                        </button>
                      </div>
                    </div>

                    <div class="rounded-xl border border-neutral-100 px-3 py-2.5">
                      <p class="text-sm font-medium text-neutral-900">{{ next.label }}</p>
                      <p class="mt-0.5 whitespace-pre-line text-xs text-neutral-500">{{ next.rationale }}</p>
                      <div class="mt-2 flex flex-wrap gap-2">
                        <button type="button" tabindex="-1" class="rounded-full bg-primary-500 px-3 py-1 text-xs font-medium text-white">Confirm</button>
                        <button type="button" tabindex="-1" class="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600">Dismiss</button>
                        <button type="button" tabindex="-1" class="rounded-full bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-700">Open case</button>
                      </div>
                    </div>

                    <p class="mt-1 text-[11px] text-neutral-400">Sources: Deals · Helpdesk · Quotes · Inventory</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Composer -->
          <div class="shrink-0 border-t border-neutral-200/60 bg-neutral-50/95 px-3 py-3 backdrop-blur sm:px-6 sm:py-4">
            <div class="mx-auto w-full max-w-3xl">
              <div class="astra-composer-shell flex flex-col gap-2 rounded-[1.35rem] border border-neutral-200 bg-white p-2.5 shadow-sm">
                <div class="flex items-end gap-2">
                  <div class="max-h-40 min-h-[2.75rem] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-neutral-400">
                    Ask, write, or search for anything…
                  </div>
                  <button type="button" tabindex="-1" class="mb-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600" aria-label="Start voice">
                    <MicrophoneIcon class="h-4 w-4" />
                  </button>
                  <button type="button" tabindex="-1" class="mb-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white opacity-35" aria-label="Send" disabled>
                    <PaperAirplaneIcon class="h-4 w-4 translate-x-px -rotate-45" />
                  </button>
                </div>
                <div class="flex items-center gap-2 px-1 pb-0.5 opacity-90">
                  <div class="inline-flex items-center rounded-full bg-neutral-100 p-0.5" role="tablist">
                    <button type="button" tabindex="-1" class="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-emerald-600 shadow-sm">
                      <MagnifyingGlassIcon class="h-3.5 w-3.5" />
                      Astra AI
                    </button>
                    <button type="button" tabindex="-1" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-500">
                      <Squares2X2Icon class="h-3.5 w-3.5" />
                      Astra Studio
                    </button>
                  </div>
                </div>
              </div>
              <p class="mt-2 text-center text-[10px] text-neutral-400">
                Astra AI uses your Platform data. Writes still need your confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tour-caret {
  display: inline-block;
  margin-left: 1px;
  animation: tour-blink 0.9s step-end infinite;
  color: rgb(3 105 161);
}
@keyframes tour-blink {
  50% {
    opacity: 0;
  }
}

.tour-confirm {
  animation: tour-confirm-pulse 900ms ease;
}
@keyframes tour-confirm-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
  40% {
    box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.22);
  }
}
</style>
