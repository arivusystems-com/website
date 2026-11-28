<script setup lang="ts">
import PageHero from '../components/PageHero.vue'
import PricingSection from '../components/PricingSection.vue'
import PricingIncluded from '../components/PricingIncluded.vue'
import FaqSection from '../components/FaqSection.vue'
import FounderSection from '../components/FounderSection.vue'
import { TRIAL_URL } from '../data/apps'
import { STARTING_PRICE, TRIAL_DAYS } from '../data/pricing'
import { inr } from '../composables/useCountUp'
</script>

<template>
  <PageHero
    eyebrow="Pricing"
    title="Pay for the seats and apps"
    accent="you actually use."
    lede="Priced in ₹ per user, plus the apps you assign to each person. Nothing is bundled. Annual billing is two months free. Build your plan and see the exact total."
  >
    <a :href="TRIAL_URL" class="btn btn-primary">Start {{ TRIAL_DAYS }}-day free trial</a>
    <a href="#whats-included" class="btn btn-ghost">What’s included</a>
    <p class="w-full text-sm text-ink/70">
      <b class="font-semibold text-ink">From {{ inr(STARTING_PRICE) }}/month</b> ·
      {{ TRIAL_DAYS }}-day free trial · Prices exclude GST
    </p>
  </PageHero>
  <PricingSection />
  <PricingIncluded />
  <FaqSection />
  <FounderSection />
</template>
