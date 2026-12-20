<script setup lang="ts">
import { computed, h, onBeforeUnmount, onMounted, provide, ref, watch, type Component, type FunctionalComponent, type Ref } from 'vue'
import {
  BriefcaseIcon,
  Cog6ToothIcon,
  CubeIcon,
  EllipsisHorizontalIcon,
  HomeIcon,
  LifebuoyIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  TicketIcon,
} from '@heroicons/vue/24/outline'
import { XMarkIcon } from '@heroicons/vue/20/solid'
import TourHome from './tour/TourHome.vue'
import TourPipeline from './tour/TourPipeline.vue'
import TourHelpdesk from './tour/TourHelpdesk.vue'
import TourAstra from './tour/TourAstra.vue'
import { useInView } from '../composables/useInView'

// The product shell, mirrored from the app's own markup (PlatformShell / AppSidebar / TabBar)
// at the app's real pixel size, then scaled to fit. Class names are the app's; data is illustrative.
const W = 1440
const H = 840
const DUR = 8500

// ---- sidebar rail icons (the app draws these five itself; the rest are Heroicons) ----
const figma = (viewBox: string, d: string): FunctionalComponent =>
  () =>
    h(
      'svg',
      { viewBox, fill: 'none', xmlns: 'http://www.w3.org/2000/svg', width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', style: { display: 'block', flexShrink: 0 } },
      [h('path', { d, fill: 'currentColor' })],
    )

const FigmaSearchIcon = figma(
  '0 0 12.7987 12.7987',
  'M9.6 5.2C9.6 4.62218 9.48619 4.05003 9.26507 3.51619C9.04395 2.98236 8.71985 2.49731 8.31127 2.08873C7.90269 1.68015 7.41764 1.35605 6.88381 1.13493C6.34997 0.913809 5.77782 0.8 5.2 0.8C4.62218 0.8 4.05003 0.913809 3.51619 1.13493C2.98236 1.35605 2.49731 1.68015 2.08873 2.08873C1.68015 2.49731 1.35605 2.98236 1.13493 3.51619C0.913809 4.05003 0.8 4.62218 0.8 5.2C0.8 5.77782 0.913809 6.34997 1.13493 6.88381C1.35605 7.41764 1.68015 7.90269 2.08873 8.31127C2.49731 8.71985 2.98236 9.04395 3.51619 9.26507C4.05003 9.48619 4.62218 9.6 5.2 9.6C5.77782 9.6 6.34997 9.48619 6.88381 9.26507C7.41764 9.04395 7.90269 8.71985 8.31127 8.31127C8.71985 7.90269 9.04395 9.26507 9.26507 6.88381C9.48619 6.34997 9.6 5.77782 9.6 5.2ZM8.5825 9.15C7.675 9.93 6.4925 10.4 5.2 10.4C2.3275 10.4 0 8.0725 0 5.2C0 2.3275 2.3275 0 5.2 0C8.0725 0 10.4 2.3275 10.4 5.2C10.4 6.4925 9.93 7.675 9.15 8.5825L12.6825 12.1175C12.8375 12.2725 12.8375 12.5275 12.6825 12.6825C12.5275 12.8375 12.2725 12.8375 12.1175 12.6825L8.5825 9.15Z',
)
const FigmaHomeIcon = figma(
  '0 0 14.401 12.7994',
  'M7.46551 0.099375C7.31551 -0.033125 7.08801 -0.033125 6.93551 0.099375L0.135513 6.09937C-0.0294869 6.24437 -0.0469869 6.49937 0.100513 6.66437C0.248013 6.82937 0.500513 6.84687 0.665513 6.69937L1.60051 5.87437V10.7994C1.60051 11.9044 2.49551 12.7994 3.60051 12.7994H10.8005C11.9055 12.7994 12.8005 11.9044 12.8005 10.7994V5.87437L13.7355 6.69937C13.9005 6.84437 14.153 6.82937 14.3005 6.66437C14.448 6.49937 14.4305 6.24687 14.2655 6.09937L7.46551 0.099375ZM2.40051 10.7994V5.16687L7.20051 0.931875L12.0005 5.16687V10.7994C12.0005 11.4619 11.463 11.9994 10.8005 11.9994H9.20051V7.99937C9.20051 7.55687 8.84301 7.19937 8.40051 7.19937H6.00051C5.55801 7.19937 5.20051 7.55687 5.20051 7.99937V11.9994H3.60051C2.93801 11.9994 2.40051 11.4619 2.40051 10.7994ZM6.00051 11.9994V7.99937H8.40051V11.9994H6.00051Z',
)
const FigmaInboxIcon = figma(
  '0 0 12.8 11.2',
  'M0.8 9.6V7.3975C0.8 7.3325 0.8075 7.2675 0.825 7.2025V7.2H3.3525L3.9325 8.3575C4.0675 8.6275 4.345 8.8 4.6475 8.8H8.1525C8.455 8.8 8.7325 8.63 8.8675 8.3575L9.4475 7.2H11.975V7.2025C11.99 7.265 12 7.33 12 7.3975V9.6C12 10.0425 11.6425 10.4 11.2 10.4H1.6C1.1575 10.4 0.8 10.0425 0.8 9.6ZM11.775 6.4H9.4475C9.145 6.4 8.8675 6.57 8.7325 6.8425L8.1525 8H4.6475L4.0675 6.8425C3.9325 6.5725 3.655 6.4 3.3525 6.4H1.025L2.2725 1.405C2.3625 1.05 2.6825 0.8 3.05 0.8H9.75C10.1175 0.8 10.4375 1.05 10.525 1.405L11.775 6.4ZM0 7.3975V9.6C0 10.4825 0.7175 11.2 1.6 11.2H11.2C12.0825 11.2 12.8 10.4825 12.8 9.6V7.3975C12.8 7.2675 12.785 7.1375 12.7525 7.01L11.3025 1.2125C11.125 0.5 10.485 0 9.75 0H3.05C2.315 0 1.675 0.5 1.4975 1.2125L0.0475 7.01C0.015 7.135 0 7.265 0 7.3975Z',
)
const FigmaInfoIcon = figma(
  '0 0 12.8 12.8',
  'M6.4 0.8C7.88521 0.8 9.30959 1.39 10.3598 2.4402C11.41 3.49041 12 4.91479 12 6.4C12 7.88521 11.41 9.30959 10.3598 10.3598C9.30959 11.41 7.88521 12 6.4 12C4.91479 12 3.49041 11.41 2.4402 10.3598C1.39 9.30959 0.8 7.88521 0.8 6.4C0.8 4.91479 1.39 3.49041 2.4402 2.4402C3.49041 1.39 4.91479 0.8 6.4 0.8ZM6.4 12.8C8.09738 12.8 9.72525 12.1257 10.9255 10.9255C12.1257 9.72525 12.8 8.09738 12.8 6.4C12.8 4.70261 12.1257 3.07475 10.9255 1.87452C9.72525 0.674284 8.09738 0 6.4 0C4.70261 0 3.07475 0.674284 1.87452 1.87452C0.674284 3.07475 0 4.70261 0 6.4C0 8.09738 0.674284 9.72525 1.87452 10.9255C3.07475 12.1257 4.70261 12.8 6.4 12.8ZM5.2 8.8C4.98 8.8 4.8 8.98 4.8 9.2C4.8 9.42 4.98 9.6 5.2 9.6H7.6C7.82 9.6 8 9.42 8 9.2C8 8.98 7.82 8.8 7.6 8.8H6.8V6C6.8 5.78 6.62 5.6 6.4 5.6H5.4C5.18 5.6 5 5.78 5 6C5 6.22 5.18 6.4 5.4 6.4H6V8.8H5.2ZM6.4 4.6C6.55913 4.6 6.71174 4.53679 6.82426 4.42426C6.93678 4.31174 7 4.15913 7 4C7 3.84087 6.93678 3.68826 6.82426 3.57574C6.71174 3.46321 6.55913 3.4 6.4 3.4C6.24087 3.4 6.08826 3.46321 5.97574 3.57574C5.86321 3.68826 5.8 3.84087 5.8 4C5.8 4.15913 5.86321 4.31174 5.97574 4.42426C6.08826 4.53679 6.24087 4.6 6.4 4.6Z',
)

// the app's own glyph colours on the purple rail
const INK = { primary: 'rgba(255, 255, 255, 0.88)', secondary: 'rgba(255, 255, 255, 0.68)', onActiveTile: '#312e81' }

/** Rail labels truncate to five characters plus two dots, as in the app. */
const railTruncate = (text: string) => (text.length <= 5 ? text : `${text.slice(0, 5)}..`)

type RailItem = { k: string; icon?: Component; astra?: boolean; bold?: boolean }

// workspace shell: first three surfaces, then "More"
const railShell: RailItem[] = [
  { k: 'Home', icon: FigmaHomeIcon },
  { k: 'Inbox', icon: FigmaInboxIcon },
  { k: 'Astra', astra: true },
  { k: 'More', icon: EllipsisHorizontalIcon, bold: true },
]
const railApps: RailItem[] = [
  { k: 'Core', icon: Squares2X2Icon, bold: true },
  { k: 'Sales', icon: BriefcaseIcon, bold: true },
  { k: 'Audit', icon: ShieldCheckIcon, bold: true },
  { k: 'Helpdesk', icon: LifebuoyIcon, bold: true },
  { k: 'Marketing', icon: MegaphoneIcon, bold: true },
  { k: 'Inventory', icon: CubeIcon, bold: true },
]

// Story: Home pulse → close the deal → save the SLA → Astra AI acts across both.
// fill: the route owns the whole work area; otherwise the shell pads it by 24px
const AstraTabIcon: FunctionalComponent = (_props, { attrs }) =>
  h('img', { src: '/app/ai-logo.svg', alt: '', class: 'h-5 w-5 object-contain', ...attrs })

const screens = [
  { label: 'Home', tab: 'Home', tabIcon: HomeIcon, rail: 'Home', fill: true, dur: DUR, comp: TourHome },
  { label: 'Pipeline', tab: 'Deals', tabIcon: BriefcaseIcon, rail: 'Sales', fill: true, dur: 12000, comp: TourPipeline },
  { label: 'Helpdesk', tab: 'Cases', tabIcon: TicketIcon, rail: 'Helpdesk', fill: true, dur: 10500, comp: TourHelpdesk },
  { label: 'Astra AI', tab: 'Astra AI', tabIcon: AstraTabIcon, rail: 'Astra', fill: true, dur: 11000, comp: TourAstra },
]

const idx = ref(0)
const paused = ref(false)
const epoch = ref(0)
const current = computed(() => screens[idx.value]!)
const homeActive = computed(() => current.value.tab === 'Home')
/** Set by Pipeline / Helpdesk when a record is open — shows module list tab + record tab. */
const recordTabTitle = ref<string | null>(null)
provide('tourRecordTabTitle', recordTabTitle as Ref<string | null>)
watch(idx, () => {
  recordTabTitle.value = null
})
const moduleListLabel = computed(() => {
  if (!recordTabTitle.value) return null
  if (current.value.label === 'Pipeline') return 'Deals'
  if (current.value.label === 'Helpdesk') return 'Cases'
  return null
})
const recordTabActive = computed(() => !!recordTabTitle.value && !!moduleListLabel.value)

const root = ref<HTMLElement | null>(null)
const visible = useInView(root, 0.3)
const reduce = ref(false)
let timer = 0
const screenDur = computed(() => current.value.dur ?? DUR)

watch(
  [idx, visible, paused, epoch],
  () => {
    clearTimeout(timer)
    if (visible.value && !paused.value && !reduce.value) {
      timer = window.setTimeout(() => (idx.value = (idx.value + 1) % screens.length), screenDur.value)
    }
  },
  { immediate: true },
)

// scale the fixed canvas to its container
const wrap = ref<HTMLElement | null>(null)
const scale = ref(0.8)
let ro: ResizeObserver | undefined
onMounted(() => {
  reduce.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ro = new ResizeObserver(([e]) => (scale.value = e!.contentRect.width / W))
  if (wrap.value) ro.observe(wrap.value)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  clearTimeout(timer)
})

const pick = (i: number) => {
  idx.value = i
  epoch.value++
}
const hold = (v: boolean) => {
  paused.value = v
  if (!v) epoch.value++
}
</script>

<template>
  <div ref="root" class="relative" @mouseenter="hold(true)" @mouseleave="hold(false)">
    <!-- on phones the app window keeps a legible size and scrolls sideways instead of shrinking to a thumbnail -->
    <div
      class="max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-8 max-sm:pt-2 max-sm:[scrollbar-width:none]"
      tabindex="-1"
    >
      <div
        ref="wrap"
        class="w-full rounded-[14px] shadow-[0_40px_90px_-30px_rgba(55,30,140,0.45)] ring-1 ring-ink/10 max-sm:w-[800px] max-sm:shrink-0"
        :style="{ height: H * scale + 'px' }"
      >
        <!-- the app window: a picture of the product, so it is inert and hidden from assistive tech -->
        <div
          class="arivu-app relative flex min-w-0 origin-top-left overflow-hidden rounded-[14px] bg-neutral-100 font-sans"
          :style="{ width: W + 'px', height: H + 'px', transform: `scale(${scale})`, borderRadius: 14 / scale + 'px' }"
          role="img"
          :aria-label="`Arivu app: ${current.label}`"
          inert
        >
          <!-- Desktop sidebar: floating icon rail (Nav + AppSidebar) -->
          <div class="absolute left-0 top-0 z-50 box-border flex h-full w-[calc(3.5rem+1rem)] flex-col border-0 bg-transparent p-2">
            <div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.1)]">
              <div class="sidebar-chrome flex h-full min-h-0 w-full bg-white">
                <nav class="sidebar-nav relative flex h-full w-[3.5rem] shrink-0 flex-col overflow-hidden bg-primary-800">
                  <!-- Logo mark only -->
                  <div class="relative flex h-[2.75rem] flex-shrink-0 items-center justify-center border-b border-white/20 px-0">
                    <div class="flex h-[1.75rem] w-[1.75rem] items-center justify-center rounded-lg bg-white/10 p-1">
                      <img src="/logo/Logo_light.svg" alt="" class="h-full w-full object-contain" />
                    </div>
                  </div>

                  <div class="min-h-0 flex-1 overflow-hidden">
                    <!-- Search -->
                    <div class="px-1 pb-1 pt-2">
                      <button type="button" tabindex="-1" class="sidebar-rail-item flex min-h-[2.75rem] w-full flex-col items-center justify-center gap-1 px-0.5 py-1">
                        <span class="sidebar-rail-icon">
                          <span class="sidebar-rail-glyph" :style="{ color: INK.secondary }"><FigmaSearchIcon class="h-full w-full" /></span>
                        </span>
                        <span class="sidebar-rail-label text-white/60">{{ railTruncate('Search') }}</span>
                      </button>
                    </div>

                    <!-- Workspace shell: top 3 + More -->
                    <div class="px-1">
                      <div class="flex flex-col gap-0.5">
                        <button
                          v-for="n in railShell"
                          :key="n.k"
                          type="button"
                          tabindex="-1"
                          class="sidebar-rail-item flex min-h-[3rem] w-full flex-col items-center justify-center gap-1 px-0.5 py-1"
                          :class="current.rail === n.k ? 'sidebar-nav-item--active' : ''"
                        >
                          <span class="sidebar-rail-icon">
                            <span class="sidebar-rail-glyph" :style="{ color: current.rail === n.k ? INK.onActiveTile : INK.primary }">
                              <img
                                v-if="n.astra"
                                :src="current.rail === n.k ? '/app/ai-logo.svg' : '/app/ai-logo-white.svg'"
                                alt=""
                                class="h-full w-full object-contain"
                              />
                              <component :is="n.icon" v-else class="h-full w-full" />
                            </span>
                          </span>
                          <span
                            class="sidebar-rail-label"
                            :class="current.rail === n.k ? (n.bold ? 'font-medium text-white' : 'text-white') : 'text-white/75'"
                          >
                            {{ railTruncate(n.k) }}
                          </span>
                        </button>
                      </div>
                      <div class="mx-1 mb-1 mt-2 h-px bg-white/20" />
                    </div>

                    <!-- Applications -->
                    <div class="flex flex-col gap-0.5 px-1">
                      <button
                        v-for="n in railApps"
                        :key="n.k"
                        type="button"
                        tabindex="-1"
                        class="sidebar-rail-item flex min-h-[3rem] w-full flex-col items-center justify-center gap-1 px-0.5 py-1"
                        :class="current.rail === n.k ? 'sidebar-nav-item--active' : ''"
                      >
                        <span class="sidebar-rail-icon">
                          <span class="sidebar-rail-glyph" :style="{ color: current.rail === n.k ? INK.onActiveTile : INK.primary }">
                            <component :is="n.icon" class="h-full w-full" />
                          </span>
                        </span>
                        <span class="sidebar-rail-label" :class="current.rail === n.k ? 'font-medium text-white' : 'text-white/75'">
                          {{ railTruncate(n.k) }}
                        </span>
                      </button>
                    </div>
                  </div>

                  <!-- Footer: Settings + Help -->
                  <div class="flex-shrink-0 border-t border-white/20">
                    <div class="flex flex-col items-center gap-0.5 px-1 py-1.5">
                      <button type="button" tabindex="-1" class="sidebar-rail-item flex min-h-[3rem] w-full flex-col items-center justify-center gap-1 px-0.5 py-1">
                        <span class="sidebar-rail-icon">
                          <span class="sidebar-rail-glyph" :style="{ color: INK.primary }"><Cog6ToothIcon class="h-full w-full" /></span>
                        </span>
                        <span class="sidebar-rail-label text-white/75">{{ railTruncate('Settings') }}</span>
                      </button>
                      <button type="button" tabindex="-1" class="sidebar-rail-item flex min-h-[3rem] w-full flex-col items-center justify-center gap-1 px-0.5 py-1">
                        <span class="sidebar-rail-icon">
                          <span class="sidebar-rail-glyph" :style="{ color: INK.primary }"><FigmaInfoIcon class="h-full w-full" /></span>
                        </span>
                        <span class="sidebar-rail-label text-white/75">{{ railTruncate('Help') }}</span>
                      </button>
                    </div>
                  </div>
                </nav>
              </div>
            </div>
          </div>

          <!-- Work column: floating panel (PlatformShell) -->
          <main class="ml-[calc(3.5rem+1rem)] box-border flex h-full max-h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden py-2 pl-0 pr-2">
            <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-[0_2px_12px_-4px_rgba(15,23,42,0.1)]">
              <!-- TabBar -->
              <div class="tab-strip z-40 w-full max-w-full shrink-0 flex-shrink-0 border-neutral-200 bg-neutral-100">
                <div class="flex h-11 w-full min-w-0 items-center gap-2 pl-0 pr-2">
                  <div class="flex h-full min-w-0 flex-1 items-center gap-0 overflow-hidden">
                    <!-- Home (always open, not closable) -->
                    <div
                      data-tab-item
                      class="group relative flex h-full min-w-0 select-none items-center overflow-hidden px-3"
                      :class="homeActive ? 'tab-item--active z-10 bg-white' : 'tab-item--inactive'"
                    >
                      <span class="relative mr-2 flex h-5 w-5 flex-shrink-0 items-center justify-center">
                        <HomeIcon class="relative z-[1] h-5 w-5" :class="homeActive ? 'text-gray-900' : 'text-gray-600'" />
                      </span>
                      <span
                        class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap leading-none"
                        :class="homeActive ? 'text-sm font-medium text-neutral-900' : 'text-sm font-normal text-neutral-600'"
                      >
                        Home
                      </span>
                    </div>
                    <!-- Module list tab (Deals / Cases) — stays open behind the record tab -->
                    <div
                      v-if="!homeActive && moduleListLabel"
                      data-tab-item
                      class="tab-item--inactive group relative flex h-full min-w-0 select-none items-center overflow-hidden px-3"
                    >
                      <span class="relative mr-2 flex h-5 w-5 flex-shrink-0 items-center justify-center">
                        <component
                          :is="current.label === 'Helpdesk' ? TicketIcon : BriefcaseIcon"
                          class="relative z-[1] h-5 w-5 text-gray-600"
                        />
                      </span>
                      <span class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-normal leading-none text-neutral-600">
                        {{ moduleListLabel }}
                      </span>
                    </div>
                    <!-- Active module or open-record tab -->
                    <div
                      v-if="!homeActive"
                      data-tab-item
                      class="tab-item--active group relative z-10 flex h-full min-w-0 max-w-[16rem] select-none items-center overflow-hidden bg-white px-3"
                    >
                      <span class="relative mr-2 flex h-5 w-5 flex-shrink-0 items-center justify-center">
                        <component :is="current.tabIcon" class="relative z-[1] h-5 w-5 text-gray-900" />
                      </span>
                      <span class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium leading-none text-neutral-900">
                        {{ recordTabActive ? recordTabTitle : current.tab }}
                      </span>
                      <button type="button" tabindex="-1" class="ml-2 inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded opacity-100">
                        <XMarkIcon class="h-4 w-4 flex-shrink-0 text-gray-500" />
                      </button>
                    </div>
                  </div>

                  <!-- bell, Astra launcher, account -->
                  <div class="relative flex flex-shrink-0 items-center gap-3 self-center pr-1">
                    <button type="button" tabindex="-1" class="relative inline-flex min-h-8 min-w-8 items-center justify-center rounded-md p-1">
                      <svg class="h-5 w-5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                        />
                      </svg>
                    </button>
                    <button type="button" tabindex="-1" class="arivu-ai-orb">
                      <span class="arivu-ai-orb__ring" />
                      <span class="arivu-ai-orb__face">
                        <img src="/app/ai-logo.svg" alt="" class="block h-4 w-4 object-contain" />
                      </span>
                    </button>
                    <div class="relative z-50 flex items-center">
                      <button type="button" tabindex="-1" class="relative h-8 w-8 flex-shrink-0 overflow-visible rounded-full ring-1 ring-neutral-200">
                        <div class="flex-shrink-0 overflow-hidden rounded-full">
                          <div class="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-medium text-violet-700">MK</div>
                        </div>
                        <span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- routed view -->
              <div class="relative flex min-h-0 flex-1 flex-col overflow-hidden">
                <div class="relative box-border flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
                  <Transition name="scr" mode="out-in">
                    <div
                      :key="idx"
                      :class="current.fill ? 'relative flex h-full min-h-0 flex-1 flex-col overflow-hidden' : 'block w-full flex-none p-6'"
                    >
                      <component :is="current.comp" :class="current.fill ? 'flex h-full min-h-0 flex-1 flex-col overflow-hidden' : ''" />
                    </div>
                  </Transition>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>

    <!-- pager -->
    <p class="-mt-3 mb-3 text-center text-xs text-mute sm:hidden">Swipe the window sideways to see it all</p>
    <div class="flex flex-wrap items-center justify-center gap-2 sm:mt-7">
      <button
        v-for="(s, i) in screens"
        :key="s.label"
        class="relative overflow-hidden rounded-lg px-4 py-1.5 text-xs font-semibold ring-1 transition"
        :class="i === idx ? 'bg-white text-sales ring-sales/40 shadow-sm' : 'bg-white/50 text-ink/55 ring-ink/10 hover:text-ink'"
        @click="pick(i)"
      >
        <span
          v-if="i === idx && !reduce"
          :key="`${idx}-${epoch}`"
          class="absolute inset-0 origin-left bg-sales/10"
          :style="{
            animation: `tourfill ${screenDur}ms linear both`,
            animationPlayState: paused || !visible ? 'paused' : 'running',
          }"
        />
        <span class="relative">{{ s.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* ---- AppSidebar.vue ---- */
.sidebar-nav {
  font-size: 0.75rem;
}
.sidebar-nav svg {
  display: block;
  width: 100%;
  height: 100%;
  flex-shrink: 0;
  overflow: visible;
}
.sidebar-rail-item {
  position: relative;
  background: transparent;
}
.sidebar-rail-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  flex-shrink: 0;
  transition: background-color 150ms ease;
}
.sidebar-rail-glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  transition: color 150ms ease;
}
.sidebar-rail-label {
  display: block;
  width: 100%;
  max-width: 3.25rem;
  padding: 0 0.125rem;
  font-size: 0.625rem;
  line-height: 1.15;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
}
/* Active (current route): solid white tile */
.sidebar-rail-item.sidebar-nav-item--active .sidebar-rail-icon {
  background-color: #ffffff;
}

/* ---- TabBar.vue ---- */
.tab-strip {
  --tab-strip-padding-y: 0.1875rem;
  --tab-strip-separator-inset-y: 0.625rem;
}
[data-tab-item] {
  align-self: stretch;
  display: flex;
  align-items: center;
  flex: 1 1 0;
  min-width: 120px;
  max-width: 200px;
}
.tab-item--inactive > * {
  position: relative;
  z-index: 1;
}
/* Active tab surface continues into content (Chrome-style) */
.tab-item--active {
  border-top-left-radius: 0.5rem;
  border-top-right-radius: 0.5rem;
  box-shadow: 0 1px 0 0 #ffffff;
}

/* ---- ArivuAssistantLauncher.vue ---- */
.arivu-ai-orb {
  --ai-c1: #8e2ef7;
  --ai-c2: #3277fe;
  --ai-c3: #06d0fa;
  --ai-c4: #d633eb;
  --ai-c5: #ff4e66;
  --ai-c6: #ff8948;
  position: relative;
  display: inline-flex;
  height: 1.75rem;
  width: 1.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: transparent;
}
.arivu-ai-orb__ring {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: conic-gradient(from 0deg, var(--ai-c1), var(--ai-c2), var(--ai-c3), var(--ai-c4), var(--ai-c5), var(--ai-c6), var(--ai-c1));
  animation: arivu-ai-orb-spin 3.2s linear infinite;
  pointer-events: none;
}
.arivu-ai-orb__face {
  position: relative;
  z-index: 1;
  display: inline-flex;
  height: calc(100% - 3px);
  width: calc(100% - 3px);
  align-items: center;
  justify-content: center;
  border-radius: inherit;
  background: #fff;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.04);
}
@keyframes arivu-ai-orb-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .arivu-ai-orb__ring {
    animation: none;
  }
}
</style>
