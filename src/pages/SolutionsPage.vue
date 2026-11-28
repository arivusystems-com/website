<script setup lang="ts">
import PageHero from '../components/PageHero.vue'
import IndustriesMatrix from '../components/IndustriesMatrix.vue'
import IndustryPicker from '../components/IndustryPicker.vue'
import FounderSection from '../components/FounderSection.vue'
import { CONTACT_URL } from '../data/apps'
</script>

<template>
  <PageHero
    eyebrow="Solutions"
    title="Built for how"
    accent="your business works."
    lede="The same platform fits a shop floor, a clinic or a classroom. Pick your industry to see which apps come together and what a day looks like."
  >
    <RouterLink :to="CONTACT_URL" class="btn btn-primary">Talk to us about your industry</RouterLink>
    <template #visual><IndustriesMatrix /></template>
  </PageHero>
  <IndustryPicker />
  <FounderSection />
</template>
