<script setup lang="ts">
import PageHero from '../components/PageHero.vue'
import { CONTACT_EMAIL, CONTACT_URL } from '../data/apps'
</script>

<template>
  <PageHero
    eyebrow="Help center"
    title="Answers, guides"
    accent="and how-tos."
    lede="Setup guides, app walkthroughs and troubleshooting for every Arivu app."
  />

  <section class="relative px-5 py-16 sm:py-20">
    <div class="mx-auto max-w-6xl">
      <div v-reveal class="mx-auto max-w-2xl rounded-[2rem] border border-dashed border-ink/20 bg-white/70 px-8 py-14 text-center">
        <h2 class="font-display text-3xl font-extrabold">The help center is coming soon.</h2>
        <p class="mx-auto mt-3 max-w-md text-ink/65">
          We are putting the guides together. Until then, ask us anything and we will reply in under an hour.
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
          <RouterLink :to="CONTACT_URL" class="btn btn-primary">Talk to us</RouterLink>
          <a :href="`mailto:${CONTACT_EMAIL}`" class="btn btn-ghost">{{ CONTACT_EMAIL }}</a>
        </div>
      </div>
    </div>
  </section>
</template>
