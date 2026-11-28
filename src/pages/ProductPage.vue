<script setup lang="ts">
import PageHero from '../components/PageHero.vue'
import AppsOrbit from '../components/AppsOrbit.vue'
import AppsDetailSection from '../components/AppsDetailSection.vue'
import FounderSection from '../components/FounderSection.vue'
import { TRIAL_URL } from '../data/apps'
</script>

<template>
  <PageHero
    eyebrow="Product"
    title="Seven apps."
    accent="One customer record."
    lede="Switch on only the apps you need. Sales, Helpdesk, Audit, Inventory, Marketing, Portal and Learning all work from the same customer, the same login and the same permissions."
  >
    <a :href="TRIAL_URL" class="btn btn-primary">Start free trial</a>
    <RouterLink to="/pricing" class="btn btn-ghost">See pricing</RouterLink>
    <template #visual><AppsOrbit /></template>
  </PageHero>
  <AppsDetailSection />
  <FounderSection />
</template>
