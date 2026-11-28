<script setup lang="ts">
import HeroSection from '../components/HeroSection.vue'
import MarqueeStrip from '../components/MarqueeStrip.vue'
import RaceSection from '../components/RaceSection.vue'
import PlatformSection from '../components/PlatformSection.vue'
import RecordSection from '../components/RecordSection.vue'
// import FlowSection from '../components/FlowSection.vue' // "Quote to cash", hidden for now
import AstraSection from '../components/AstraSection.vue'
import TrustSection from '../components/TrustSection.vue'
import FaqSection from '../components/FaqSection.vue'
import FounderSection from '../components/FounderSection.vue'
</script>

<template>
  <HeroSection />
  <MarqueeStrip />
  <RaceSection />
  <PlatformSection />
  <RecordSection />
  <!-- <FlowSection /> -->

  <AstraSection />
  <TrustSection />
  <FaqSection :limit="6" />
  <FounderSection />
</template>
