<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "./AppIcon.vue";
import { appByKey, TRIAL_URL } from "../data/apps";
import { INDUSTRIES } from "../data/industries";
import {
  ADDONS,
  ANNUAL_MULTIPLIER,
  APP_PRICES,
  FIELD_SALES,
  GST_RATE,
  LEARNING_TIERS,
  PRESETS,
  SEAT_PRICES,
  TRIAL_DAYS,
  type PricedAppKey,
} from "../data/pricing";
import { inr, useCountUp } from "../composables/useCountUp";
import {
  addons,
  annual,
  applyPreset,
  appUsers,
  assigned,
  headcount,
  learningOn,
  matchesPreset,
  monthly,
  picked,
  planFlash,
  seats,
  tier,
} from "../composables/usePlan";

const flashing = ref(false);
let flashTimer = 0;
watch(planFlash, () => {
  flashing.value = true;
  clearTimeout(flashTimer);
  flashTimer = window.setTimeout(() => (flashing.value = false), 2200);
});

const pricedApps = Object.keys(APP_PRICES) as PricedAppKey[];
const appInfo = (k: PricedAppKey) =>
  k === "fieldsales" ? FIELD_SALES : appByKey(k);

/** Apps are billed per assigned Admin / Standard user. Assigned to everyone is stored as null. */
const bumpUsers = (k: PricedAppKey, d: number) => {
  const next = Math.min(headcount.value, Math.max(1, appUsers(k) + d));
  assigned[k] = next >= headcount.value ? null : next;
};

// /pricing?apps=sales,helpdesk&for=retail opens the builder with those apps on.
// Solutions pages link here, so a visitor sees the price for their own mix.
const route = useRoute();
const forIndustry = ref<string | null>(null);
watch(
  () => route.query.apps,
  (raw) => {
    if (typeof raw !== "string") return;
    const want = raw.split(",");
    for (const k of pricedApps) {
      picked[k] = want.includes(k);
      assigned[k] = null;
    }
    learningOn.value = want.includes("learning");
    forIndustry.value =
      INDUSTRIES.find((i) => i.key === route.query.for)?.name ?? null;
    planFlash.value++;
  },
  { immediate: true },
);

const seatRows = [
  {
    key: "admin",
    label: "Admin",
    hint: "Settings and workspace admin. Every Admin is billed.",
    price: SEAT_PRICES.admin,
    min: 1,
  },
  {
    key: "standard",
    label: "Standard",
    hint: "Day-to-day work, no organization Settings.",
    price: SEAT_PRICES.standard,
    min: 0,
  },
  {
    key: "portal",
    label: "Portal",
    hint: "External users. Don’t use an Admin or Standard seat.",
    price: SEAT_PRICES.portal,
    min: 0,
  },
] as const;

const bump = (k: keyof typeof seats, d: number, min: number) => {
  seats[k] = Math.min(999, Math.max(min, seats[k] + d));
};

interface Line {
  id: string;
  label: string;
  detail: string;
  amount: number;
  color: string;
}

const lines = computed<Line[]>(() => {
  const out: Line[] = [];
  for (const r of seatRows) {
    if (seats[r.key] > 0)
      out.push({
        id: r.key,
        label: `${seats[r.key]} × ${r.label}`,
        detail: `${inr(r.price)} each`,
        amount: seats[r.key] * r.price,
        color: "#1a1f36",
      });
  }
  for (const k of pricedApps) {
    if (picked[k])
      out.push({
        id: k,
        label: appInfo(k).name,
        detail: `${appUsers(k)} × ${inr(APP_PRICES[k])}`,
        amount: appUsers(k) * APP_PRICES[k],
        color: appInfo(k).color,
      });
  }
  if (learningOn.value) {
    const t = LEARNING_TIERS[tier.value];
    out.push({
      id: "learning",
      label: "Learning",
      detail: `${t.name} · ${t.learners} seats`,
      amount: t.price,
      color: appByKey("learning").color,
    });
  }
  for (const a of ADDONS) {
    if (addons[a.key])
      out.push({
        id: a.key,
        label: a.name,
        detail: "Add-on",
        amount: a.price,
        color: "#1a1f36",
      });
  }
  return out;
});

const total = computed(() =>
  annual.value ? monthly.value * ANNUAL_MULTIPLIER : monthly.value,
);
const saved = computed(() =>
  annual.value ? monthly.value * (12 - ANNUAL_MULTIPLIER) : 0,
);
const gst = computed(() => Math.round(total.value * GST_RATE));

const shownTotal = useCountUp(total, 800);
const shownGst = useCountUp(gst, 800);
const shownSaved = useCountUp(saved, 800);
const effectiveMonthly = computed(() => Math.round(total.value / 12));

// On small screens the receipt sits below the controls, so a bottom bar keeps the total in
// view until the receipt itself scrolls into sight.
const sectionEl = ref<HTMLElement | null>(null);
const receiptEl = ref<HTMLElement | null>(null);
const sectionVisible = ref(false);
const receiptVisible = ref(false);
const showBar = computed(() => sectionVisible.value && !receiptVisible.value);
let io: IntersectionObserver | undefined;
onMounted(() => {
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.target === sectionEl.value) sectionVisible.value = e.isIntersecting;
      else receiptVisible.value = e.isIntersecting;
    }
  });
  if (sectionEl.value) io.observe(sectionEl.value);
  if (receiptEl.value) io.observe(receiptEl.value);
});
onBeforeUnmount(() => io?.disconnect());
const toReceipt = () =>
  receiptEl.value?.scrollIntoView({ behavior: "smooth", block: "center" });
</script>

<template>
  <section
    id="pricing"
    ref="sectionEl"
    class="relative isolate overflow-clip px-5 pb-20 pt-10 sm:pb-28 sm:pt-12"
  >
    <div
      class="pointer-events-none absolute -right-40 top-20 -z-10 size-[36rem] rounded-full bg-helpdesk/20 blur-[120px]"
    />
    <div class="mx-auto max-w-6xl">
      <!-- the page hero already makes the pitch; this heading is for screen readers and outline only -->
      <h2 class="sr-only">Price builder</h2>

      <div class="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <!-- controls -->
        <div class="space-y-8">
          <p
            v-if="forIndustry"
            v-reveal
            class="rounded-xl border border-sales/25 bg-sales/5 px-4 py-3 text-sm text-ink/75"
          >
            <b class="text-ink">Set up for {{ forIndustry }}.</b> We switched on
            the apps teams in that industry usually run. Change anything below.
          </p>

          <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
            <!-- presets -->
            <div v-reveal>
              <p
                class="mb-3 text-sm font-semibold uppercase tracking-[0.15em] text-mute"
              >
                Start from a typical team, then adjust
              </p>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="p in PRESETS"
                  :key="p.key"
                  class="rounded-xl border-2 bg-white px-4 py-2.5 text-left transition hover:-translate-y-0.5"
                  :class="
                    matchesPreset(p)
                      ? 'border-sales bg-sales/[0.06] ring-4 ring-sales/10'
                      : 'border-ink/10 hover:border-ink/30'
                  "
                  :aria-pressed="matchesPreset(p)"
                  @click="applyPreset(p)"
                >
                  <span class="block text-sm font-semibold">{{ p.label }}</span>
                  <span class="block text-xs text-ink/65">{{ p.hint }}</span>
                </button>
              </div>
            </div>

            <!-- billing toggle -->
            <div
              v-reveal
              class="relative grid grid-cols-2 rounded-xl bg-ink/[0.06] p-1"
              role="group"
              aria-label="Billing period"
            >
              <!-- sliding thumb -->
              <span
                class="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-[0_1px_3px_rgb(26_31_54/0.18),0_0_0_1px_rgb(26_31_54/0.04)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                :style="{ transform: annual ? 'translateX(100%)' : 'none' }"
                aria-hidden="true"
              />
              <button
                class="relative z-10 rounded-lg px-6 py-2.5 text-sm font-semibold transition-colors"
                :class="!annual ? 'text-ink' : 'text-ink/60 hover:text-ink'"
                :aria-pressed="!annual"
                @click="annual = false"
              >
                Monthly
              </button>
              <button
                class="relative z-10 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors sm:px-6"
                :class="annual ? 'text-ink' : 'text-ink/60 hover:text-ink'"
                :aria-pressed="annual"
                @click="annual = true"
              >
                Annual
                <span
                  class="whitespace-nowrap rounded-full bg-helpdesk px-2 py-0.5 text-[0.65rem] font-bold uppercase text-white"
                  >2 months free</span
                >
              </button>
            </div>
          </div>

          <!-- seats -->
          <div
            v-reveal
            class="rounded-[2rem] border border-ink/10 bg-white p-5 sm:p-8"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="font-display text-2xl font-bold">1 · Your people</h3>
              <a
                href="#whats-included"
                class="text-sm font-semibold text-sales hover:underline"
                >What does each seat do? ↓</a
              >
            </div>
            <div class="mt-5 divide-y divide-ink/10">
              <div
                v-for="r in seatRows"
                :key="r.key"
                class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4"
              >
                <div class="font-semibold">{{ r.label }}</div>
                <div class="col-span-2 row-start-2 text-sm text-ink/65 sm:col-span-1">
                  <b class="font-semibold text-ink/80">{{ inr(r.price) }}</b>
                  per user / mo · {{ r.hint }}
                </div>
                <div class="col-start-2 row-start-1 flex items-center gap-3 sm:row-span-2">
                  <button
                    class="grid size-10 place-items-center rounded-lg bg-paper text-xl font-bold ring-1 ring-ink/10 transition hover:scale-110 hover:bg-ink hover:text-white active:scale-90 disabled:opacity-30 disabled:hover:scale-100 disabled:hover:bg-paper disabled:hover:text-ink"
                    :disabled="seats[r.key] <= r.min"
                    :aria-label="`Fewer ${r.label} seats`"
                    @click="bump(r.key, -1, r.min)"
                  >
                    −
                  </button>
                  <span
                    class="w-10 text-center font-display text-3xl font-extrabold tabular-nums"
                    >{{ seats[r.key] }}</span
                  >
                  <button
                    class="grid size-10 place-items-center rounded-lg bg-paper text-xl font-bold ring-1 ring-ink/10 transition hover:scale-110 hover:bg-ink hover:text-white active:scale-90"
                    :aria-label="`More ${r.label} seats`"
                    @click="bump(r.key, 1, r.min)"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- apps -->
          <div v-reveal>
            <h3 class="mb-4 font-display text-2xl font-bold">2 · Your apps</h3>
            <div class="grid gap-3 sm:grid-cols-2">
              <div
                v-for="k in pricedApps"
                :key="k"
                class="relative overflow-hidden rounded-3xl border-2 bg-white transition duration-300"
                :style="{
                  borderColor: picked[k]
                    ? appInfo(k).color
                    : 'rgb(26 31 54 / .1)',
                }"
              >
                <span
                  class="pointer-events-none absolute inset-0 origin-left transition-transform duration-500"
                  :style="{
                    background: appInfo(k).color + '14',
                    transform: picked[k] ? 'scaleX(1)' : 'scaleX(0)',
                  }"
                />
                <button
                  class="group relative flex w-full items-center gap-4 p-4 text-left"
                  :aria-pressed="picked[k]"
                  @click="picked[k] = !picked[k]"
                >
                  <span
                    class="grid size-12 shrink-0 place-items-center rounded-2xl text-white transition-transform duration-300 group-hover:rotate-6"
                    :style="{ background: appInfo(k).color }"
                  >
                    <AppIcon :path="appInfo(k).icon" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block font-semibold">{{
                      appInfo(k).name
                    }}</span>
                    <span class="block text-sm leading-snug text-ink/65 sm:truncate">{{
                      appInfo(k).blurb
                    }}</span>
                  </span>
                  <span class="text-right">
                    <span
                      class="block font-display text-lg font-bold leading-none"
                      >{{ inr(APP_PRICES[k]) }}</span
                    >
                    <span class="block text-[0.7rem] text-ink/65"
                      >per user / mo</span
                    >
                    <span
                      class="ml-auto mt-1.5 grid size-6 place-items-center rounded-full border-2 transition"
                      :style="
                        picked[k]
                          ? {
                              background: appInfo(k).color,
                              borderColor: appInfo(k).color,
                            }
                          : { borderColor: 'rgb(26 31 54 / .2)' }
                      "
                    >
                      <svg
                        v-if="picked[k]"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        stroke-width="4"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        style="animation: pop 0.35s both"
                      >
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    </span>
                  </span>
                </button>
                <!-- apps are billed per assigned Admin / Standard user -->
                <div
                  class="relative grid transition-all duration-300"
                  :style="{ gridTemplateRows: picked[k] ? '1fr' : '0fr' }"
                >
                  <div class="overflow-hidden">
                    <div
                      class="flex items-center justify-between gap-3 border-t border-ink/10 px-4 py-2.5"
                    >
                      <span class="text-sm text-ink/70"
                        >Assigned to
                        <b class="text-ink">{{ appUsers(k) }}</b> of
                        {{ headcount }}</span
                      >
                      <span class="flex items-center gap-2">
                        <button
                          class="grid size-8 place-items-center rounded-md bg-white font-bold ring-1 ring-ink/15 transition hover:bg-ink hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-ink"
                          :disabled="!picked[k] || appUsers(k) <= 1"
                          :aria-label="`Assign ${appInfo(k).name} to fewer people`"
                          @click="bumpUsers(k, -1)"
                        >
                          −
                        </button>
                        <button
                          class="grid size-8 place-items-center rounded-md bg-white font-bold ring-1 ring-ink/15 transition hover:bg-ink hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-ink"
                          :disabled="!picked[k] || appUsers(k) >= headcount"
                          :aria-label="`Assign ${appInfo(k).name} to more people`"
                          @click="bumpUsers(k, 1)"
                        >
                          +
                        </button>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- learning -->
              <div
                class="relative overflow-hidden rounded-3xl border-2 bg-white p-4 sm:col-span-2"
                :style="{
                  borderColor: learningOn
                    ? appByKey('learning').color
                    : 'rgb(26 31 54 / .1)',
                }"
              >
                <button
                  class="flex w-full items-center gap-4 text-left"
                  :aria-pressed="learningOn"
                  @click="learningOn = !learningOn"
                >
                  <span
                    class="grid size-12 shrink-0 place-items-center rounded-2xl text-white"
                    :style="{ background: appByKey('learning').color }"
                  >
                    <AppIcon :path="appByKey('learning').icon" />
                  </span>
                  <span class="flex-1">
                    <span class="block font-semibold">Learning</span>
                    <span class="block text-sm text-ink/65"
                      >{{ appByKey("learning").blurb }} One shared pool of
                      learner seats.</span
                    >
                  </span>
                  <span
                    class="grid size-6 place-items-center rounded-full border-2 transition"
                    :style="
                      learningOn
                        ? {
                            background: appByKey('learning').color,
                            borderColor: appByKey('learning').color,
                          }
                        : { borderColor: 'rgb(26 31 54 / .2)' }
                    "
                  >
                    <svg
                      v-if="learningOn"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      stroke-width="4"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      style="animation: pop 0.35s both"
                    >
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  </span>
                </button>
                <div
                  class="grid transition-all duration-500"
                  :style="{ gridTemplateRows: learningOn ? '1fr' : '0fr' }"
                >
                  <div class="overflow-hidden">
                    <div class="mt-4 grid grid-cols-3 gap-2">
                      <button
                        v-for="(t, i) in LEARNING_TIERS"
                        :key="t.learners"
                        class="rounded-2xl border-2 px-3 py-3 text-center transition hover:-translate-y-0.5"
                        :style="
                          tier === i
                            ? {
                                borderColor: appByKey('learning').color,
                                background: appByKey('learning').color + '14',
                              }
                            : { borderColor: 'rgb(26 31 54 / .1)' }
                        "
                        @click="tier = i"
                      >
                        <span
                          class="block text-xs font-semibold uppercase tracking-wider text-ink/65"
                          >{{ t.name }}</span
                        >
                        <span
                          class="block font-display text-xl font-extrabold"
                          >{{ t.learners }}</span
                        >
                        <span class="block text-xs text-ink/65"
                          >learner seats</span
                        >
                        <span class="mt-1 block text-sm font-semibold">{{
                          inr(t.price)
                        }}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- add-ons -->
          <div v-reveal>
            <h3 class="font-display text-2xl font-bold">
              3 · Add-ons
              <span class="text-base font-medium text-ink/65">(optional)</span>
            </h3>
            <div class="mt-4 flex flex-wrap gap-2">
              <button
                v-for="a in ADDONS"
                :key="a.key"
                class="flex items-center gap-2.5 rounded-xl border-2 bg-white px-4 py-2.5 text-left transition hover:-translate-y-0.5"
                :class="
                  addons[a.key]
                    ? 'border-sales bg-sales/[0.06] ring-4 ring-sales/10'
                    : 'border-ink/10 hover:border-ink/30'
                "
                :aria-pressed="addons[a.key]"
                @click="addons[a.key] = !addons[a.key]"
              >
                <span
                  class="grid size-5 place-items-center rounded-full border-2 transition"
                  :class="addons[a.key] ? 'border-sales bg-sales' : 'border-ink/25'"
                >
                  <svg
                    v-if="addons[a.key]"
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    stroke-width="4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                </span>
                <span class="text-sm font-semibold">{{ a.name }}</span>
                <span class="text-sm tabular-nums text-ink/65"
                  >{{ inr(a.price) }}/mo</span
                >
              </button>
            </div>
            <p class="mt-4 text-sm text-ink/65">
              Nothing is bundled. Add or remove seats, apps and add-ons at any
              time.
            </p>
          </div>
        </div>

        <!-- receipt -->
        <aside
          ref="receiptEl"
          v-reveal="150"
          class="lg:sticky lg:top-24"
          aria-live="polite"
        >
          <div
            class="relative overflow-hidden rounded-[2rem] bg-ink p-7 text-white shadow-[0_40px_80px_-30px_rgb(79_70_229/0.6)] transition-all duration-500"
            :class="
              flashing
                ? 'scale-[1.025] ring-4 ring-marketing/60'
                : 'ring-0 ring-transparent'
            "
          >
            <div
              class="absolute -right-10 -top-10 size-40 rounded-full bg-sales/50 blur-3xl"
            />
            <div class="relative">
              <div
                class="flex items-center justify-between text-sm text-white/65"
              >
                <span>Your Arivu</span>
                <span>{{ annual ? "per year" : "per month" }}</span>
              </div>

              <div class="relative mt-5 min-h-[3rem]">
                <TransitionGroup
                  name="list"
                  tag="ul"
                  class="relative space-y-2.5"
                >
                  <li
                    v-for="l in lines"
                    :key="l.id"
                    class="flex items-center justify-between gap-3 text-sm"
                  >
                    <span class="flex items-center gap-2.5">
                      <span
                        class="size-2.5 rounded-full ring-2 ring-white/30"
                        :style="{
                          background: l.color === '#1a1f36' ? '#fff' : l.color,
                        }"
                      />
                      <span class="font-medium">{{ l.label }}</span>
                      <span class="text-white/60">{{ l.detail }}</span>
                    </span>
                    <span class="tabular-nums text-white/80">{{
                      inr(annual ? l.amount * ANNUAL_MULTIPLIER : l.amount)
                    }}</span>
                  </li>
                </TransitionGroup>
              </div>

              <div class="mt-6 border-t border-dashed border-white/20 pt-6">
                <div
                  class="font-display text-[3rem] font-extrabold leading-none tabular-nums sm:text-5xl"
                >
                  {{ inr(shownTotal) }}
                </div>
                <div class="mt-2 text-sm text-white/65">
                  + {{ inr(shownGst) }} GST (18%)<template v-if="annual">
                    · works out to {{ inr(effectiveMonthly) }}/mo</template
                  >
                </div>
                <div class="mt-3 h-7">
                  <Transition name="fade-slide" mode="out-in">
                    <span
                      v-if="annual"
                      class="inline-block rounded-md bg-helpdesk px-3 py-1 text-sm font-bold"
                    >
                      You save {{ inr(shownSaved) }} a year
                    </span>
                    <span v-else class="text-sm text-white/65"
                      >Switch to annual to get 2 months free</span
                    >
                  </Transition>
                </div>
              </div>

              <a
                :href="TRIAL_URL"
                class="btn btn-light mt-6 w-full justify-center text-lg"
              >
                Start {{ TRIAL_DAYS }}-day free trial
              </a>
              <p class="mt-3 text-center text-xs text-white/60">
                Founder customers lock this price for 24 months.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <!-- mobile / tablet: keep the total in reach until the receipt is on screen -->
    <Transition name="fade-slide">
      <div
        v-if="showBar"
        class="fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-[0_20px_50px_-12px_rgb(26_31_54/0.7)] lg:hidden"
      >
        <button
          class="min-w-0 flex-1 text-left"
          aria-label="See price breakdown"
          @click="toReceipt"
        >
          <span class="block text-xs text-white/65"
            >{{ annual ? "Per year" : "Per month" }} + GST</span
          >
          <span
            class="block font-display text-2xl font-extrabold leading-tight tabular-nums"
            >{{ inr(shownTotal) }}</span
          >
        </button>
        <a :href="TRIAL_URL" class="btn btn-light !px-4 !py-2.5 text-sm"
          >Start free trial</a
        >
      </div>
    </Transition>
  </section>
</template>
