<script setup lang="ts">
// Platform Home (route `platform-home`), mirrored from the product:
//   views/platform/PlatformHome.vue + components/platform/PlatformHome*.vue,
//   AttentionItemRow.vue, ui/HeadlessSwitch.vue, ui/HeadlessCheckbox.vue,
//   utils/platformHomeLayout.ts, utils/platformHomeApps.js, utils/platformHomeWidgetRegistry.ts.
// State drawn: desktop, light, 1440x840 viewport (route area 1358x778), standard (non-admin) user,
// no onboarding record,
// default widget layout (createDefaultPlatformHomeLayout), edit mode off.
import { onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import {
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
  BellIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClipboardDocumentCheckIcon,
  CubeIcon,
  InboxIcon,
  LifebuoyIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  PlusIcon,
  ShieldCheckIcon,
  TicketIcon,
  UserGroupIcon,
} from '@heroicons/vue/24/outline'
import { CheckIcon } from '@heroicons/vue/20/solid'

/* One gentle pass: rest → reveal below-fold widgets → hold → ease back. No loop, no scrollbar. */
const scroller = ref<HTMLElement | null>(null)
let scrollRaf = 0
const scrollTimers: number[] = []

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function animateScroll(el: HTMLElement, to: number, ms: number) {
  cancelAnimationFrame(scrollRaf)
  const from = el.scrollTop
  const delta = to - from
  if (Math.abs(delta) < 2) return
  const t0 = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / ms)
    el.scrollTop = from + delta * easeInOutCubic(p)
    if (p < 1) scrollRaf = requestAnimationFrame(step)
  }
  scrollRaf = requestAnimationFrame(step)
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  scrollTimers.push(
    window.setTimeout(() => {
      const el = scroller.value
      if (!el) return
      const max = Math.max(0, el.scrollHeight - el.clientHeight)
      if (max < 24) return
      // Reveal below-fold widgets, hold, then return before the tour advances (~8.5s screen).
      animateScroll(el, max, 2400)
      scrollTimers.push(window.setTimeout(() => animateScroll(el, 0, 1600), 4800))
    }, 1200),
  )
})

onBeforeUnmount(() => {
  scrollTimers.forEach(clearTimeout)
  cancelAnimationFrame(scrollRaf)
})

/* ---- utils/platformHomeLayout.ts (light-mode halves, values unchanged) ---- */
const SURFACE_BORDER = 'border border-neutral-900/[0.06]'
const SURFACE_SHADOW =
  'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_6px_16px_-4px_rgba(15,23,42,0.08),inset_0_1px_0_0_rgba(255,255,255,0.85)]'
const SURFACE_ELEVATION = [SURFACE_BORDER, SURFACE_SHADOW].join(' ')
const INSET_SHADOW = 'shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)]'

const PLATFORM_HOME_SECTION_CLASS = ['overflow-hidden rounded-2xl bg-white', SURFACE_ELEVATION].join(' ')
const PLATFORM_HOME_CARD_CLASS = ['rounded-2xl bg-white', SURFACE_ELEVATION].join(' ')
const PLATFORM_HOME_CARD_HEADER_DIVIDER_CLASS = 'border-b border-neutral-100/90'
const PLATFORM_HOME_INSET_CONTROL_CLASS = ['border border-neutral-200/55 bg-white shadow-none', INSET_SHADOW].join(' ')
const PLATFORM_HOME_PRIMARY_BUTTON_CLASS = 'shadow-none'
const PLATFORM_HOME_LIST_SCROLL_CLASS = 'min-h-0 max-h-[16.25rem] overflow-hidden overscroll-y-contain'

const WIDGET_HEADER_CLASS = [
  'platform-home-widget-header flex items-stretch gap-2 py-2.5 px-5',
  PLATFORM_HOME_CARD_HEADER_DIVIDER_CLASS,
].join(' ')
const WIDGET_TITLE_CLASS =
  'flex min-w-0 shrink items-center select-text truncate text-sm font-semibold text-neutral-900'
const WIDGET_ACTIONS_CLASS =
  'platform-home-widget-header-actions flex shrink-0 flex-wrap items-center justify-end gap-2'
const HEADER_LINK_CLASS = 'inline-flex items-center gap-1 text-xs font-medium text-primary-600'
const ROW_TITLE_CLASS = 'block truncate text-sm font-medium text-neutral-900'
const ROW_META_CLASS = 'mt-0.5 flex items-center gap-1.5 text-xs text-neutral-500'

/* ---- Today: app pulse signals (server/services/appPulseService.js wording) ---- */
interface Signal {
  id: string
  text: string
  chip: string
  dot: string
}
const CHIP_INFO = 'shadow-none border-secondary-200/80 bg-secondary-50 text-secondary-900'
const CHIP_DANGER = 'shadow-none border-danger-200/80 bg-danger-50 text-danger-900'
const focusText = 'Priority: 1 SLA at risk'
const signals: Signal[] = [
  { id: 'SALES-deals', text: '1 deal closing soon', chip: CHIP_INFO, dot: 'bg-secondary-500' },
  { id: 'HELPDESK-open', text: '8 open cases team-wide', chip: CHIP_INFO, dot: 'bg-secondary-500' },
  { id: 'HELPDESK-sla', text: '1 SLA at risk', chip: CHIP_DANGER, dot: 'bg-danger-500' },
]

/* ---- Your apps: utils/platformHomeApps.js ---- */
interface AppPill {
  key: string
  name: string
  icon: Component
  pill: string
  wrap: string
  dot?: string
}
const apps: AppPill[] = [
  {
    key: 'SALES',
    name: 'Sales',
    icon: BriefcaseIcon,
    pill: 'shadow-none bg-secondary-50 text-secondary-900 border-secondary-200/80',
    wrap: 'bg-secondary-200/80 text-secondary-800',
  },
  {
    key: 'AUDIT',
    name: 'Audit',
    icon: ShieldCheckIcon,
    pill: 'shadow-none bg-primary-50 text-primary-900 border-primary-200/80',
    wrap: 'bg-primary-200/80 text-primary-800',
  },
  {
    key: 'HELPDESK',
    name: 'Helpdesk',
    icon: LifebuoyIcon,
    pill: 'shadow-none bg-success-50 text-success-900 border-success-200/80',
    wrap: 'bg-success-200/80 text-success-800',
    dot: 'bg-danger-500',
  },
  {
    key: 'MARKETING',
    name: 'Marketing',
    icon: MegaphoneIcon,
    pill: 'shadow-none bg-primary-50 text-primary-900 border-primary-200/80',
    wrap: 'bg-primary-200/80 text-primary-800',
  },
  {
    key: 'INVENTORY',
    name: 'Inventory',
    icon: CubeIcon,
    pill: 'shadow-none bg-neutral-50 text-neutral-800 border-neutral-200/80',
    wrap: 'bg-neutral-200/80 text-neutral-700',
  },
]

/* ---- Up next ---- */
const nextEvent = { title: 'Audit AU-204 · Warehouse 2', sourceApp: 'Audit', startLabel: 'in 3 days' }

interface Approval {
  id: string
  title: string
  subtitle: string
  time: string
}
const approvals: Approval[] = [{ id: 'ap1', title: 'Quote approval', subtitle: 'QT-0148', time: '3 hours ago' }]

interface AttentionTask {
  id: string
  title: string
  label: string
  source: string
  org: string
  related: string
  due: string
}
const attention: AttentionTask[] = [
  {
    id: 't1',
    title: 'Send revised quote to Acme Textiles',
    label: 'Due today',
    source: 'Sales',
    org: 'Kaveri Trading Co.',
    related: 'Deal · Acme Textiles · Spring catalogue',
    due: 'in 2 hours',
  },
]

/* ---- Recent (server resume: tasks, deals, cases, people, organizations) ---- */
interface RecentItem {
  id: string
  title: string
  source: string
  time: string
  icon: Component
}
const recent: RecentItem[] = [
  { id: 'cases-1', title: 'Fabric batch delayed', source: 'Helpdesk', time: '2 hours ago', icon: TicketIcon },
  { id: 'deals-1', title: 'Acme Textiles · Spring catalogue', source: 'Sales', time: '3 hours ago', icon: BriefcaseIcon },
  { id: 'tasks-1', title: 'Send revised quote to Acme Textiles', source: 'Tasks', time: '5 hours ago', icon: CheckCircleIcon },
  { id: 'people-1', title: 'Priya Raman', source: 'Sales', time: '1 day ago', icon: UserGroupIcon },
  { id: 'organizations-1', title: 'Acme Textiles', source: 'Sales', time: '1 day ago', icon: BuildingOfficeIcon },
]

/* ---- Below-fold analytics (platform-home analytics widgets; marketing sample) ---- */
function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

interface PipelineStage {
  label: string
  count: number
  value: number
  bar: string
}
const pipelineStages: PipelineStage[] = [
  { label: 'New', count: 9, value: 1040000, bar: 'bg-secondary-400' },
  { label: 'Qualification', count: 6, value: 980000, bar: 'bg-secondary-500' },
  { label: 'Proposal', count: 4, value: 650000, bar: 'bg-primary-400' },
  { label: 'Negotiation', count: 3, value: 1590000, bar: 'bg-primary-600' },
]
const pipelineMax = Math.max(...pipelineStages.map((s) => s.value), 1)
const pipelineTotal = pipelineStages.reduce((sum, s) => sum + s.value, 0)

interface ClosingDeal {
  id: string
  title: string
  stage: string
  amount: number
  due: string
}
const closingDeals: ClosingDeal[] = [
  { id: 'd1', title: 'Acme Textiles · Spring catalogue', stage: 'Negotiation', amount: 420000, due: 'in 3 days' },
  { id: 'd2', title: 'Orbit Logistics · 40 seats', stage: 'Proposal', amount: 280000, due: 'in 5 days' },
  { id: 'd3', title: 'Sunrise Clinics · Renewal', stage: 'Qualification', amount: 190000, due: 'in 9 days' },
]

interface CaseBucket {
  label: string
  count: number
  tone: string
  fill: string
}
const caseBuckets: CaseBucket[] = [
  { label: 'Critical', count: 1, tone: 'text-danger-700', fill: 'bg-danger-500' },
  { label: 'High', count: 3, tone: 'text-warning-700', fill: 'bg-warning-500' },
  { label: 'Medium', count: 4, tone: 'text-secondary-700', fill: 'bg-secondary-500' },
]
const openCases = caseBuckets.reduce((sum, b) => sum + b.count, 0)

/* ---- Inbox (alerts + unread mail) — PlatformHomeInboxRow ---- */
interface InboxItem {
  id: string
  kind: 'notification' | 'mail'
  title: string
  meta: string
  time: string
}
const inboxItems: InboxItem[] = [
  {
    id: 'n1',
    kind: 'notification',
    title: 'SLA warning',
    meta: 'Helpdesk · Case #1042 is nearing SLA breach.',
    time: '18 mins ago',
  },
  {
    id: 'm1',
    kind: 'mail',
    title: 'Re: Quote QT-0148 · delivery address',
    meta: 'Priya Raman',
    time: '12 mins ago',
  },
  {
    id: 'm2',
    kind: 'mail',
    title: 'PO 8841 received',
    meta: 'Kalla Foods',
    time: '8 hours ago',
  },
]
const inboxUnread = inboxItems.length
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col overflow-hidden p-6">
    <div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-neutral-100/80">
      <header class="flex shrink-0 items-center border-b border-neutral-900/[0.04] px-5 py-4">
        <div class="mx-auto flex w-full max-w-[90rem] items-center justify-between gap-3">
          <h1 class="fu min-w-0 truncate text-2xl font-semibold tracking-tight text-neutral-900" style="--d: 0s">
            Good evening, Meera
          </h1>

          <div class="fu flex shrink-0 items-center gap-2" style="--d: 0.06s">
            <label class="inline-flex items-center gap-2 text-xs font-medium text-neutral-600">
              <span>Edit mode</span>
              <button
                type="button"
                tabindex="-1"
                role="switch"
                aria-checked="false"
                class="inline-flex items-center justify-start rounded-full p-0.5 overflow-hidden flex-shrink-0 transition-colors bg-gray-200 cursor-pointer h-4 w-8"
              >
                <span
                  class="block flex-shrink-0 self-center rounded-full bg-white shadow-sm ring-1 ring-gray-900/5 transition-transform duration-200 h-3 w-3 translate-x-0"
                />
              </button>
            </label>
            <button
              type="button"
              tabindex="-1"
              class="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200/80 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700"
            >
              <AdjustmentsHorizontalIcon class="h-4 w-4 shrink-0" />
              Customize home
            </button>
          </div>
        </div>
      </header>

      <div
        ref="scroller"
        class="tour-home-scroller min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div class="px-5 pb-4 pt-4">
          <div class="mx-auto w-full max-w-[90rem] space-y-4">
            <!-- Marketing fold: intent | today+apps | up-next+inbox.
                 Below fold: Recent + pipeline + closing deals + helpdesk (auto-scroll reveal). -->
            <div
              class="platform-home-grid platform-home-grid--locked grid-stack min-h-[12rem]"
              style="--gs-column-width: 8.333333333333334%; --gs-cell-height: 80px; height: 1360px"
            >
              <!-- intent-bar  x0 y0 w12 h2 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.12s; width: calc(12 * var(--gs-column-width)); height: calc(2 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <div :class="[PLATFORM_HOME_CARD_CLASS, 'flex min-h-0 min-w-0 flex-col p-5 h-full']">
                      <div class="platform-home-widget-header mb-3 flex min-w-0 items-stretch gap-2">
                        <p class="flex min-w-0 shrink items-center select-text text-sm font-medium text-neutral-700">
                          What do you need to do right now?
                        </p>
                      </div>

                      <div class="flex min-w-0 gap-2 flex-row items-center">
                        <button
                          type="button"
                          tabindex="-1"
                          class="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl px-4 py-2.5 text-left transition-colors"
                          :class="PLATFORM_HOME_INSET_CONTROL_CLASS"
                        >
                          <MagnifyingGlassIcon class="h-5 w-5 shrink-0 text-neutral-400" />
                          <span class="min-w-0 flex-1 truncate text-sm text-neutral-400">
                            Search records, run commands…
                          </span>
                          <kbd
                            class="inline shrink-0 rounded-md border border-neutral-200/55 bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 shadow-none"
                          >
                            ⌘K
                          </kbd>
                        </button>

                        <div class="relative shrink-0 w-auto">
                          <button
                            type="button"
                            tabindex="-1"
                            class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-primary-200 bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors w-auto"
                            :class="PLATFORM_HOME_PRIMARY_BUTTON_CLASS"
                          >
                            <PlusIcon class="h-4 w-4 shrink-0" />
                            <span class="truncate">Create</span>
                            <ChevronDownIcon class="h-4 w-4 shrink-0 opacity-80" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- today-brief  x0 y2 w6 h2 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.2s; top: calc(2 * var(--gs-cell-height)); width: calc(6 * var(--gs-column-width)); height: calc(2 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="[PLATFORM_HOME_SECTION_CLASS, 'flex min-h-0 flex-col h-full']">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Today</h3>
                      </div>

                      <div class="min-h-0 pb-4 pt-3 flex-1 overflow-hidden px-5">
                        <p class="text-sm leading-relaxed text-neutral-700">{{ focusText }}</p>

                        <div class="mt-3 flex flex-wrap gap-2">
                          <button
                            v-for="(signal, i) in signals"
                            :key="signal.id"
                            type="button"
                            tabindex="-1"
                            class="fu inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-left text-xs font-medium transition-colors"
                            :class="signal.chip"
                            :style="`--d: ${0.42 + i * 0.08}s`"
                          >
                            <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="signal.dot" />
                            <span class="truncate">{{ signal.text }}</span>
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- apps  x6 y2 w6 h2 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.28s; top: calc(2 * var(--gs-cell-height)); left: calc(6 * var(--gs-column-width)); width: calc(6 * var(--gs-column-width)); height: calc(2 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="[PLATFORM_HOME_SECTION_CLASS, 'flex min-h-0 flex-col h-full']">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Your apps</h3>
                        <div :class="WIDGET_ACTIONS_CLASS">
                          <button type="button" tabindex="-1" :class="HEADER_LINK_CLASS">
                            Explore apps
                            <ArrowRightIcon class="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div class="min-h-0 flex-1 overflow-hidden px-3.5 pb-2.5 pt-1.5">
                        <div class="flex flex-wrap content-start gap-1.5">
                          <button
                            v-for="(app, i) in apps"
                            :key="app.key"
                            type="button"
                            tabindex="-1"
                            class="fu inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium transition-colors"
                            :class="app.pill"
                            :style="`--d: ${0.48 + i * 0.06}s`"
                          >
                            <span class="flex h-5 w-5 items-center justify-center rounded-full" :class="app.wrap">
                              <component :is="app.icon" class="h-2.5 w-2.5" />
                            </span>
                            <span class="whitespace-nowrap text-inherit">{{ app.name }}</span>
                            <span v-if="app.dot" class="h-1.5 w-1.5 rounded-full" :class="app.dot" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- up-next  x0 y4 w6 h4 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.36s; top: calc(4 * var(--gs-cell-height)); width: calc(6 * var(--gs-column-width)); height: calc(4 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="['flex flex-col overflow-hidden h-full', PLATFORM_HOME_CARD_CLASS]">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Up next</h3>
                        <div :class="WIDGET_ACTIONS_CLASS">
                          <button type="button" tabindex="-1" :class="HEADER_LINK_CLASS">
                            View all
                            <ArrowRightIcon class="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div
                        :class="[
                          'flex min-h-0 flex-1 flex-col divide-y divide-neutral-100',
                          PLATFORM_HOME_LIST_SCROLL_CLASS,
                        ]"
                      >
                        <!-- PlatformHomeNextEventRow -->
                        <button
                          type="button"
                          tabindex="-1"
                          class="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors px-1.5"
                        >
                          <span
                            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary-50 text-secondary-700"
                          >
                            <CalendarIcon class="h-4 w-4" />
                          </span>
                          <span class="min-w-0 flex-1">
                            <span :class="ROW_TITLE_CLASS">{{ nextEvent.title }}</span>
                            <span :class="ROW_META_CLASS">
                              <span>{{ nextEvent.sourceApp }}</span>
                              <span aria-hidden="true">·</span>
                              <span>{{ nextEvent.startLabel }}</span>
                            </span>
                          </span>
                          <span
                            class="shrink-0 rounded-full bg-secondary-50 px-1.5 py-0.5 text-[10px] font-medium text-secondary-700"
                          >
                            Next
                          </span>
                        </button>

                        <!-- PlatformHomeApprovalRow -->
                        <div
                          v-for="item in approvals"
                          :key="`approval-${item.id}`"
                          class="group flex w-full items-center gap-2 rounded-xl px-3 py-2 transition-colors px-1.5"
                        >
                          <button type="button" tabindex="-1" class="flex min-w-0 flex-1 items-center gap-3 text-left">
                            <span
                              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600"
                            >
                              <ClipboardDocumentCheckIcon class="h-4 w-4" />
                            </span>
                            <span class="min-w-0 flex-1">
                              <span :class="ROW_TITLE_CLASS">{{ item.title }}</span>
                              <span :class="ROW_META_CLASS">
                                <span class="truncate">{{ item.subtitle }}</span>
                                <span aria-hidden="true">·</span>
                                <span class="shrink-0">{{ item.time }}</span>
                              </span>
                            </span>
                          </button>

                          <div class="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              tabindex="-1"
                              class="inline-flex items-center rounded-lg bg-success-600 px-2 py-1 text-[11px] font-medium text-white transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              tabindex="-1"
                              class="inline-flex items-center rounded-lg border border-neutral-200/80 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        </div>

                        <!-- AttentionItemRow (compact) -->
                        <div
                          v-for="item in attention"
                          :key="item.id"
                          class="group relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors px-1.5"
                          role="button"
                          tabindex="-1"
                        >
                          <div class="flex h-8 w-8 shrink-0 items-center justify-center">
                            <button
                              type="button"
                              tabindex="-1"
                              role="checkbox"
                              aria-checked="false"
                              class="inline-flex items-center justify-center transition-colors rounded border border-gray-300 bg-white text-transparent cursor-pointer h-4 w-4 border-neutral-300 text-primary-600"
                            >
                              <CheckIcon class="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>

                          <div class="min-w-0 flex-1">
                            <div class="flex min-w-0 items-center gap-2">
                              <span class="truncate text-sm font-medium text-neutral-900">{{ item.title }}</span>
                              <span
                                class="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none bg-neutral-100 text-neutral-600"
                              >
                                {{ item.label }}
                              </span>
                            </div>
                            <p class="mt-0.5 truncate text-xs text-neutral-500">
                              <span>{{ item.source }}</span>
                              <span> · {{ item.org }}</span>
                              <span> · {{ item.related }}</span>
                            </p>
                          </div>

                          <span class="shrink-0 text-[11px] text-neutral-400">{{ item.due }}</span>

                          <!-- hover-only chevron: kept invisible because it reserves layout width -->
                          <ChevronRightIcon class="h-4 w-4 shrink-0 text-neutral-300 opacity-0 transition-opacity" />
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- inbox  x6 y4 w6 h4 — Alerts + Email in the fold -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.44s; top: calc(4 * var(--gs-cell-height)); left: calc(6 * var(--gs-column-width)); width: calc(6 * var(--gs-column-width)); height: calc(4 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="['flex min-h-0 flex-col overflow-hidden h-full', PLATFORM_HOME_CARD_CLASS]">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Inbox</h3>
                        <div :class="WIDGET_ACTIONS_CLASS">
                          <button type="button" tabindex="-1" :class="HEADER_LINK_CLASS">
                            {{ inboxUnread }} unread
                            <ArrowRightIcon class="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div :class="['flex min-h-0 flex-1 flex-col divide-y divide-neutral-100', PLATFORM_HOME_LIST_SCROLL_CLASS]">
                        <div class="px-1.5 py-0.5">
                          <p class="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                            Alerts
                          </p>
                          <button
                            v-for="item in inboxItems.filter((i) => i.kind === 'notification')"
                            :key="item.id"
                            type="button"
                            tabindex="-1"
                            class="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors"
                          >
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                              <BellIcon class="h-4 w-4" />
                            </span>
                            <span class="min-w-0 flex-1">
                              <span :class="ROW_TITLE_CLASS">{{ item.title }}</span>
                              <span :class="ROW_META_CLASS">
                                <span class="truncate">{{ item.meta }}</span>
                                <span aria-hidden="true">·</span>
                                <span class="shrink-0">{{ item.time }}</span>
                              </span>
                            </span>
                            <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden="true" />
                          </button>
                        </div>
                        <div class="px-1.5 py-0.5">
                          <p class="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                            Email
                          </p>
                          <button
                            v-for="item in inboxItems.filter((i) => i.kind === 'mail')"
                            :key="item.id"
                            type="button"
                            tabindex="-1"
                            class="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors"
                          >
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary-50 text-secondary-700">
                              <InboxIcon class="h-4 w-4" />
                            </span>
                            <span class="min-w-0 flex-1">
                              <span :class="ROW_TITLE_CLASS">{{ item.title }}</span>
                              <span :class="ROW_META_CLASS">
                                <span class="truncate">{{ item.meta }}</span>
                                <span aria-hidden="true">·</span>
                                <span class="shrink-0">{{ item.time }}</span>
                              </span>
                            </span>
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- recent-work  x0 y8 w6 h5 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.52s; top: calc(8 * var(--gs-cell-height)); width: calc(6 * var(--gs-column-width)); height: calc(5 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="['flex flex-col overflow-hidden h-full', PLATFORM_HOME_CARD_CLASS]">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Recent</h3>
                      </div>

                      <div :class="['flex min-h-0 flex-1 flex-col px-1.5 py-0.5', PLATFORM_HOME_LIST_SCROLL_CLASS]">
                        <button
                          v-for="item in recent"
                          :key="item.id"
                          type="button"
                          tabindex="-1"
                          class="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors"
                        >
                          <span
                            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500"
                          >
                            <component :is="item.icon" class="h-4 w-4" />
                          </span>
                          <span class="min-w-0 flex-1">
                            <span :class="ROW_TITLE_CLASS">{{ item.title }}</span>
                            <span :class="ROW_META_CLASS">
                              <span>{{ item.source }}</span>
                              <span aria-hidden="true">·</span>
                              <span>{{ item.time }}</span>
                            </span>
                          </span>
                          <ArrowRightIcon class="h-4 w-4 shrink-0 text-neutral-300 opacity-0 transition-opacity" />
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- analytics: open pipeline  x6 y8 w6 h5 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.58s; top: calc(8 * var(--gs-cell-height)); left: calc(6 * var(--gs-column-width)); width: calc(6 * var(--gs-column-width)); height: calc(5 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="['flex flex-col overflow-hidden h-full', PLATFORM_HOME_CARD_CLASS]">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Open pipeline</h3>
                        <div :class="WIDGET_ACTIONS_CLASS">
                          <span class="text-xs font-medium tabular-nums text-neutral-500">{{ formatInr(pipelineTotal) }}</span>
                        </div>
                      </div>

                      <div class="flex min-h-0 flex-1 flex-col justify-center gap-3 px-5 py-3">
                        <div
                          v-for="stage in pipelineStages"
                          :key="stage.label"
                          class="min-w-0"
                        >
                          <div class="mb-1 flex items-baseline justify-between gap-2">
                            <span class="truncate text-xs font-medium text-neutral-700">{{ stage.label }}</span>
                            <span class="shrink-0 text-[11px] tabular-nums text-neutral-500">
                              {{ stage.count }} · {{ formatInr(stage.value) }}
                            </span>
                          </div>
                          <div class="h-2 overflow-hidden rounded-full bg-neutral-100">
                            <div
                              class="h-full rounded-full transition-none"
                              :class="stage.bar"
                              :style="{ width: `${Math.max(8, Math.round((stage.value / pipelineMax) * 100))}%` }"
                            />
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- analytics: deals closing  x0 y13 w6 h4 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.64s; top: calc(13 * var(--gs-cell-height)); width: calc(6 * var(--gs-column-width)); height: calc(4 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="['flex flex-col overflow-hidden h-full', PLATFORM_HOME_CARD_CLASS]">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Closing this month</h3>
                        <div :class="WIDGET_ACTIONS_CLASS">
                          <button type="button" tabindex="-1" :class="HEADER_LINK_CLASS">
                            View pipeline
                            <ArrowRightIcon class="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div :class="['flex min-h-0 flex-1 flex-col divide-y divide-neutral-100', PLATFORM_HOME_LIST_SCROLL_CLASS]">
                        <button
                          v-for="deal in closingDeals"
                          :key="deal.id"
                          type="button"
                          tabindex="-1"
                          class="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors px-1.5"
                        >
                          <span
                            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary-50 text-secondary-700"
                          >
                            <BriefcaseIcon class="h-4 w-4" />
                          </span>
                          <span class="min-w-0 flex-1">
                            <span :class="ROW_TITLE_CLASS">{{ deal.title }}</span>
                            <span :class="ROW_META_CLASS">
                              <span>{{ deal.stage }}</span>
                              <span aria-hidden="true">·</span>
                              <span>{{ deal.due }}</span>
                            </span>
                          </span>
                          <span class="shrink-0 text-xs font-semibold tabular-nums text-success-700">
                            {{ formatInr(deal.amount) }}
                          </span>
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              <!-- analytics: helpdesk health  x6 y13 w6 h4 -->
              <div
                class="grid-stack-item group/home-widget fu"
                style="--d: 0.7s; top: calc(13 * var(--gs-cell-height)); left: calc(6 * var(--gs-column-width)); width: calc(6 * var(--gs-column-width)); height: calc(4 * var(--gs-cell-height))"
              >
                <div class="grid-stack-item-content h-full min-w-0 overflow-hidden rounded-2xl">
                  <div class="flex min-h-0 min-w-0 flex-col overflow-hidden h-full">
                    <section :class="['flex flex-col overflow-hidden h-full', PLATFORM_HOME_CARD_CLASS]">
                      <div :class="WIDGET_HEADER_CLASS">
                        <h3 :class="WIDGET_TITLE_CLASS">Case load</h3>
                        <div :class="WIDGET_ACTIONS_CLASS">
                          <span
                            class="inline-flex items-center gap-1.5 rounded-full border border-danger-200/80 bg-danger-50 px-2 py-0.5 text-[10px] font-medium text-danger-900"
                          >
                            <span class="h-1.5 w-1.5 rounded-full bg-danger-500" />
                            1 SLA at risk
                          </span>
                        </div>
                      </div>

                      <div class="flex min-h-0 flex-1 flex-col justify-between gap-3 px-5 py-3">
                        <div class="flex items-end justify-between gap-3">
                          <div>
                            <p class="text-3xl font-semibold tracking-tight tabular-nums text-neutral-900">{{ openCases }}</p>
                            <p class="mt-0.5 text-xs text-neutral-500">Open cases team-wide</p>
                          </div>
                          <LifebuoyIcon class="h-8 w-8 text-success-600/70" />
                        </div>

                        <div class="space-y-2">
                          <div
                            v-for="bucket in caseBuckets"
                            :key="bucket.label"
                            class="flex items-center gap-2"
                          >
                            <span class="w-14 shrink-0 text-[11px] font-medium" :class="bucket.tone">{{ bucket.label }}</span>
                            <div class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-100">
                              <div
                                class="h-full rounded-full"
                                :class="bucket.fill"
                                :style="{ width: `${Math.round((bucket.count / openCases) * 100)}%` }"
                              />
                            </div>
                            <span class="w-4 shrink-0 text-right text-[11px] tabular-nums text-neutral-500">{{ bucket.count }}</span>
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Hide the scroller chrome — motion is intentional; a bar would break the product-window illusion. */
.tour-home-scroller {
  scrollbar-width: none;
}
.tour-home-scroller::-webkit-scrollbar {
  display: none;
}

/* components/platform/PlatformHomeGrid.vue (scoped) + gridstack.min.css + assets/main.css,
   reduced to the rules that apply to a locked, static grid. Values unchanged. */
.platform-home-grid.grid-stack {
  position: relative;
  box-sizing: border-box;
  --gs-item-margin-top: 8px;
  --gs-item-margin-right: 8px;
  --gs-item-margin-bottom: 8px;
  --gs-item-margin-left: 8px;
  margin-left: calc(-1 * var(--gs-item-margin-left));
  margin-right: calc(-1 * var(--gs-item-margin-right));
  width: calc(100% + var(--gs-item-margin-left) + var(--gs-item-margin-right));
}

.platform-home-grid > .grid-stack-item {
  position: absolute;
  box-sizing: border-box;
  padding: 0;
  top: 0;
  left: 0;
  width: var(--gs-column-width);
  height: var(--gs-cell-height);
  overflow: visible;
}

.platform-home-grid .grid-stack-item-content {
  position: absolute;
  top: var(--gs-item-margin-top, 8px);
  right: var(--gs-item-margin-right, 8px);
  bottom: var(--gs-item-margin-bottom, 8px);
  left: var(--gs-item-margin-left, 8px);
  width: auto;
  height: auto;
  margin: 0;
  padding: 0;
}

.platform-home-grid .grid-stack-item-content > * {
  height: 100%;
  min-height: 0;
}
</style>
