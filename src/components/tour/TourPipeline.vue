<script setup lang="ts">
/**
 * Deals Pipeline tour beat — kanban → stage move → full deal record → Astra side panel.
 * Mirrors: Deals.vue / KanbanBoard.vue, DealRecordPage.vue, AstraSidePanel.vue.
 * One pass (no loop); reduced-motion jumps to the final composition.
 */
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import {
  AcademicCapIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BanknotesIcon,
  Bars3BottomLeftIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  Cog6ToothIcon,
  DocumentDuplicateIcon,
  EllipsisVerticalIcon,
  EnvelopeIcon,
  FaceSmileIcon,
  FunnelIcon,
  LinkIcon,
  ListBulletIcon,
  MagnifyingGlassIcon,
  MicrophoneIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  PencilSquareIcon,
  PlusIcon,
  PrinterIcon,
  PuzzlePieceIcon,
  StarIcon,
  TagIcon,
  UserIcon,
  ViewColumnsIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'
import { CheckIcon, FlagIcon as FlagIconSolid } from '@heroicons/vue/24/solid'

type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'
type Beat = 'idle' | 'lift' | 'fly' | 'landed' | 'record' | 'astra' | 'ask' | 'reply'

interface Owner {
  firstName: string
  lastName: string
}

interface Deal {
  id: string
  name: string
  amount: number
  expectedCloseDate: string
  probability: number
  priority: Priority
  account: string
  contact: string
  assignedTo: Owner
  stage: string
}

interface Stage {
  name: string
  color: string
}

const DIGIT_GROUPING: 'international' | 'indian' = 'international'
const ORG_CURRENCY = 'INR'
const TODAY = '2026-11-24'
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ACME_ID = 'acme'
const COLUMN_WIDTH = '320px'

function formatNumberWithDisplayPrefs(value: number, options: Intl.NumberFormatOptions = {}): string {
  const groupingLocale = DIGIT_GROUPING === 'indian' ? 'en-IN' : 'en-US'
  return new Intl.NumberFormat(groupingLocale, options).format(value)
}

function formatCurrency(amount: number): string {
  return formatNumberWithDisplayPrefs(amount || 0, {
    style: 'currency',
    currency: ORG_CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
}

/** Record page amount display (2 fraction digits). */
function formatCurrencyExact(amount: number): string {
  return formatNumberWithDisplayPrefs(amount || 0, {
    style: 'currency',
    currency: ORG_CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** Soft stage chip — picklistChipStyle() (never solid fill). */
function softChipStyle(hex: string): Record<string, string> {
  const raw = hex.replace('#', '')
  const r = parseInt(raw.slice(0, 2), 16)
  const g = parseInt(raw.slice(2, 4), 16)
  const b = parseInt(raw.slice(4, 6), 16)
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  const ink =
    luminance > 0.55
      ? `#${[r, g, b].map((c) => Math.round(c * 0.52).toString(16).padStart(2, '0')).join('')}`
      : hex
  return {
    backgroundColor: `rgba(${r}, ${g}, ${b}, 0.12)`,
    color: ink,
    borderColor: `rgba(${r}, ${g}, ${b}, 0.28)`,
  }
}

function formatCloseShort(value: string): string {
  const [y = 0, m = 1, d = 1] = value.split('-').map(Number)
  return `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}/${y}`
}

function formatStatCurrency(amount: number): string {
  return formatNumberWithDisplayPrefs(amount, {
    style: 'currency',
    currency: ORG_CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatDate(value: string): string {
  const [y = 0, m = 1, d = 1] = value.split('-').map(Number)
  return `${MONTHS_SHORT[m - 1] ?? ''} ${String(d).padStart(2, '0')}, ${y}`
}

function isOverdue(date: string): boolean {
  return date < TODAY
}

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const AVATAR_COLORS: Record<string, { bg: string; text: string }> = {
  A: { bg: 'bg-red-100', text: 'text-red-700' },
  M: { bg: 'bg-violet-100', text: 'text-violet-700' },
  P: { bg: 'bg-rose-100', text: 'text-rose-700' },
}
const AVATAR_FALLBACK = { bg: 'bg-gray-100', text: 'text-gray-700' }

function initials(user: Owner): string {
  return `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase()
}
function avatarColor(user: Owner): { bg: string; text: string } {
  return AVATAR_COLORS[initials(user)[0] ?? ''] ?? AVATAR_FALLBACK
}
function displayName(user: Owner): string {
  return `${user.firstName} ${user.lastName}`.trim()
}
function priorityClass(priority: Priority): string {
  const p = priority.toLowerCase()
  if (p === 'urgent') return 'text-red-600'
  if (p === 'high') return 'text-amber-600'
  return 'text-gray-500'
}

const stages: Stage[] = [
  { name: 'New', color: '#6B7280' },
  { name: 'Qualification', color: '#3B82F6' },
  { name: 'Proposal', color: '#8B5CF6' },
  { name: 'Negotiation', color: '#06B6D4' },
  { name: 'Contract Sent', color: '#10B981' },
  { name: 'Closed Won', color: '#F59E0B' },
  { name: 'Closed Lost', color: '#EF4444' },
]

const meera: Owner = { firstName: 'Meera', lastName: 'Krishnan' }
const arjun: Owner = { firstName: 'Arjun', lastName: 'Sharma' }

const deals = ref<Deal[]>([
  { id: 'n1', name: 'Sunrise Clinics · Two new branches', amount: 320000, expectedCloseDate: '2026-12-22', probability: 0, priority: 'Medium', account: 'Sunrise Clinics', contact: 'Anika Shah', assignedTo: arjun, stage: 'New' },
  { id: 'n2', name: 'Kalla Foods · 25 seats add-on', amount: 125000, expectedCloseDate: '2026-12-18', probability: 0, priority: 'Low', account: 'Kalla Foods', contact: 'Ravi Kalla', assignedTo: meera, stage: 'New' },
  { id: 'a', name: 'Lakshmi Textiles · Rollout', amount: 380000, expectedCloseDate: '2026-12-04', probability: 25, priority: 'Medium', account: 'Lakshmi Textiles', contact: 'Suresh Nair', assignedTo: arjun, stage: 'Qualification' },
  { id: 'b', name: 'Orbit Logistics · 40 seats', amount: 210000, expectedCloseDate: '2026-12-11', probability: 25, priority: 'Medium', account: 'Orbit Logistics', contact: 'Neha Kapoor', assignedTo: meera, stage: 'Qualification' },
  { id: 'acme', name: 'Acme Textiles · Spring catalogue', amount: 420000, expectedCloseDate: '2026-11-28', probability: 60, priority: 'High', account: 'Acme Textiles', contact: 'Priya Raman', assignedTo: meera, stage: 'Proposal' },
  { id: 'c', name: 'Metro Retail · 100 users', amount: 240000, expectedCloseDate: '2026-11-29', probability: 50, priority: 'Medium', account: 'Metro Retail', contact: 'Imran Ali', assignedTo: meera, stage: 'Proposal' },
  { id: 'd', name: 'Sunrise Clinics · Suite', amount: 860000, expectedCloseDate: '2026-11-27', probability: 70, priority: 'High', account: 'Sunrise Clinics', contact: 'Anika Shah', assignedTo: arjun, stage: 'Negotiation' },
  { id: 'e', name: 'Kalla Foods · Annual', amount: 190000, expectedCloseDate: '2026-11-18', probability: 100, priority: 'Medium', account: 'Kalla Foods', contact: 'Ravi Kalla', assignedTo: meera, stage: 'Closed Won' },
])

const beat = ref<Beat>('idle')
const timers: number[] = []
const boardScroll = ref<HTMLElement | null>(null)
const boardRoot = ref<HTMLElement | null>(null)
const flyerStyle = ref<Record<string, string>>({})
const flyerDeal = ref<Deal | null>(null)
const askText = ref('')

const showRecord = computed(() => ['record', 'astra', 'ask', 'reply'].includes(beat.value))
const showAstra = computed(() => ['astra', 'ask', 'reply'].includes(beat.value))
const flying = computed(() => beat.value === 'lift' || beat.value === 'fly')

const acme = computed(() => deals.value.find((d) => d.id === ACME_ID)!)
const stageMeta = computed(() => stages.find((s) => s.name === acme.value.stage) ?? stages[2]!)
const stageChipStyle = computed(() => softChipStyle(stageMeta.value.color))
const weightedAmount = computed(() => Math.round((acme.value.amount * acme.value.probability) / 100))

const recordTabTitle = inject<Ref<string | null>>('tourRecordTabTitle', ref(null))
watch(
  showRecord,
  (open) => {
    recordTabTitle.value = open ? acme.value.name : null
  },
  { immediate: true },
)

const paneIcons = [
  { id: 'activity', label: 'Activity', icon: ClockIcon, active: true },
  { id: 'related', label: 'Related Records', icon: LinkIcon, active: false },
  { id: 'learning', label: 'Learning', icon: AcademicCapIcon, active: false },
  { id: 'documents', label: 'Documents', icon: DocumentDuplicateIcon, active: false },
  { id: 'details', label: 'Details', icon: Bars3BottomLeftIcon, active: false },
  { id: 'integrations', label: 'Integrations', icon: PuzzlePieceIcon, active: false },
]

const lineItems = [
  {
    name: 'Spring catalogue · fabric lot',
    sku: 'ITM-0148',
    qty: 320,
    unitPrice: 1312.5,
    discount: 0,
    total: 420000,
  },
]

const playbookSteps = [
  {
    id: 'pb1',
    title: 'Confirm ship-to with Priya',
    type: 'Task',
    due: '11/26/2026',
    status: 'Pending' as 'Pending' | 'Completed' | 'Blocked',
    required: true,
    blocked: false,
    waitingOn: null as string | null,
  },
  {
    id: 'pb2',
    title: 'Send INV-0231 + Contract Sent',
    type: 'Task',
    due: '11/28/2026',
    status: 'Blocked' as 'Pending' | 'Completed' | 'Blocked',
    required: true,
    blocked: true,
    waitingOn: 'Confirm ship-to with Priya',
  },
]

const columns = computed(() =>
  stages.map((stage) => {
    const items = deals.value.filter((deal) => deal.stage === stage.name)
    return {
      ...stage,
      items,
      total: items.reduce((sum, deal) => sum + deal.amount, 0),
      bg: hexToRgba(stage.color, 0.03),
    }
  }),
)

const stats = computed(() => {
  const open = deals.value.filter((deal) => deal.stage !== 'Closed Won' && deal.stage !== 'Closed Lost')
  const won = deals.value.filter((deal) => deal.stage === 'Closed Won')
  const lost = deals.value.filter((deal) => deal.stage === 'Closed Lost')
  const closedCount = won.length + lost.length
  return [
    { key: 'pipelineValue', name: 'Pipeline Value', stat: formatStatCurrency(open.reduce((sum, deal) => sum + deal.amount, 0)) },
    { key: 'activeDeals', name: 'Open Deals', stat: formatNumberWithDisplayPrefs(open.length) },
    { key: 'wonValue', name: 'Won Value', stat: formatStatCurrency(won.reduce((sum, deal) => sum + deal.amount, 0)) },
    { key: 'winRate', name: 'Win Rate', stat: `${closedCount > 0 ? Math.round((won.length / closedCount) * 100) : 0}%` },
  ]
})

/** Record activity feed — ActivitySystemRow + ActivityCommentCard shapes. */
type ActivityEvent =
  | {
      kind: 'comment'
      who: string
      body: string
      when: string
      owner: Owner
    }
  | {
      kind: 'system'
      actor: string
      field: string
      from: string
      to: string
      when: string
    }

const activityBase: ActivityEvent[] = [
  {
    kind: 'system',
    actor: 'You',
    field: 'Stage',
    from: 'Qualification',
    to: 'Proposal',
    when: '2 days ago',
  },
  {
    kind: 'comment',
    who: 'Arjun Sharma',
    body: 'Reserved 320 units in Warehouse 2 against QT-0148.',
    when: 'Yesterday',
    owner: arjun,
  },
  {
    kind: 'comment',
    who: 'Priya Raman',
    body: 'QT-0148 accepted — please confirm Warehouse 2 (Pune) as the ship-to.',
    when: '2 hours ago',
    owner: { firstName: 'Priya', lastName: 'Raman' },
  },
]

const activityStageMove: ActivityEvent = {
  kind: 'system',
  actor: 'You',
  field: 'Stage',
  from: 'Proposal',
  to: 'Negotiation',
  when: 'just now',
}

const activityEvents = computed(() =>
  beat.value === 'record' || beat.value === 'landed'
    ? activityBase
    : [...activityBase, activityStageMove],
)

const ASK = 'What’s blocking Acme from closing this week?'
const typedAsk = computed(() => askText.value)

function focusProposalColumns() {
  const el = boardScroll.value
  if (!el) return
  // Scroll so Proposal sits near the left edge of the board.
  el.scrollLeft = 320 + 20 // New + gap ≈ leave Qualification peeking
}

function placeFlyerAtCard() {
  const root = boardRoot.value
  const card = root?.querySelector<HTMLElement>(`[data-id="${ACME_ID}"]`)
  if (!root || !card) return null
  const rr = root.getBoundingClientRect()
  const cr = card.getBoundingClientRect()
  return {
    left: cr.left - rr.left,
    top: cr.top - rr.top,
    width: cr.width,
  }
}

function placeFlyerAtNegotiation() {
  const root = boardRoot.value
  const col = root?.querySelector<HTMLElement>('[data-stage="Negotiation"] .kanban-column-list')
  if (!root || !col) return null
  const rr = root.getBoundingClientRect()
  const cr = col.getBoundingClientRect()
  return {
    left: cr.left - rr.left,
    top: cr.top - rr.top + 4,
    width: Math.min(cr.width, 288),
  }
}

function moveAcmeToNegotiation() {
  deals.value = deals.value.map((d) =>
    d.id === ACME_ID ? { ...d, stage: 'Negotiation', probability: 70 } : d,
  )
}

function jumpToFinal() {
  moveAcmeToNegotiation()
  flyerDeal.value = null
  askText.value = ASK
  beat.value = 'reply'
}

async function waitForAcmeCard(attempts = 24): Promise<boolean> {
  for (let i = 0; i < attempts; i++) {
    focusProposalColumns()
    await nextTick()
    if (boardRoot.value?.querySelector(`[data-id="${ACME_ID}"]`)) return true
    await new Promise<void>((r) => {
      timers.push(window.setTimeout(r, 50))
    })
  }
  return false
}

async function runChoreography() {
  const ready = await waitForAcmeCard()
  if (!ready) {
    jumpToFinal()
    return
  }

  // Beat budget ~12s (matches ProductTour Pipeline dur):
  // board drag → hold clean record (2-col + lines/playbook) → Astra ask/reply.
  // 0.55s — lift Acme card
  timers.push(
    window.setTimeout(async () => {
      focusProposalColumns()
      await nextTick()
      const from = placeFlyerAtCard()
      if (!from) {
        jumpToFinal()
        return
      }
      flyerDeal.value = { ...acme.value }
      flyerStyle.value = {
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        transform: 'scale(1) rotate(0deg)',
        transition: 'none',
      }
      beat.value = 'lift'
      await nextTick()
      // Force reflow so the lift transition plays from the resting pose.
      void boardRoot.value?.offsetWidth
      flyerStyle.value = {
        ...flyerStyle.value,
        transform: 'scale(1.04) rotate(1deg)',
        transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease',
      }
    }, 550),
  )

  // 0.95s — fly into Negotiation
  timers.push(
    window.setTimeout(async () => {
      if (!flyerDeal.value) return
      beat.value = 'fly'
      await nextTick()
      const to = placeFlyerAtNegotiation()
      if (!to) {
        moveAcmeToNegotiation()
        flyerDeal.value = null
        beat.value = 'landed'
        return
      }
      flyerStyle.value = {
        left: `${to.left}px`,
        top: `${to.top}px`,
        width: `${to.width}px`,
        transform: 'scale(1.03) rotate(-1deg)',
        transition:
          'left 1.35s cubic-bezier(0.22, 1, 0.36, 1), top 1.35s cubic-bezier(0.22, 1, 0.36, 1), transform 1.35s ease',
      }
    }, 950),
  )

  // 2.4s — land
  timers.push(
    window.setTimeout(() => {
      moveAcmeToNegotiation()
      flyerDeal.value = null
      beat.value = 'landed'
    }, 2400),
  )

  // 3.15s — open record (2-col layout before Astra)
  timers.push(window.setTimeout(() => (beat.value = 'record'), 3150))

  // 5.9s — Astra rail (≈2.75s to read lines + playbook)
  timers.push(window.setTimeout(() => (beat.value = 'astra'), 5900))

  // 6.8s — start typing
  timers.push(
    window.setTimeout(() => {
      beat.value = 'ask'
      askText.value = ''
      let i = 0
      const typeTimer = window.setInterval(() => {
        i += 1
        askText.value = ASK.slice(0, i)
        if (i >= ASK.length) clearInterval(typeTimer)
      }, 26)
      timers.push(typeTimer)
    }, 6800),
  )

  // 8.6s — reply + proposal; hold through end of screen
  timers.push(window.setTimeout(() => (beat.value = 'reply'), 8600))
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    jumpToFinal()
    focusProposalColumns()
    return
  }
  void runChoreography()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  timers.forEach(clearInterval)
  recordTabTitle.value = null
})
</script>

<template>
  <div class="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white" :data-tour-beat="beat">
    <!-- ========== Kanban ========== -->
    <div
      class="flex min-h-0 flex-1 flex-col overflow-hidden p-6 transition-opacity duration-300"
      :class="showRecord ? 'pointer-events-none opacity-0' : 'opacity-100'"
    >
      <div class="mx-auto flex w-full min-h-0 flex-1 flex-col">
        <div class="fu mb-4 flex shrink-0 flex-row items-center justify-between gap-4" style="--d: 0s">
          <div class="min-w-0 flex-1">
            <button type="button" tabindex="-1" class="inline-flex max-w-full min-w-0 items-center gap-1.5 text-xl font-bold text-gray-900">
              <span class="truncate">All Deals</span>
              <ChevronDownIcon class="h-4 w-4 text-gray-500" aria-hidden="true" />
            </button>
          </div>
          <div class="flex flex-shrink-0 items-center gap-2.5">
            <button type="button" tabindex="-1" class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700">
              <XMarkIcon class="h-4 w-4" /><span>Hide</span>
            </button>
            <button type="button" tabindex="-1" class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700">
              <Cog6ToothIcon class="h-4 w-4" /><span>Customize</span>
            </button>
            <div class="relative flex h-[34px] min-w-[200px] items-stretch rounded-lg border border-gray-200/80 bg-gray-100 p-[0.1rem] shadow-inner">
              <button type="button" tabindex="-1" class="relative z-10 flex flex-1 items-center justify-center gap-1.5 rounded-md bg-white px-2.5 text-sm font-medium text-indigo-600">
                <ViewColumnsIcon class="h-4 w-4 shrink-0" />Pipeline
              </button>
              <button type="button" tabindex="-1" class="relative z-10 flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-gray-600">
                <ListBulletIcon class="h-4 w-4 shrink-0" />List
              </button>
            </div>
            <button type="button" tabindex="-1" class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white">
              <PlusIcon class="h-4 w-4" /><span>New Deal</span>
            </button>
            <button type="button" tabindex="-1" class="inline-flex size-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700" aria-label="More actions">
              <EllipsisVerticalIcon class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div class="fu mb-4 shrink-0" style="--d: 0.08s">
          <div role="toolbar" aria-label="List statistics" class="flex items-stretch overflow-hidden rounded-lg border border-gray-200 bg-white">
            <button
              v-for="item in stats"
              :key="item.key"
              type="button"
              tabindex="-1"
              class="group flex min-w-[7rem] flex-1 flex-col items-start gap-1.5 border-r border-gray-100 px-4 py-3 text-left last:border-r-0"
            >
              <span class="truncate text-xs font-medium uppercase tracking-wide text-gray-500">{{ item.name }}</span>
              <span class="text-lg font-semibold tabular-nums text-gray-900">{{ item.stat }}</span>
            </button>
          </div>
        </div>

        <div class="fu relative mb-3 flex shrink-0 flex-col gap-4" style="--d: 0.16s">
          <div class="flex flex-row gap-3">
            <div class="w-80">
              <div class="relative">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="pointer-events-none absolute left-2.5 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-gray-400">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input type="text" placeholder="Search deals..." readonly tabindex="-1" class="block h-8 w-full rounded-lg border border-gray-200 bg-white pl-8 pr-9 text-sm text-gray-900 outline-1 -outline-offset-1 outline-gray-300/20 placeholder:text-gray-500" />
              </div>
            </div>
            <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
              <button type="button" tabindex="-1" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-sm font-medium text-gray-700">
                <FunnelIcon class="h-3.5 w-3.5" /><span>Filters</span>
              </button>
            </div>
          </div>
        </div>

        <div ref="boardRoot" class="relative min-h-0 flex-1 overflow-hidden">
          <div ref="boardScroll" class="tour-kanban-scroll h-full overflow-x-auto overflow-y-hidden pb-2">
            <div class="flex items-start gap-5" style="width: max-content">
              <div
                v-for="(col, ci) in columns"
                :key="col.name"
                class="fu kanban-column flex flex-none flex-col overflow-hidden rounded-xl border border-gray-100 shadow-sm"
                :class="beat === 'landed' && col.name === 'Negotiation' ? 'tour-col-pulse' : ''"
                :style="{
                  backgroundColor: col.bg,
                  width: COLUMN_WIDTH,
                  minWidth: COLUMN_WIDTH,
                  maxWidth: COLUMN_WIDTH,
                  '--d': 0.24 + ci * 0.05 + 's',
                }"
                :data-stage="col.name"
              >
                <div class="flex shrink-0 items-center justify-between gap-2 px-4 py-3" :style="{ backgroundColor: col.color }">
                  <div class="flex min-w-0 flex-1 items-center gap-2.5 rounded-full bg-white/20 px-3 py-1.5 text-white">
                    <span class="truncate text-sm font-semibold">{{ col.name }}</span>
                    <span class="flex-shrink-0 text-xs font-bold tabular-nums text-white/90">{{ col.items.length }}</span>
                  </div>
                  <span class="text-xs font-semibold tabular-nums text-white/80">{{ formatCurrency(col.total) }}</span>
                </div>

                <div class="flex max-h-[420px] flex-col overflow-hidden p-3" :style="{ backgroundColor: col.bg }">
                  <div class="kanban-column-list flex flex-col gap-3">
                    <div
                      v-for="(deal, di) in col.items"
                      :key="deal.id"
                      class="fu kanban-card min-w-0 cursor-grab rounded-xl border border-gray-100 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-all duration-200"
                      :class="[
                        deal.id === ACME_ID && flying ? 'opacity-0' : '',
                        deal.id === ACME_ID && beat === 'landed' ? 'tour-card-land' : '',
                      ]"
                      :style="{ '--d': 0.3 + ci * 0.05 + di * 0.05 + 's' }"
                      :data-id="deal.id"
                    >
                      <div class="mb-3 flex items-start justify-between gap-2">
                        <h4 class="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-tight text-gray-900">{{ deal.name }}</h4>
                      </div>
                      <div class="flex flex-col gap-1.5 text-xs text-gray-600">
                        <div class="flex items-center gap-1">
                          <BanknotesIcon class="h-3.5 w-3.5 flex-shrink-0 text-emerald-600" />
                          <span class="font-semibold text-emerald-600">{{ formatCurrency(deal.amount) }}</span>
                        </div>
                        <div class="flex items-center gap-1" :class="isOverdue(deal.expectedCloseDate) ? 'font-medium text-red-600' : ''">
                          <CalendarDaysIcon class="h-3.5 w-3.5 flex-shrink-0" />
                          <span>{{ formatDate(deal.expectedCloseDate) }}</span>
                        </div>
                        <div class="flex items-center gap-1">
                          <ChartBarIcon class="h-3.5 w-3.5 flex-shrink-0 text-blue-600" />
                          <span class="text-xs font-semibold text-blue-600">{{ deal.probability }}%</span>
                        </div>
                        <div class="flex items-center gap-1" :class="priorityClass(deal.priority)">
                          <FlagIconSolid class="h-3.5 w-3.5 flex-shrink-0" />
                          <span>{{ deal.priority }}</span>
                        </div>
                        <div class="flex items-center gap-1 truncate">
                          <BuildingOfficeIcon class="h-3.5 w-3.5 flex-shrink-0 text-gray-500" />
                          <span class="truncate">{{ deal.account }}</span>
                        </div>
                        <div class="flex min-w-0 items-center gap-1.5">
                          <div
                            class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg text-xs font-medium"
                            :class="[avatarColor(deal.assignedTo).bg, avatarColor(deal.assignedTo).text]"
                          >
                            <span>{{ initials(deal.assignedTo) }}</span>
                          </div>
                          <span class="truncate text-xs">{{ displayName(deal.assignedTo) }}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      tabindex="-1"
                      class="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-normal"
                      :style="{ color: col.color }"
                    >
                      <PlusIcon class="h-4 w-4 flex-shrink-0" />Add Deal
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Flying deal clone -->
          <div
            v-if="flyerDeal"
            class="tour-deal-flyer pointer-events-none absolute z-30 rounded-xl border border-indigo-200 bg-white p-4 shadow-[0_12px_28px_-6px_rgba(79,70,229,0.35)]"
            :style="flyerStyle"
          >
            <div class="mb-3">
              <h4 class="line-clamp-2 text-sm font-semibold leading-tight text-gray-900">{{ flyerDeal.name }}</h4>
            </div>
            <div class="flex flex-col gap-1.5 text-xs text-gray-600">
              <div class="flex items-center gap-1">
                <BanknotesIcon class="h-3.5 w-3.5 text-emerald-600" />
                <span class="font-semibold text-emerald-600">{{ formatCurrency(flyerDeal.amount) }}</span>
              </div>
              <div class="flex items-center gap-1 text-red-600">
                <CalendarDaysIcon class="h-3.5 w-3.5" />
                <span>{{ formatDate(flyerDeal.expectedCloseDate) }}</span>
              </div>
              <div class="flex items-center gap-1">
                <BuildingOfficeIcon class="h-3.5 w-3.5 text-gray-500" />
                <span>{{ flyerDeal.account }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== Deal record (DealRecordPage + RecordRightPane + AstraSidePanel) ========== -->
    <div
      v-if="showRecord"
      class="absolute inset-0 z-20 flex min-h-0 flex-col overflow-hidden bg-white"
      :class="showAstra ? 'pr-[min(22rem,38%)]' : ''"
      style="transition: padding-right 300ms ease"
    >
      <!-- RecordHeader -->
      <div class="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-6">
        <div class="flex min-w-0 items-center gap-2">
          <button type="button" tabindex="-1" class="inline-flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-500 opacity-40" aria-label="Previous">
            <ArrowLeftIcon class="h-4 w-4" />
          </button>
          <button type="button" tabindex="-1" class="inline-flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-gray-500" aria-label="Next">
            <ArrowRightIcon class="h-4 w-4" />
          </button>
          <span class="flex min-w-0 items-center gap-2 text-sm text-gray-600">
            <span class="shrink-0">Deals</span>
            <span class="h-1 w-1 shrink-0 rounded-full bg-gray-400" />
            <span class="truncate">a3f9c2e1</span>
          </span>
        </div>
        <div class="flex items-center gap-0.5">
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><EnvelopeIcon class="h-5 w-5" /></button>
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><PencilSquareIcon class="h-5 w-5" /></button>
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><TagIcon class="h-5 w-5" /></button>
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><ClipboardDocumentIcon class="h-5 w-5" /></button>
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><PrinterIcon class="h-5 w-5" /></button>
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><StarIcon class="h-5 w-5" /></button>
          <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400"><EllipsisVerticalIcon class="h-5 w-5" /></button>
        </div>
      </div>

      <div class="flex min-h-0 flex-1 overflow-hidden">
        <!-- Left: summary -->
        <div class="tour-record-left flex min-h-0 min-w-0 flex-[2] flex-col overflow-y-auto overflow-x-hidden py-5 pl-5 pr-6">
          <div class="fu flex min-w-0 items-start gap-3" style="--d: 0s">
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-yellow-100 text-yellow-700">
              <BanknotesIcon class="h-6 w-6" />
            </div>
            <div class="min-w-0 flex-1">
              <h1 class="truncate text-2xl font-semibold text-gray-900">{{ acme.name }}</h1>
              <div class="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span class="text-3xl font-bold tabular-nums text-green-600">{{ formatCurrencyExact(acme.amount) }}</span>
                <span class="text-sm text-gray-500">Weighted {{ formatCurrencyExact(weightedAmount) }}</span>
              </div>
            </div>
          </div>

          <!-- Key fields (RecordStateSection): 2-col before Astra; 1-col when rail is open.
               Stage chip uses justify-self-start — grid items stretch by default, which was
               painting the soft chip across the whole value column. -->
          <div
            class="fu record-state-section mt-5 grid gap-x-8"
            :class="showAstra ? 'grid-cols-1' : 'grid-cols-2'"
            style="--d: 0.05s"
          >
            <div class="record-field-row-grid items-center gap-x-3 py-2">
              <UserIcon class="h-4 w-4 text-gray-400" />
              <span class="min-w-0 truncate text-sm text-gray-700">Assigned To</span>
              <span class="flex min-w-0 items-center gap-1.5 text-sm text-gray-900">
                <span
                  class="flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-medium"
                  :class="[avatarColor(acme.assignedTo).bg, avatarColor(acme.assignedTo).text]"
                >{{ initials(acme.assignedTo) }}</span>
                <span class="truncate">{{ displayName(acme.assignedTo) }}</span>
              </span>
            </div>
            <div class="record-field-row-grid items-center gap-x-3 py-2">
              <BanknotesIcon class="h-4 w-4 text-gray-400" />
              <span class="min-w-0 truncate text-sm text-gray-700">Expected Value</span>
              <span class="text-sm tabular-nums text-gray-900">{{ formatCurrencyExact(acme.amount) }}</span>
            </div>
            <div class="record-field-row-grid items-center gap-x-3 py-2">
              <CheckCircleIcon class="h-4 w-4 text-gray-400" />
              <span class="min-w-0 truncate text-sm text-gray-700">Deal Stage</span>
              <button
                type="button"
                tabindex="-1"
                class="inline-flex w-fit max-w-full items-center justify-self-start overflow-hidden rounded-md border text-xs font-semibold"
                :style="stageChipStyle"
              >
                <span class="truncate px-2.5 py-1">{{ acme.stage }}</span>
                <span class="inline-flex items-center border-l px-2 py-1" :style="{ borderColor: stageChipStyle.borderColor }">
                  <ChevronDownIcon class="h-4 w-4" />
                </span>
              </button>
            </div>
            <div class="record-field-row-grid items-center gap-x-3 py-2">
              <ChartBarIcon class="h-4 w-4 text-gray-400" />
              <span class="min-w-0 truncate text-sm text-gray-700">Probability (%)</span>
              <span class="text-sm tabular-nums text-gray-900">{{ acme.probability }}%</span>
            </div>
            <div class="record-field-row-grid items-center gap-x-3 py-2">
              <BuildingOfficeIcon class="h-4 w-4 text-gray-400" />
              <span class="min-w-0 truncate text-sm text-gray-700">Organization</span>
              <span class="truncate text-sm text-gray-900">{{ acme.account }}</span>
            </div>
            <div class="record-field-row-grid items-center gap-x-3 py-2">
              <CalendarDaysIcon class="h-4 w-4 text-gray-400" />
              <span class="min-w-0 truncate text-sm text-gray-700">Close Date</span>
              <span class="text-sm" :class="isOverdue(acme.expectedCloseDate) ? 'font-medium text-red-600' : 'text-gray-900'">
                {{ formatCloseShort(acme.expectedCloseDate) }}
              </span>
            </div>
          </div>

          <div class="fu mt-5 shrink-0" style="--d: 0.08s">
            <p class="text-base font-semibold text-gray-900">Description</p>
            <div class="mt-2 rounded-lg border border-dashed border-gray-200 bg-gray-50/80 px-3 py-3 text-sm text-gray-400">
              Add description
            </div>
          </div>

          <!-- Lines (DealLinesSection) -->
          <div class="fu mt-8 shrink-0" style="--d: 0.1s">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-base font-semibold text-gray-900">Lines</p>
              <div class="inline-flex items-center rounded-md border border-gray-200 bg-gray-50 p-0.5">
                <button type="button" tabindex="-1" class="rounded bg-white px-2.5 py-1 text-xs font-medium text-gray-900 shadow-sm">
                  Manual amount
                </button>
                <button type="button" tabindex="-1" class="rounded px-2.5 py-1 text-xs font-medium text-gray-600">
                  From lines
                </button>
              </div>
            </div>

            <div class="mt-3 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ring-1 ring-gray-950/5">
              <table class="w-full text-left">
                <thead class="bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th class="px-3 py-2 font-medium">Name</th>
                    <th class="w-16 px-2 py-2 font-medium">Qty</th>
                    <th class="w-24 px-2 py-2 text-right font-medium">Unit price</th>
                    <th class="w-20 px-2 py-2 text-right font-medium">Discount</th>
                    <th class="w-28 px-3 py-2 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 text-sm">
                  <tr v-for="line in lineItems" :key="line.sku">
                    <td class="px-3 py-2.5">
                      <p class="font-medium text-gray-900">{{ line.name }}</p>
                      <p class="font-mono text-xs text-gray-500">{{ line.sku }}</p>
                    </td>
                    <td class="px-2 py-2.5 tabular-nums text-gray-900">{{ line.qty }}</td>
                    <td class="px-2 py-2.5 text-right tabular-nums text-gray-900">{{ formatCurrencyExact(line.unitPrice) }}</td>
                    <td class="px-2 py-2.5 text-right tabular-nums text-gray-500">{{ line.discount }}</td>
                    <td class="px-3 py-2.5 text-right font-medium tabular-nums text-gray-900">{{ formatCurrencyExact(line.total) }}</td>
                  </tr>
                </tbody>
              </table>
              <div class="flex flex-wrap items-center gap-3 border-t border-gray-200 bg-gray-50/80 px-3 py-2.5">
                <span class="min-w-0 flex-1 truncate text-sm text-gray-400">Search products or services…</span>
                <button type="button" tabindex="-1" class="text-xs font-medium text-indigo-600">Browse catalog</button>
                <button type="button" tabindex="-1" class="text-xs font-medium text-indigo-600">Add miscellaneous charge</button>
              </div>
              <div class="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                <span class="text-xs font-medium uppercase tracking-wide text-gray-500">Grand total</span>
                <span class="text-lg font-semibold tabular-nums text-gray-900">{{ formatCurrencyExact(acme.amount) }}</span>
              </div>
            </div>
          </div>

          <!-- Stage Playbook (PlaybookStageSection) -->
          <div class="fu mt-8 shrink-0 pb-2" style="--d: 0.12s">
            <p class="text-base font-semibold text-gray-900">Stage Playbook</p>
            <ul class="mt-3 space-y-2">
              <li
                v-for="step in playbookSteps"
                :key="step.id"
                class="rounded-lg border px-3 py-2.5"
                :class="step.blocked ? 'border-gray-200/80 bg-gray-50 opacity-80' : 'border-gray-200 bg-white'"
              >
                <div class="flex items-start gap-2.5">
                  <span
                    class="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                    :class="step.blocked ? 'border-gray-300 bg-gray-200' : 'border-gray-300'"
                    aria-hidden="true"
                  >
                    <CheckIcon v-if="step.status === 'Completed'" class="h-3 w-3 text-white" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-sm font-medium text-gray-900">{{ step.title }}</span>
                      <span
                        v-if="step.required"
                        class="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800"
                      >
                        Required
                      </span>
                      <span
                        v-if="step.blocked"
                        class="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-700"
                      >
                        Blocked
                      </span>
                    </div>
                    <p class="mt-0.5 text-xs text-gray-500">
                      <template v-if="step.blocked">{{ step.type }} · {{ step.status }}</template>
                      <template v-else>{{ step.type }} · Due {{ step.due }} · {{ step.status }}</template>
                    </p>
                    <p v-if="step.waitingOn" class="mt-1 text-xs text-gray-500">
                      Waiting on: {{ step.waitingOn }}
                    </p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Right pane: Activity + icon strip (ActivitySection + RecordActivityTimeline) -->
        <div class="flex min-h-0 w-[min(500px,46%)] shrink-0 overflow-hidden border-l border-gray-200 bg-gray-50">
          <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
            <div class="sticky top-0 z-[1] flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
              <h2 class="text-base font-semibold text-gray-900">Activity</h2>
              <div class="flex items-center gap-0.5">
                <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400" aria-label="Search">
                  <MagnifyingGlassIcon class="h-5 w-5" />
                </button>
                <button type="button" tabindex="-1" class="rounded p-1.5 text-gray-400" aria-label="Filter">
                  <FunnelIcon class="h-5 w-5" />
                </button>
              </div>
            </div>

            <!-- Feed inherits gray-50 from pane; bottom-anchored like RecordActivityTimeline -->
            <div class="fu flex min-h-0 flex-1 flex-col justify-end overflow-hidden bg-gray-50 py-1" style="--d: 0.06s">
              <ul class="space-y-0">
                <li
                  v-for="(ev, i) in activityEvents"
                  :key="i"
                  class="border-b-0 px-4 py-1.5"
                >
                  <!-- ActivitySystemRow -->
                  <div
                    v-if="ev.kind === 'system'"
                    class="flex items-start gap-2.5 px-2 py-0.5 text-[13px] text-gray-500"
                  >
                    <span class="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                    <div class="min-w-0 flex-1 space-y-1.5">
                      <div class="flex items-start justify-between gap-2">
                        <p class="text-[12px] leading-[1.4] text-gray-500">
                          <span>{{ ev.actor }}</span>
                          <span> changed </span>
                          <span class="font-semibold text-gray-900">{{ ev.field }}</span>
                        </p>
                        <span class="ml-auto whitespace-nowrap text-[12px] text-gray-400">{{ ev.when }}</span>
                      </div>
                      <p class="text-[12px] leading-[1.4] text-gray-700">
                        Changed {{ ev.field }} from "{{ ev.from }}" to "{{ ev.to }}"
                      </p>
                    </div>
                  </div>

                  <!-- ActivityCommentCard -->
                  <div
                    v-else
                    class="overflow-hidden rounded-md border border-gray-200 bg-white"
                  >
                    <div class="flex items-start justify-between gap-2 px-4 pb-2 pt-3">
                      <div class="flex min-w-0 items-center gap-3">
                        <div
                          class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-medium"
                          :class="[avatarColor(ev.owner).bg, avatarColor(ev.owner).text]"
                        >
                          {{ initials(ev.owner) }}
                        </div>
                        <div class="flex min-w-0 flex-wrap items-baseline gap-2">
                          <span class="truncate text-sm font-semibold text-gray-900">{{ ev.who }}</span>
                          <span class="text-xs text-gray-500">{{ ev.when }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="px-4 pb-3.5 text-sm leading-[1.55] text-gray-700">
                      <p class="m-0 leading-[1.55]">{{ ev.body }}</p>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <!-- CommentInput variant=activity -->
            <div class="flex-shrink-0 border-t border-gray-200 bg-white p-4">
              <div class="rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                <div class="min-h-[48px] rounded-xl px-3 py-2 text-sm text-gray-400">
                  Write a comment...
                </div>
                <div class="mt-1 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-0.5">
                    <button type="button" tabindex="-1" class="inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-md text-gray-400" aria-label="Attach">
                      <PaperClipIcon class="h-[18px] w-[18px]" />
                    </button>
                    <button type="button" tabindex="-1" class="inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-md text-[13px] font-semibold text-gray-400" aria-label="Mention">
                      @
                    </button>
                    <button type="button" tabindex="-1" class="inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-md text-gray-400" aria-label="Emoji">
                      <FaceSmileIcon class="h-[18px] w-[18px]" />
                    </button>
                  </div>
                  <button type="button" tabindex="-1" class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400" aria-label="Send">
                    <PaperAirplaneIcon class="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- RecordRightPane icon strip -->
          <nav class="flex w-20 shrink-0 flex-col items-center gap-1 border-l border-gray-200 bg-white py-3">
            <button
              v-for="item in paneIcons"
              :key="item.id"
              type="button"
              tabindex="-1"
              class="flex w-full flex-col items-center gap-1 px-1 py-2"
              :class="item.active ? 'text-indigo-600' : 'text-gray-500'"
            >
              <span
                class="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                :class="item.active ? 'bg-gray-100' : ''"
              >
                <component :is="item.icon" class="h-5 w-5" />
              </span>
              <span class="max-w-full truncate px-0.5 text-center text-[10.5px] font-medium leading-tight">{{ item.label }}</span>
            </button>
          </nav>
        </div>
      </div>
    </div>

    <!-- ========== Astra side panel ========== -->
    <aside
      class="tour-astra-rail absolute inset-y-0 right-0 z-30 flex w-[min(22rem,38%)] flex-col overflow-hidden border-l border-neutral-200 bg-white shadow-[-8px_0_24px_-12px_rgba(15,23,42,0.18)]"
      :class="showAstra ? 'tour-astra-rail--in' : 'tour-astra-rail--out'"
    >
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.07),_transparent_55%)]" aria-hidden="true" />

      <header class="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-neutral-200/70 px-3.5 py-2.5">
        <div class="flex min-w-0 items-center gap-2">
          <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-neutral-200/70">
            <img src="/app/ai-logo.svg" alt="" class="h-4 w-4 object-contain" />
          </span>
          <span class="truncate text-sm font-semibold text-neutral-900">Astra</span>
          <ChevronDownIcon class="h-3.5 w-3.5 shrink-0 text-neutral-400" />
        </div>
        <button type="button" tabindex="-1" class="rounded-md p-1 text-neutral-400" aria-label="Close">
          <XMarkIcon class="h-4 w-4" />
        </button>
      </header>

      <div class="relative z-10 shrink-0 px-3.5 pt-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs text-neutral-500">You are in:</span>
          <span class="inline-flex max-w-full truncate rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
            {{ acme.name }}
          </span>
        </div>
      </div>

      <div class="relative z-10 min-h-0 flex-1 space-y-3 overflow-hidden px-3.5 py-3">
        <!-- Empty state: hero + Suggested for you -->
        <div v-if="beat === 'astra'" class="fu flex h-full flex-col" style="--d: 0s">
          <div class="flex flex-1 flex-col items-center justify-center px-2 pb-2 pt-4 text-center">
            <img src="/app/ai-logo.svg" alt="" class="h-14 w-14 object-contain" />
            <p class="mt-3 text-base font-semibold text-neutral-900">Astra</p>
            <p class="mt-1 text-xs text-neutral-500">The intelligence behind your work.</p>
          </div>
          <div>
            <div class="mb-2 flex items-end justify-between gap-2">
              <p class="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-400">Next best actions</p>
              <p class="text-[10px] text-neutral-400">Suggested for you</p>
            </div>
            <div class="space-y-2">
              <button type="button" tabindex="-1" class="flex w-full items-start gap-2.5 rounded-2xl border border-neutral-200 bg-white px-3.5 py-3 text-left shadow-sm">
                <span class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <CheckCircleIcon class="h-4 w-4" />
                </span>
                <span class="min-w-0">
                  <span class="block text-sm font-medium text-neutral-900">Advance {{ acme.name }}</span>
                  <span class="mt-0.5 block text-xs text-neutral-500">{{ acme.stage }}</span>
                </span>
              </button>
              <button type="button" tabindex="-1" class="flex w-full items-start gap-2.5 rounded-2xl border border-neutral-200 bg-white px-3.5 py-3 text-left shadow-sm">
                <span class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <EnvelopeIcon class="h-4 w-4" />
                </span>
                <span class="min-w-0">
                  <span class="block text-sm font-medium text-neutral-900">Draft reply to Priya Raman</span>
                  <span class="mt-0.5 block text-xs text-neutral-500">Confirm ship-to and attach INV-0231.</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="beat === 'ask' || beat === 'reply'" class="fu flex justify-end" style="--d: 0s">
          <div class="max-w-[90%] rounded-2xl rounded-br-md bg-sky-50 px-3 py-2 text-xs text-sky-950">
            {{ typedAsk }}<span v-if="beat === 'ask' && typedAsk.length < ASK.length" class="tour-caret">|</span>
          </div>
        </div>

        <div v-if="beat === 'ask' && typedAsk.length >= ASK.length" class="fu flex items-center gap-2 text-xs text-neutral-500" style="--d: 0.04s">
          <img src="/app/ai-logo.svg" alt="" class="h-4 w-4 animate-pulse object-contain" />
          Thinking…
        </div>

        <div v-if="beat === 'reply'" class="fu space-y-2.5" style="--d: 0.05s">
          <div class="flex gap-2">
            <span class="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-neutral-200/70">
              <img src="/app/ai-logo.svg" alt="" class="h-3.5 w-3.5 object-contain" />
            </span>
            <div class="min-w-0 space-y-2 text-xs leading-relaxed text-neutral-800">
              <p>
                Close risk is <span class="font-semibold text-amber-700">ship-to confirmation</span>, not price.
                Priya accepted QT-0148; Arjun already reserved stock.
              </p>
              <p class="text-neutral-600">Send the Pune warehouse address + INV-0231 and you can move to Contract Sent.</p>
            </div>
          </div>

          <div class="rounded-xl border border-neutral-200 bg-white p-2.5 shadow-sm">
            <p class="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Proposed actions</p>
            <p class="mt-1.5 text-xs font-medium text-neutral-900">Draft reply to Priya Raman</p>
            <p class="mt-0.5 text-[11px] text-neutral-500">Confirm Warehouse 2 (Pune) and attach INV-0231.</p>
            <div class="mt-2 flex gap-2">
              <button type="button" tabindex="-1" class="rounded-full bg-primary-500 px-2.5 py-1 text-[11px] font-medium text-white">Confirm</button>
              <button type="button" tabindex="-1" class="rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] text-neutral-600">Dismiss</button>
            </div>
          </div>
        </div>
      </div>

      <div class="relative z-10 shrink-0 border-t border-neutral-200/70 px-3 py-2.5">
        <div class="flex items-end gap-2 rounded-[1.1rem] border border-neutral-200 bg-white p-2 shadow-sm">
          <div class="min-h-[2.25rem] flex-1 px-2 py-1.5 text-xs text-neutral-400">
            {{ beat === 'ask' && typedAsk ? '' : `What can I help you with, ${meera.firstName}?` }}
          </div>
          <button type="button" tabindex="-1" class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600" aria-label="Voice">
            <MicrophoneIcon class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            tabindex="-1"
            class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-white"
            :class="beat === 'ask' && typedAsk.length >= ASK.length ? 'opacity-100' : 'opacity-40'"
            aria-label="Send"
          >
            <PaperAirplaneIcon class="h-3.5 w-3.5 translate-x-px -rotate-45" />
          </button>
        </div>
        <p class="mt-1.5 text-center text-[10px] text-neutral-400">Astra uses your Platform data. Writes still need your confirmation.</p>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.tour-kanban-scroll,
.tour-record-left {
  scrollbar-width: none;
}
.tour-kanban-scroll::-webkit-scrollbar,
.tour-record-left::-webkit-scrollbar {
  display: none;
}

/* assets/main.css .record-field-row-grid — icon | label | value */
.record-field-row-grid {
  display: grid;
  grid-template-columns: 1rem minmax(7rem, 10.5rem) minmax(0, 1fr);
  column-gap: 0.75rem;
  min-height: 2.5rem;
  align-items: center;
}

.tour-deal-flyer {
  box-shadow:
    0 12px 28px -6px rgba(79, 70, 229, 0.35),
    0 0 0 1px rgba(99, 102, 241, 0.25);
}

.tour-card-land {
  animation: tour-card-land 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes tour-card-land {
  from {
    transform: scale(0.96);
    opacity: 0.7;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.tour-col-pulse {
  animation: tour-col-pulse 700ms ease;
}
@keyframes tour-col-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
  40% {
    box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.35);
  }
}

.tour-astra-rail {
  transition: transform 300ms ease-out;
}
.tour-astra-rail--out {
  transform: translateX(104%);
  pointer-events: none;
}
.tour-astra-rail--in {
  transform: translateX(0);
}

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
</style>
