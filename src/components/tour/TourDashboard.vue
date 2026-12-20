<script setup lang="ts">
/**
 * Sales app dashboard (route /dashboard/sales), mirrored from the product:
 *   components/dashboard/AppDashboard.vue
 *   components/dashboard/widgets/{DashboardHeader,DashboardFilters,ExecutiveSnapshot,PipelineForecast,
 *     RepPerformanceLeaderboard,ActivityAlerts,AiInsightsStrip}.vue
 *   components/ui/HeadlessSelect.vue (closed state), composables/useSalesDashboardMetrics.js,
 *   utils/currencyOptions.js (formatCompactCurrencyValue)
 * Desktop, light mode, 1280px: every sm:/md:/lg:/xl: variant is resolved, dark:/hover:/focus: dropped.
 */
import { ArrowPathIcon, ChevronUpDownIcon } from '@heroicons/vue/24/outline'

/* ------------------------------------------------------------------ formatters */
// utils/currencyOptions.js -> formatCompactCurrencyValue for an INR organisation with default display
// preferences (aggregatedNumberFormat 'none', international grouping): symbol + one decimal + K / M.
const oneDecimal = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const noDecimal = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
const currencySymbol = '₹'
const formatCurrency = (value: number): string => {
  const abs = Math.abs(value)
  if (abs >= 1000000) return `${currencySymbol}${oneDecimal.format(value / 1000000)}M`
  if (abs >= 1000) return `${currencySymbol}${oneDecimal.format(value / 1000)}K`
  return `${currencySymbol}${noDecimal.format(value)}`
}

// composables/useSalesDashboardMetrics.js -> formatMetricValue
type MetricKind = 'currency' | 'percent' | 'days' | 'ratio'
const formatMetricValue = (value: number, kind: MetricKind): string => {
  if (kind === 'currency') return formatCurrency(value)
  if (kind === 'percent') return `${value.toFixed(1)}%`
  if (kind === 'days') return `${Math.round(value)}d`
  return `${value.toFixed(2)}x`
}

/* ------------------------------------------------------------------ header */
const title = 'Sales'
const description = 'Overview and insights for this app workspace'
const periodLabel = 'Period'
const selectedRangeLabel = 'Last 12 weeks'
const rangeWindowLabel = 'Aug 29, 2026 – Nov 20, 2026'
const formattedNow = '09:41 AM'

/* ------------------------------------------------------------------ executive snapshot */
interface KpiCard {
  key: string
  label: string
  formattedValue: string
  delta: number
  trend: number[]
}
// server buildSparkline(base): 7 points, base + (idx - 3) * 4
const sparkline = (base: number): number[] =>
  Array.from({ length: 7 }, (_, idx) => Math.max(18, Math.min(92, Math.round(base + (idx - 3) * 4))))

const kpiSource: { key: string; label: string; kind: MetricKind; value: number; delta: number; trend: number[] }[] = [
  { key: 'totalRevenue', label: 'Total Revenue', kind: 'currency', value: 1840000, delta: 12.4, trend: sparkline(56) },
  { key: 'pipelineValue', label: 'Pipeline Value', kind: 'currency', value: 4260000, delta: 8.6, trend: sparkline(62) },
  { key: 'forecast', label: 'Forecast', kind: 'currency', value: 2480000, delta: 6.4, trend: sparkline(58) },
  { key: 'winRate', label: 'Win Rate', kind: 'percent', value: 32, delta: 3.1, trend: sparkline(52) },
  { key: 'avgSalesCycle', label: 'Avg Sales Cycle', kind: 'days', value: 28, delta: -6.4, trend: sparkline(47).reverse() },
  { key: 'pipelineCoverage', label: 'Pipeline Coverage', kind: 'ratio', value: 2.6, delta: 5.4, trend: sparkline(54) },
]
const executiveKpiCards: KpiCard[] = kpiSource.map((k) => ({
  key: k.key,
  label: k.label,
  formattedValue: formatMetricValue(k.value, k.kind),
  delta: k.delta,
  trend: k.trend,
}))

const metricIcons = [currencySymbol, 'P', 'F', 'W', 'S', 'C']
const badgeClasses = [
  'bg-emerald-100 text-emerald-700',
  'bg-violet-100 text-violet-700',
  'bg-blue-100 text-blue-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-teal-100 text-teal-700',
]

/* ------------------------------------------------------------------ pipeline health */
interface Stage {
  stageId: string
  label: string
  count: number
  value: number
  conversionToNextPct: number | null
}
// The API returns open-deal stages ordered by average probability (highest first) and
// conversionToNextPct = round(next.count / current.count * 100); the last stage has none.
const pipelineStages: Stage[] = [
  { stageId: 'Negotiation', label: 'Negotiation', count: 3, value: 1590000, conversionToNextPct: 133 },
  { stageId: 'Proposal', label: 'Proposal', count: 4, value: 650000, conversionToNextPct: 150 },
  { stageId: 'Qualification', label: 'Qualification', count: 6, value: 980000, conversionToNextPct: 150 },
  { stageId: 'New', label: 'New', count: 9, value: 1040000, conversionToNextPct: null },
]
const funnelColors = ['#3B82F6', '#6366F1', '#F59E0B', '#10B981', '#22C55E']
const funnelColor = (idx: number): string => funnelColors[idx] ?? '#64748B'
const conversionClass = (value: number | null): string => {
  if (value === null) return 'text-slate-400'
  if (value >= 60) return 'text-emerald-600'
  if (value >= 40) return 'text-amber-600'
  return 'text-rose-600'
}
const trendSubtitle = `Live analytics updated ${formattedNow} • stale threshold 14+ days`
const trendDirectionLabel = 'Watchlist active'
const biggestDropoffSummary = 'Negotiation → Proposal (-33% drop)'
const stuckDealsSummary = '2 in Proposal • 1 in Qualification'

/* ------------------------------------------------------------------ forecast overview */
const byClosingMonth = [
  { month: '2026-10', commit: 320000, bestCase: 240000, pipelineUncommitted: 180000 },
  { month: '2026-11', commit: 960000, bestCase: 520000, pipelineUncommitted: 460000 },
  { month: '2026-12', commit: 240000, bestCase: 200000, pipelineUncommitted: 340000 },
]
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortMonth = (monthValue: string): string => monthNames[Number(monthValue.split('-')[1]) - 1] ?? monthValue
const forecastMax = Math.max(...byClosingMonth.map((r) => r.commit + r.bestCase + r.pipelineUncommitted), 1)
const forecastBars = byClosingMonth.map((r) => ({
  label: shortMonth(r.month),
  commit: Math.max(8, Math.round((r.commit / forecastMax) * 100)),
  bestCase: Math.max(8, Math.round((r.bestCase / forecastMax) * 100)),
  pipeline: Math.max(8, Math.round((r.pipelineUncommitted / forecastMax) * 100)),
}))
const attainmentPct = 62
const accuracyRows = [
  { month: shortMonth('2026-11'), accuracyPct: 58 },
  { month: shortMonth('2026-10'), accuracyPct: 84 },
  { month: shortMonth('2026-09'), accuracyPct: 77 },
]

/* ------------------------------------------------------------------ rep performance */
type QuotaBand = 'green' | 'yellow' | 'red'
interface RepRow {
  repId: string
  rank: number
  name: string
  quotaAttainmentPct: number
  quotaBand: QuotaBand
  revenueClosed: number
  pipelineOwned: number
  winRatePct: number
  activityCount: number
  commit: number
  bestCase: number
}
const repPerformanceRows: RepRow[] = [
  { repId: 'r1', rank: 1, name: 'Meera Krishnan', quotaAttainmentPct: 82, quotaBand: 'yellow', revenueClosed: 820000, pipelineOwned: 1240000, winRatePct: 42, activityCount: 60, commit: 640000, bestCase: 320000 },
  { repId: 'r2', rank: 2, name: 'Arjun Sharma', quotaAttainmentPct: 54, quotaBand: 'red', revenueClosed: 540000, pipelineOwned: 1000000, winRatePct: 40, activityCount: 50, commit: 460000, bestCase: 280000 },
  { repId: 'r3', rank: 3, name: 'Divya Rao', quotaAttainmentPct: 31, quotaBand: 'red', revenueClosed: 310000, pipelineOwned: 740000, winRatePct: 30, activityCount: 50, commit: 280000, bestCase: 220000 },
  { repId: 'r4', rank: 4, name: 'Karthik Iyer', quotaAttainmentPct: 17, quotaBand: 'red', revenueClosed: 170000, pipelineOwned: 480000, winRatePct: 14, activityCount: 35, commit: 140000, bestCase: 140000 },
]
// RepPerformanceLeaderboard pads the table to MIN_ROWS = 5 with placeholder rows.
const MIN_ROWS = 5
const placeholderRows = Math.max(0, MIN_ROWS - repPerformanceRows.length)
const quotaBandClass = (band: QuotaBand): string => {
  if (band === 'green') return 'bg-emerald-100 text-emerald-700'
  if (band === 'yellow') return 'bg-amber-100 text-amber-700'
  return 'bg-rose-100 text-rose-700'
}
const initials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
const topForecastReps = repPerformanceRows
  .map((rep) => ({ repId: rep.repId, name: rep.name, total: rep.commit + rep.bestCase }))
  .sort((a, b) => b.total - a.total)
  .slice(0, 3)

/* ------------------------------------------------------------------ activity & pipeline creation */
interface ActivityWeek {
  week: string
  calls: number
  meetings: number
  tasks: number
}
type ActivityKey = 'calls' | 'meetings' | 'tasks'
const activityOverTime: ActivityWeek[] = [
  { week: '2026-39', calls: 6, meetings: 3, tasks: 4 },
  { week: '2026-40', calls: 8, meetings: 4, tasks: 5 },
  { week: '2026-41', calls: 7, meetings: 3, tasks: 6 },
  { week: '2026-42', calls: 10, meetings: 5, tasks: 5 },
  { week: '2026-43', calls: 9, meetings: 4, tasks: 7 },
  { week: '2026-44', calls: 12, meetings: 6, tasks: 6 },
  { week: '2026-45', calls: 11, meetings: 5, tasks: 8 },
  { week: '2026-46', calls: 13, meetings: 6, tasks: 7 },
]
const linePoints = (rows: ActivityWeek[], key: ActivityKey): string => {
  const series = rows.slice(-8)
  const max = Math.max(...series.map((row) => row[key]), 1)
  return series
    .map((row, idx) => {
      const x = (idx / Math.max(1, series.length - 1)) * 100
      const y = 36 - (row[key] / max) * 28
      return `${x},${Math.max(2, Math.min(38, y))}`
    })
    .join(' ')
}
const newPipelinePerWeek = [
  { week: '2026-41', value: 380000 },
  { week: '2026-42', value: 520000 },
  { week: '2026-43', value: 210000 },
  { week: '2026-44', value: 640000 },
  { week: '2026-45', value: 450000 },
  { week: '2026-46', value: 240000 },
]
const pipelineBarHeight = (amount: number): number => {
  if (amount <= 0) return 6
  return Math.max(8, Math.min(40, Math.round(Math.log10(amount + 1) * 12)))
}
const shortLabel = (week: string): string => {
  const parts = week.split('-')
  return parts.length >= 2 ? `${parts[1]}/${parts[2] ?? ''}` : week.slice(-4)
}
const efficiencyFlags = [
  { repId: 'r4', name: 'Karthik Iyer', reason: 'High activity but low conversion', activityCount: 35, conversionPct: 14 },
]
const activityToDealConversionPct = 8.1

/* ------------------------------------------------------------------ risk & alerts */
type Severity = 'high' | 'medium' | 'low'
const alertsData: { code: string; severity: Severity; message: string; action: string }[] = [
  { code: 'STUCK_PROPOSAL', severity: 'high', message: '2 deals stuck in Proposal > 14 days', action: 'Run proposal aging review' },
  { code: 'NO_PIPELINE_CREATED', severity: 'medium', message: 'Divya Rao has 0 pipeline created this week', action: 'Set pipeline-generation activity goals' },
]
const alertRowClass = (severity: Severity): string => {
  if (severity === 'high') return 'border-rose-200 bg-rose-50 text-rose-700'
  if (severity === 'medium') return 'border-amber-200 bg-amber-50 text-amber-700'
  return 'border-sky-200 bg-sky-50 text-sky-700'
}

/* ------------------------------------------------------------------ AI insights */
const aiInsightCards = [
  { title: 'Target likelihood', body: '62% likelihood to hit target in this window.' },
  { title: 'Forecast confidence', body: 'Pipeline coverage is healthy. Focus on proposal-stage conversion to improve predictability.' },
  { title: 'Immediate action', body: 'Run proposal aging review' },
  { title: 'Secondary action', body: 'Set pipeline-generation activity goals' },
]
const insightCardClasses = [
  'border-emerald-200 bg-emerald-50 text-emerald-800',
  'border-amber-200 bg-amber-50 text-amber-800',
  'border-indigo-200 bg-indigo-50 text-indigo-800',
  'border-violet-200 bg-violet-50 text-violet-800',
]
const insightIcons = ['>', 'o', '*', '+']
</script>

<template>
  <!-- AppDashboard.vue -->
  <div class="dashboard-shell">
    <div class="space-y-6">
      <!-- DashboardHeader.vue -->
      <section class="fu space-y-2" style="--d: 0s">
        <div class="flex flex-row items-start justify-between gap-3">
          <div class="min-w-0">
            <h1 class="text-[30px] font-bold leading-tight text-slate-900">
              {{ title }}
            </h1>
            <p class="mt-1 text-sm text-slate-500">
              {{ description }}
            </p>
          </div>
          <div class="flex flex-col items-end gap-2">
            <div class="flex flex-wrap items-center justify-end gap-2">
              <div class="flex min-w-[11rem] flex-col gap-0.5">
                <span class="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {{ periodLabel }}
                </span>
                <!-- HeadlessSelect.vue (closed) -->
                <div class="relative">
                  <button
                    type="button"
                    tabindex="-1"
                    class="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 transition-[border-color,box-shadow] relative cursor-default text-left !bg-white !outline-slate-200 !py-1.5 !text-xs !font-medium !text-slate-800"
                  >
                    <span class="block min-w-0 flex-1 pr-8 leading-5 whitespace-nowrap">
                      {{ selectedRangeLabel }}
                    </span>
                    <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                      <ChevronUpDownIcon class="h-4 w-4 text-gray-400" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
              <button
                type="button"
                tabindex="-1"
                class="mt-auto inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700"
              >
                <ArrowPathIcon class="h-3.5 w-3.5" aria-hidden="true" />
                Refresh
              </button>
            </div>
            <p class="text-right text-xs font-medium text-slate-600">
              {{ rangeWindowLabel }}
            </p>
            <p class="text-right text-[11px] text-slate-400">Last synced {{ formattedNow }}</p>
          </div>
        </div>
      </section>

      <!-- DashboardFilters.vue -->
      <section class="fu rounded-lg border border-slate-200 bg-white p-3 shadow-sm" style="--d: 0.06s">
        <div class="grid grid-cols-4 gap-2">
          <label class="space-y-1 text-[11px] font-medium text-slate-500">Team / Rep<select tabindex="-1" class="pointer-events-none w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700">
              <option value="all">All reps</option>
            </select>
          </label>
          <label class="space-y-1 text-[11px] font-medium text-slate-500">Pipeline<select tabindex="-1" class="pointer-events-none w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700">
              <option value="all">All pipelines</option>
            </select>
          </label>
          <label class="space-y-1 text-[11px] font-medium text-slate-500">Deal Type<select tabindex="-1" class="pointer-events-none w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700">
              <option value="all">All types</option>
            </select>
          </label>
          <div class="flex items-end">
            <button type="button" tabindex="-1" class="w-full rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">Reset</button>
          </div>
        </div>
      </section>

      <!-- ExecutiveSnapshot.vue -->
      <section class="space-y-2">
        <div class="grid grid-cols-6 gap-2.5">
          <article
            v-for="(metric, index) in executiveKpiCards"
            :key="metric.key"
            class="fu rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm"
            :style="{ '--d': `${0.12 + index * 0.05}s` }"
          >
            <div class="mb-2 flex items-center gap-2">
              <span :class="['inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold', badgeClasses[index]]">
                {{ metricIcons[index] }}
              </span>
              <p class="text-xs font-semibold text-slate-600">{{ metric.label }}</p>
            </div>
            <p class="text-[26px] font-bold leading-tight text-slate-900">{{ metric.formattedValue }}</p>
            <p :class="['mt-1 text-xs font-semibold', metric.delta >= 0 ? 'text-emerald-600' : 'text-rose-600']">
              {{ metric.delta >= 0 ? '+' : '' }}{{ metric.delta }}%
            </p>
            <p class="mt-1 text-[10px] text-slate-500">vs previous period</p>
            <div class="mt-2 flex h-8 items-end gap-1">
              <span
                v-for="(point, idx) in metric.trend"
                :key="`${metric.key}-trend-${idx}`"
                class="gy w-1.5 rounded-sm bg-indigo-300/90"
                :style="{ height: `${Math.max(15, Math.min(100, point))}%`, '--d': `${0.35 + index * 0.05 + idx * 0.03}s` }"
              ></span>
            </div>
          </article>
        </div>
      </section>

      <!-- PipelineForecast.vue -->
      <section class="grid grid-cols-12 gap-3">
        <article class="fu col-span-7 rounded-lg border border-slate-200 bg-white p-4 shadow-sm" style="--d: 0.45s">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">Pipeline Health</h2>
              <p class="text-xs text-slate-500">{{ trendSubtitle }}</p>
            </div>
            <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {{ trendDirectionLabel }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-2">
              <div
                v-for="(stage, idx) in pipelineStages"
                :key="stage.stageId"
                class="fu relative overflow-hidden rounded-md bg-slate-100 px-3 py-2 text-white"
                :style="{ backgroundColor: funnelColor(idx), '--d': `${0.6 + idx * 0.07}s` }"
              >
                <div class="flex items-center justify-between text-xs font-semibold">
                  <span>{{ stage.label }}</span>
                  <span>{{ stage.count }}</span>
                </div>
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full text-xs">
                <thead>
                  <tr class="text-left text-slate-500">
                    <th class="pb-2 pr-2">Stage</th>
                    <th class="pb-2 pr-2">Deals</th>
                    <th class="pb-2 pr-2">Value</th>
                    <th class="pb-2 pr-2">Conversion</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="stage in pipelineStages" :key="`row-${stage.stageId}`" class="border-t border-slate-200">
                    <td class="py-2 pr-2 font-medium text-slate-700">{{ stage.label }}</td>
                    <td class="py-2 pr-2 text-slate-600">{{ stage.count }}</td>
                    <td class="py-2 pr-2 text-slate-600">{{ formatCurrency(stage.value) }}</td>
                    <td class="py-2 pr-2">
                      <span :class="['font-semibold', conversionClass(stage.conversionToNextPct)]">
                        {{ stage.conversionToNextPct === null ? '—' : `${stage.conversionToNextPct}%` }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <div class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              Biggest drop-off: {{ biggestDropoffSummary }}
            </div>
            <div class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Stuck deals: {{ stuckDealsSummary }}
            </div>
          </div>
        </article>

        <article class="fu col-span-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm" style="--d: 0.52s">
          <h2 class="text-lg font-semibold text-slate-900">Forecast Overview</h2>
          <p class="text-xs text-slate-500">Commit, Best Case, Pipeline, and Accuracy</p>
          <div class="mt-3 grid grid-cols-12 gap-2.5">
            <div class="col-span-8">
              <div class="flex h-36 items-end gap-2">
                <div
                  v-for="(bar, idx) in forecastBars"
                  :key="`bar-${idx}`"
                  class="flex w-full flex-col items-center gap-1"
                >
                  <div class="gy relative h-28 w-full overflow-hidden rounded-md bg-slate-100" :style="{ '--d': `${0.7 + idx * 0.1}s` }">
                    <div class="w-full rounded-t-md bg-blue-500" :style="{ height: `${bar.commit}%` }"></div>
                    <div class="w-full bg-blue-300" :style="{ height: `${bar.bestCase}%` }"></div>
                    <div class="w-full rounded-b-md bg-slate-300" :style="{ height: `${bar.pipeline}%` }"></div>
                  </div>
                  <span class="text-[10px] text-slate-500">{{ bar.label }}</span>
                </div>
              </div>
              <div class="mt-2.5 rounded-md border border-slate-200 px-3 py-2 text-xs">
                <p class="text-slate-500">Forecast vs target</p>
                <p class="mt-1 font-semibold text-slate-900">{{ attainmentPct }}% of target</p>
                <div class="mt-2 h-2 overflow-hidden rounded bg-slate-200">
                  <div class="gx h-full rounded bg-blue-500" :style="{ width: `${Math.min(100, attainmentPct)}%`, '--d': '1s' }"></div>
                </div>
              </div>
            </div>
            <aside class="col-span-4 rounded-md border border-slate-200 bg-slate-50 p-2.5">
              <p class="text-xs font-semibold text-slate-700">Forecast Accuracy</p>
              <p class="mb-2 text-[10px] text-slate-500">Last 3 Months</p>
              <ul class="space-y-2">
                <li v-for="(item, idx) in accuracyRows" :key="item.month" class="text-xs">
                  <div class="mb-1 flex items-center justify-between">
                    <span class="text-slate-500">{{ item.month }}</span>
                    <span class="font-semibold text-slate-700">{{ item.accuracyPct }}%</span>
                  </div>
                  <div class="h-1.5 overflow-hidden rounded bg-slate-200">
                    <div class="gx h-full rounded bg-emerald-500" :style="{ width: `${Math.min(100, item.accuracyPct)}%`, '--d': `${0.85 + idx * 0.08}s` }"></div>
                  </div>
                </li>
              </ul>
            </aside>
          </div>
          <ul class="mt-2 space-y-1.5">
            <li
              v-for="rep in topForecastReps"
              :key="rep.repId"
              class="flex items-center justify-between text-[11px]"
            >
              <span class="text-slate-600">{{ rep.name }}</span>
              <span class="font-semibold text-slate-900">{{ formatCurrency(rep.total) }}</span>
            </li>
          </ul>
        </article>
      </section>

      <section class="grid grid-cols-12 items-stretch gap-3">
        <div class="col-span-5 h-full">
          <!-- RepPerformanceLeaderboard.vue -->
          <section class="fu flex h-full min-h-[250px] flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm" style="--d: 0.6s">
            <div class="mb-3 flex items-center justify-between">
              <h2 class="text-lg font-semibold text-slate-900">Rep Performance</h2>
              <span class="text-xs text-indigo-600">View all reps</span>
            </div>
            <div class="flex-1 overflow-x-hidden">
              <table class="min-w-full text-sm">
                <thead>
                  <tr class="text-left text-xs text-slate-500">
                    <th class="py-2 pr-3">Rank</th>
                    <th class="py-2 pr-3">Rep</th>
                    <th class="py-2 pr-3">Quota Attainment</th>
                    <th class="py-2 pr-3">Revenue Closed</th>
                    <th class="py-2 pr-3">Pipeline Owned</th>
                    <th class="py-2 pr-3">Win Rate</th>
                    <th class="py-2 pr-3">Activity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="rep in repPerformanceRows"
                    :key="rep.repId"
                    class="border-t border-slate-200 text-slate-700"
                  >
                    <td class="py-1.5 pr-3 font-semibold">{{ rep.rank }}</td>
                    <td class="py-1.5 pr-3">
                      <div class="flex items-center gap-2">
                        <span class="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          {{ initials(rep.name) }}
                        </span>
                        <span>{{ rep.name }}</span>
                      </div>
                    </td>
                    <td class="py-1.5 pr-3">
                      <div class="min-w-24">
                        <div class="mb-1 flex items-center justify-between text-[11px]">
                          <span :class="['rounded-full px-1.5 py-0.5 font-semibold', quotaBandClass(rep.quotaBand)]">
                            {{ rep.quotaAttainmentPct }}%
                          </span>
                        </div>
                        <div class="h-1.5 overflow-hidden rounded bg-slate-200">
                          <div class="gx h-full rounded bg-emerald-500" :style="{ width: `${Math.min(100, rep.quotaAttainmentPct)}%`, '--d': '0.9s' }"></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-1.5 pr-3">{{ formatCurrency(rep.revenueClosed) }}</td>
                    <td class="py-1.5 pr-3">{{ formatCurrency(rep.pipelineOwned) }}</td>
                    <td class="py-1.5 pr-3">{{ rep.winRatePct }}%</td>
                    <td class="py-1.5 pr-3">{{ rep.activityCount }}</td>
                  </tr>
                  <tr
                    v-for="n in placeholderRows"
                    :key="`placeholder-${n}`"
                    class="border-t border-slate-200 text-slate-300"
                  >
                    <td class="py-1.5 pr-3 font-semibold">—</td>
                    <td class="py-1.5 pr-3">
                      <div class="flex items-center gap-2">
                        <span class="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold bg-slate-100 text-slate-300">—</span>
                        <span>No additional reps</span>
                      </div>
                    </td>
                    <td class="py-1.5 pr-3">
                      <div class="min-w-24">
                        <div class="mb-1 flex items-center justify-between text-[11px]">
                          <span class="rounded-full px-1.5 py-0.5 font-semibold bg-slate-100 text-slate-400">—</span>
                        </div>
                        <div class="h-1.5 overflow-hidden rounded bg-slate-200">
                          <div class="h-full rounded bg-slate-300" style="width: 0%"></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-1.5 pr-3">—</td>
                    <td class="py-1.5 pr-3">—</td>
                    <td class="py-1.5 pr-3">—</td>
                    <td class="py-1.5 pr-3">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <div class="col-span-7 h-full">
          <!-- ActivityAlerts.vue -->
          <section class="grid h-full grid-cols-12 gap-3">
            <article class="fu col-span-8 flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm" style="--d: 0.66s">
              <div class="mb-3 flex items-center justify-between">
                <h2 class="text-lg font-semibold text-slate-900">Activity &amp; Pipeline Creation</h2>
                <span class="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">This Month</span>
              </div>
              <div class="mb-3 inline-flex overflow-hidden rounded-md border border-slate-200 text-[11px]">
                <span class="bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">Activities</span>
                <span class="border-l border-slate-200 px-2.5 py-1 text-slate-500">Pipeline Created</span>
                <span class="border-l border-slate-200 px-2.5 py-1 text-slate-500">Conversion Rate</span>
              </div>
              <div class="mb-2 flex items-center gap-4 text-[11px] text-slate-500">
                <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-indigo-500"></span>Calls</span>
                <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-violet-400"></span>Meetings</span>
                <span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-emerald-400"></span>Tasks</span>
              </div>
              <div class="relative h-40 rounded-md border border-slate-200 bg-slate-50 p-2.5">
                <svg viewBox="0 0 100 40" class="h-full w-full">
                  <polyline :points="linePoints(activityOverTime, 'calls')" fill="none" stroke="#6366F1" stroke-width="1.8" />
                  <polyline :points="linePoints(activityOverTime, 'meetings')" fill="none" stroke="#A78BFA" stroke-width="1.8" />
                  <polyline :points="linePoints(activityOverTime, 'tasks')" fill="none" stroke="#34D399" stroke-width="1.8" />
                </svg>
              </div>
              <div class="mt-2 grid grid-cols-2 gap-2">
                <div class="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <p class="text-slate-500">Pipeline created (recent weeks)</p>
                  <div class="mt-2 flex items-end gap-1.5">
                    <div
                      v-for="(row, idx) in newPipelinePerWeek.slice(-6)"
                      :key="`pipeline-${idx}`"
                      class="flex w-full flex-col items-center gap-1"
                    >
                      <div class="w-full rounded-sm bg-indigo-200/60" :style="{ height: `${pipelineBarHeight(row.value)}px` }"></div>
                      <span class="text-[10px] text-slate-500">{{ shortLabel(row.week) }}</span>
                    </div>
                  </div>
                </div>
                <div class="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <p class="text-slate-500">Efficiency watch</p>
                  <ul class="mt-2 space-y-1.5">
                    <li v-for="flag in efficiencyFlags.slice(0, 2)" :key="flag.repId" class="text-[11px] text-amber-700">
                      {{ flag.name }}: {{ flag.reason }} ({{ flag.activityCount }} acts, {{ flag.conversionPct }}% conv)
                    </li>
                  </ul>
                </div>
              </div>
              <div class="mt-2.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
                Activity to deal conversion: {{ activityToDealConversionPct }}%
              </div>
            </article>

            <article class="fu col-span-4 flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm" style="--d: 0.72s">
              <div class="mb-3 flex items-center justify-between">
                <h2 class="text-lg font-semibold text-slate-900">Risk &amp; Alerts</h2>
                <span class="text-xs text-indigo-600">View all</span>
              </div>
              <ul class="flex-1 space-y-2">
                <li
                  v-for="alert in alertsData.slice(0, 5)"
                  :key="alert.code"
                  class="rounded-md border px-3 py-2 text-xs"
                  :class="alertRowClass(alert.severity)"
                >
                  <p class="font-semibold">{{ alert.message }}</p>
                  <p class="mt-1 opacity-80">{{ alert.action }}</p>
                </li>
              </ul>
            </article>
          </section>
        </div>
      </section>

      <!-- AiInsightsStrip.vue -->
      <section class="fu rounded-lg border border-slate-200 bg-white p-4 shadow-sm" style="--d: 0.8s">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-sm font-semibold text-slate-900">AI Insights</h2>
          <span class="text-[11px] text-slate-500">Generated just now</span>
        </div>
        <div class="grid grid-cols-4 gap-2">
          <article
            v-for="(insight, idx) in aiInsightCards"
            :key="`insight-${idx}`"
            class="rounded-md border p-3"
            :class="insightCardClasses[idx % 4]"
          >
            <div class="flex items-start gap-2">
              <span class="mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/70 text-[10px] font-bold">
                {{ insightIcons[idx % 4] }}
              </span>
              <p class="text-xs font-semibold">{{ insight.title }}</p>
            </div>
            <p class="mt-1 text-[11px] opacity-85">{{ insight.body }}</p>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* AppDashboard.vue <style scoped> */
.dashboard-shell {
  background: transparent;
  border-radius: 0;
  padding: 0;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}

/* assets/main.css - "Custom Select Dropdown Styling" (global, unlayered in the product) */
select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>
