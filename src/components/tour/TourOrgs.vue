<script setup lang="ts">
// Organizations list, mirrored from the app (views/Organizations.vue → ModuleList → ListView → TableView).
// Markup and classes are the app's own, resolved for a desktop viewport; the records are sample data.
import { ArrowsUpDownIcon, ChevronDownIcon, Cog6ToothIcon, EllipsisVerticalIcon, FunnelIcon, MagnifyingGlassIcon, PlusIcon, XMarkIcon } from '@heroicons/vue/24/outline'

const stats = [
  ['Total Organizations', '1,248'],
  ['Unassigned', '12'],
  ['Active', '1,102'],
  ['Trial', '34'],
]

// Avatar.vue picks its tint from the first initial
const tint: Record<string, string> = {
  A: 'bg-red-100 text-red-700',
  C: 'bg-amber-100 text-amber-700',
  D: 'bg-yellow-100 text-yellow-700',
  G: 'bg-emerald-100 text-emerald-700',
  H: 'bg-teal-100 text-teal-700',
  K: 'bg-blue-100 text-blue-700',
  L: 'bg-indigo-100 text-indigo-700',
  M: 'bg-violet-100 text-violet-700',
  N: 'bg-purple-100 text-purple-700',
  O: 'bg-fuchsia-100 text-fuchsia-700',
  P: 'bg-pink-100 text-pink-700',
  S: 'bg-orange-100 text-orange-800',
  V: 'bg-lime-100 text-lime-800',
}
const initials = (name: string) => {
  const parts = name.trim().split(/\s+/)
  return (parts.length > 1 ? parts[0]![0]! + parts[1]![0]! : name.slice(0, 2)).toUpperCase()
}

// OrganizationListParticipationTypeCell.vue pill tones, per app
const pill: Record<string, string> = {
  Sales: 'border-indigo-200/80 bg-indigo-50 text-indigo-800',
  Helpdesk: 'border-emerald-200/80 bg-emerald-50 text-emerald-800',
  Inventory: 'border-amber-200/80 bg-amber-50 text-amber-900',
}

// picklistChipStyle(): 12% fill, 28% hairline, ink in the option colour
const chip = (r: number, g: number, b: number, ink: string) => ({
  backgroundColor: `rgba(${r}, ${g}, ${b}, 0.12)`,
  color: ink,
  borderColor: `rgba(${r}, ${g}, ${b}, 0.28)`,
  borderWidth: '1px',
  borderStyle: 'solid',
})
const status: Record<string, Record<string, string>> = {
  Active: chip(22, 163, 74, '#16A34A'),
  Prospect: chip(99, 102, 241, '#6366F1'),
  'On Hold': chip(217, 119, 6, '#D97706'),
  'At Risk': chip(234, 88, 12, '#EA580C'),
  Approved: chip(22, 163, 74, '#16A34A'),
}

type Row = { n: string; apps: [string, string][]; st: string; ind: string; who: string }
const rows: Row[] = [
  { n: 'Acme Textiles', apps: [['Sales', 'Customer']], st: 'Active', ind: 'Manufacturing', who: 'Meera Krishnan' },
  { n: 'Kalla Foods', apps: [['Sales', 'Customer']], st: 'Active', ind: 'Retail', who: 'Arjun Sharma' },
  { n: 'Sunrise Clinics', apps: [['Sales', 'Lead']], st: 'Prospect', ind: 'Healthcare', who: 'Meera Krishnan' },
  { n: 'Metro Retail', apps: [['Helpdesk', 'Customer']], st: 'Active', ind: 'Retail', who: 'Arjun Sharma' },
  { n: 'Lakshmi Textiles', apps: [['Inventory', 'Vendor']], st: 'Approved', ind: 'Manufacturing', who: 'Divya Rao' },
  { n: 'Orbit Logistics', apps: [['Sales', 'Customer']], st: 'At Risk', ind: 'Logistics', who: 'Meera Krishnan' },
  { n: 'Greenfield Schools', apps: [['Helpdesk', 'Customer']], st: 'Active', ind: 'Education', who: 'Divya Rao' },
  { n: 'Nimbus Realty', apps: [['Sales', 'Lead']], st: 'Prospect', ind: 'Real Estate', who: 'Arjun Sharma' },
  { n: 'Coastal Exports', apps: [['Sales', 'Customer']], st: 'On Hold', ind: 'Logistics', who: 'Divya Rao' },
  { n: 'Pinnacle Pharma', apps: [['Sales', 'Customer']], st: 'Active', ind: 'Pharmaceuticals', who: 'Meera Krishnan' },
  { n: 'Vertex Hardware', apps: [['Inventory', 'Vendor']], st: 'Approved', ind: 'Construction', who: 'Arjun Sharma' },
]

const cols = ['Participation', 'Status', 'Industry', 'Assigned To']
// the app sizes the table area to the space left under the list chrome (ListView.measureTableAreaHeight)
const TABLE_AREA_HEIGHT = 544
</script>

<template>
  <div class="mx-auto flex min-h-0 w-full flex-col">
    <!-- Header: saved-view title + actions -->
    <div class="fu mb-4 flex shrink-0 flex-row items-center justify-between gap-4" style="--d: 0s">
      <div class="min-w-0 flex-1">
        <div class="flex min-w-0 items-center gap-3">
          <button type="button" tabindex="-1" class="inline-flex min-w-0 max-w-full items-center gap-1.5 text-xl font-bold text-gray-900">
            <span class="inline-flex min-w-0"><span class="block min-w-0 max-w-full truncate text-xl font-bold">All Organizations</span></span>
            <ChevronDownIcon class="h-4 w-4 flex-shrink-0 text-gray-500" />
          </button>
        </div>
      </div>
      <div class="flex flex-shrink-0 items-center gap-2.5">
        <button type="button" tabindex="-1" class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700">
          <XMarkIcon class="h-4 w-4" />
          <span>Hide</span>
        </button>
        <button type="button" tabindex="-1" class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700">
          <Cog6ToothIcon class="h-4 w-4" />
          <span>Customize</span>
        </button>
        <div class="flex flex-nowrap items-center gap-2">
          <button type="button" tabindex="-1" class="inline-flex size-auto shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white">
            <PlusIcon class="h-4 w-4" />
            <span>New Organization</span>
          </button>
          <button type="button" tabindex="-1" class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700">
            <EllipsisVerticalIcon class="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Statistics strip -->
    <div class="fu mb-4 shrink-0" style="--d: 0.08s">
      <div class="flex items-stretch overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <button
          v-for="s in stats"
          :key="s[0]"
          type="button"
          tabindex="-1"
          class="group flex min-w-[7rem] flex-1 flex-col items-start gap-1.5 border-r border-gray-100 px-4 py-3 text-left last:border-r-0"
        >
          <span class="inline-flex text-xs font-medium uppercase tracking-wide text-gray-500">
            <span class="block min-w-0 max-w-full truncate">{{ s[0] }}</span>
          </span>
          <span class="text-lg font-semibold tabular-nums text-gray-900">{{ s[1] }}</span>
        </button>
      </div>
    </div>

    <!-- Search + filters -->
    <div class="fu relative mb-3 flex shrink-0 flex-col gap-4" style="--d: 0.16s">
      <div class="flex flex-row gap-3">
        <div class="w-80">
          <div class="relative">
            <svg class="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 transform text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              tabindex="-1"
              readonly
              placeholder="Search organizations..."
              class="block h-8 w-full rounded-lg border border-gray-200 bg-white pl-8 pr-9 text-sm text-gray-900 outline-1 -outline-offset-1 outline-gray-300/20 placeholder:text-gray-500"
            />
          </div>
        </div>
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
          <button type="button" tabindex="-1" class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-sm font-medium text-gray-700">
            <FunnelIcon class="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div
      class="fu mt-0 flex min-h-0 flex-1 flex-col overflow-hidden px-8"
      :style="{ '--d': '0.24s', height: TABLE_AREA_HEIGHT + 'px', maxHeight: TABLE_AREA_HEIGHT + 'px' }"
    >
      <div class="-mx-8 flex h-full min-h-0 flex-1 flex-col">
        <div class="flex h-full min-h-0 w-full flex-col py-0 align-middle">
          <div class="table-view-shell relative z-[1] flex h-full min-h-0 flex-col overflow-hidden rounded-xl bg-white shadow-sm">
            <div class="table-scroll-container relative min-h-0 flex-1 overflow-hidden rounded-xl">
              <table class="table-grid text-sm text-gray-900" style="width: 100%; min-width: 1228px; display: table; table-layout: fixed">
                <colgroup>
                  <col style="width: 48px" />
                  <col style="width: 380px" />
                  <col v-for="c in cols" :key="c" style="width: 200px" />
                  <col style="min-width: 0; width: auto" />
                </colgroup>
                <thead class="bg-white">
                  <tr>
                    <th scope="col" class="table-head-cell relative box-border rounded-tl-xl bg-white px-1">
                      <div class="absolute inset-0 flex items-center justify-center">
                        <span class="inline-flex h-4 w-4 items-center justify-center rounded border border-gray-300 bg-white text-transparent" />
                      </div>
                    </th>
                    <th
                      v-for="(c, i) in ['Name', ...cols]"
                      :key="c"
                      scope="col"
                      class="table-head-cell group relative bg-white text-left text-xs font-semibold uppercase tracking-wide text-gray-900"
                      :class="i === 0 ? 'sticky-column-border' : ''"
                    >
                      <div class="relative h-full w-full">
                        <button
                          type="button"
                          tabindex="-1"
                          class="group relative z-10 flex h-full min-h-full w-full items-center justify-between gap-2 px-5 py-3.5 text-left text-xs uppercase tracking-wide text-gray-700"
                        >
                          <span class="flex items-center gap-2 truncate">
                            <span class="truncate">{{ c }}</span>
                            <span class="relative flex items-center justify-center rounded-md p-1 text-gray-400 opacity-0">
                              <ArrowsUpDownIcon class="h-3.5 w-3.5" />
                            </span>
                          </span>
                        </button>
                      </div>
                    </th>
                    <th class="table-head-cell relative bg-white p-0" />
                  </tr>
                  <!-- inline column filters -->
                  <tr class="column-filter-row">
                    <th class="table-head-cell relative box-border bg-gray-50 px-2 py-2">
                      <div class="flex items-center justify-center">
                        <MagnifyingGlassIcon class="h-4 w-4 text-gray-400" />
                      </div>
                    </th>
                    <th class="table-head-cell sticky-column-border bg-gray-50 px-3 py-2">
                      <div class="w-full min-w-0">
                        <div class="relative min-w-0">
                          <input
                            type="text"
                            tabindex="-1"
                            readonly
                            placeholder="Search"
                            class="block h-8 w-full min-w-0 rounded-md border border-gray-200 bg-white px-3 text-sm font-normal text-gray-900 shadow-none outline-none placeholder:font-normal placeholder:text-gray-400"
                          />
                        </div>
                      </div>
                    </th>
                    <th v-for="c in cols" :key="c" class="table-head-cell bg-gray-50 px-3 py-2">
                      <div class="w-full min-w-0">
                        <div class="relative min-w-0">
                          <button
                            type="button"
                            tabindex="-1"
                            class="relative block inline-flex h-8 w-full min-w-0 items-center rounded-md border border-gray-200 bg-white px-3 text-left text-sm font-normal text-gray-900 shadow-none outline-none"
                          >
                            <span class="block min-w-0 truncate text-left font-normal text-gray-400">Filter</span>
                          </button>
                        </div>
                      </div>
                    </th>
                    <th class="table-head-cell bg-gray-50 p-0" />
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in rows" :key="r.n" class="fu group" :style="{ '--d': 0.34 + i * 0.06 + 's' }">
                    <td class="table-body-cell relative box-border bg-white px-1 py-2">
                      <span class="absolute inset-0 flex items-center justify-center text-xs font-medium tabular-nums text-gray-500">{{ i + 1 }}</span>
                    </td>
                    <td class="table-body-cell title-column-cell sticky-column-border relative bg-white px-5 py-2 align-middle text-sm text-gray-700">
                      <div class="flex items-center">
                        <div class="min-w-0 flex-1 pr-0">
                          <div class="flex items-center gap-3">
                            <div class="flex-shrink-0">
                              <div class="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium" :class="tint[r.n[0]!]">
                                <span>{{ initials(r.n) }}</span>
                              </div>
                            </div>
                            <div class="min-w-0 flex-1">
                              <div class="min-w-0 truncate font-semibold text-gray-900">{{ r.n }}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <!-- Participation -->
                    <td class="table-body-cell whitespace-nowrap bg-white px-5 py-2 align-middle text-sm text-gray-700">
                      <div class="min-w-0 truncate">
                        <div class="flex min-w-0 flex-nowrap items-center gap-1 overflow-hidden">
                          <span
                            v-for="a in r.apps"
                            :key="a[0]"
                            class="inline-flex min-w-0 max-w-full shrink items-center gap-1 overflow-hidden rounded-md border px-2 py-0.5 text-xs leading-snug"
                            :class="pill[a[0]]"
                          >
                            <span class="truncate font-medium">{{ a[0] }}</span>
                            <span class="shrink-0 select-none opacity-35">·</span>
                            <span class="truncate">{{ a[1] }}</span>
                          </span>
                        </div>
                      </div>
                    </td>
                    <!-- Status -->
                    <td class="table-body-cell whitespace-nowrap bg-white px-5 py-2 align-middle text-sm text-gray-700">
                      <div class="min-w-0 truncate">
                        <span class="badge" :style="status[r.st]">{{ r.st }}</span>
                      </div>
                    </td>
                    <!-- Industry -->
                    <td class="table-body-cell whitespace-nowrap bg-white px-5 py-2 align-middle text-sm text-gray-700">
                      <div class="min-w-0 truncate">
                        <span class="block max-w-xs truncate text-gray-700">{{ r.ind }}</span>
                      </div>
                    </td>
                    <!-- Assigned To -->
                    <td class="table-body-cell whitespace-nowrap bg-white px-5 py-2 align-middle text-sm text-gray-700">
                      <div class="min-w-0 truncate">
                        <div class="flex items-center gap-2">
                          <div class="flex-shrink-0">
                            <div class="flex h-6 w-6 items-center justify-center rounded-lg text-xs font-medium" :class="tint[r.who[0]!]">
                              <span>{{ initials(r.who) }}</span>
                            </div>
                          </div>
                          <span class="text-sm text-gray-700">{{ r.who }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="table-body-cell bg-white p-0 py-2 align-middle" />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ---- main.css / TableView.vue ---- */
.table-view-shell {
  --tv-grid-border: rgb(243 244 246);
  --tv-outer-border: rgb(243 244 246);
  border: 1px solid var(--tv-outer-border);
}
.table-grid {
  border-collapse: separate;
  border-spacing: 0;
}
.table-head-cell,
.table-body-cell {
  box-sizing: border-box;
  border-bottom: 1px solid var(--tv-grid-border);
  background-clip: padding-box;
}
.sticky-column-border {
  border-right: 1px solid var(--tv-grid-border);
}
.title-column-cell > div {
  min-width: 0;
  overflow: hidden;
}

/* ---- BadgeCell.vue ---- */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.625rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  border: 1px solid transparent;
  box-sizing: border-box;
}
</style>
