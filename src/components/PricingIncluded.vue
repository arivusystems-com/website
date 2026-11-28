<script setup lang="ts">
import { ANNUAL_MULTIPLIER, SEAT_PRICES } from '../data/pricing'
import { inr } from '../composables/useCountUp'

const annualOf = (n: number) => inr(n * ANNUAL_MULTIPLIER)

const seatTypes = [
  {
    name: 'Admin',
    price: `${inr(SEAT_PRICES.admin)}/user/mo`,
    yearly: `${annualOf(SEAT_PRICES.admin)}/user/year`,
    who: 'Organization Settings and workspace administration',
    points: [
      'Every Admin is billed, with no free included seat',
      'Configure forms, workflows, approvals and automations, with no coding',
      'Manage roles, profiles, field-level permissions and sharing rules',
    ],
  },
  {
    name: 'Standard',
    price: `${inr(SEAT_PRICES.standard)}/user/mo`,
    yearly: `${annualOf(SEAT_PRICES.standard)}/user/year`,
    who: 'Day-to-day work',
    points: [
      'Profile and personal notifications only',
      'No organization Settings',
      'Works in every app you assign to them',
    ],
  },
  {
    name: 'Portal (external)',
    price: `${inr(SEAT_PRICES.portal)}/user/mo`,
    yearly: `${annualOf(SEAT_PRICES.portal)}/user/year`,
    who: 'Your customers and other external users',
    points: [
      'A self-service home for your customers',
      'Doesn’t use an Admin or Standard seat',
    ],
  },
]

const everyPlan = [
  'One customer record shared by every app',
  'Audit trail on changes',
  'Data kept separate from other customers, with the option of its own database or Kubernetes instance',
  '13 languages, including Hindi, Arabic, Japanese and Korean',
  'Mobile app',
  'Cloud-hosted, with no servers to run',
]
</script>

<template>
  <section id="whats-included" class="px-5 py-16 sm:py-24">
    <div class="mx-auto max-w-6xl">
      <div v-reveal class="max-w-2xl">
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">What you get</p>
        <h2 class="font-display text-[clamp(1.8rem,3.6vw,3rem)] font-extrabold leading-[0.98]">
          Three kinds of seat. <span class="gradient-text">One platform.</span>
        </h2>
        <p class="mt-5 text-base text-ink/70 sm:text-lg">
          You pay for the people who use Arivu and the apps they use. Everything below comes with every plan.
        </p>
      </div>

      <div class="mt-12 grid gap-5 md:grid-cols-3">
        <div
          v-for="(s, i) in seatTypes"
          :key="s.name"
          v-reveal="i * 100"
          class="rounded-[1.75rem] border border-ink/10 bg-white p-6"
        >
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="font-display text-2xl font-bold">{{ s.name }}</h3>
            <span class="text-sm font-semibold tabular-nums text-ink/70">{{ s.price }}</span>
          </div>
          <p class="mt-1 text-xs tabular-nums text-ink/65">or {{ s.yearly }} billed annually</p>
          <p class="mt-3 text-sm font-medium text-ink/80">{{ s.who }}</p>
          <ul class="mt-5 space-y-3 text-sm text-ink/80">
            <li v-for="p in s.points" :key="p" class="flex gap-2.5">
              <svg class="mt-0.5 size-4 shrink-0 text-helpdesk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
              <span>{{ p }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div v-reveal class="mt-5 rounded-[1.75rem] bg-ink p-6 text-white sm:p-8">
        <h3 class="font-display text-xl font-bold">With every plan</h3>
        <ul class="mt-4 grid gap-x-8 gap-y-3 text-sm text-white/85 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="e in everyPlan" :key="e" class="flex gap-2.5">
            <svg class="mt-0.5 size-4 shrink-0 text-helpdesk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
            <span>{{ e }}</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
