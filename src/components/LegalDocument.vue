<script setup lang="ts">
import PageHero from './PageHero.vue'
import type { LegalDoc } from '../data/legal'

defineProps<{ doc: LegalDoc }>()

// email addresses in the text become mailto links; everything else stays plain text
const EMAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+?)(?=[.,;]?(?:\s|$))/
const parts = (text: string) => text.split(EMAIL).map((t, i) => ({ t, email: i % 2 === 1 }))
</script>

<template>
  <PageHero eyebrow="Legal" :title="doc.title.split(' ')[0]" :accent="doc.title.split(' ').slice(1).join(' ')" :lede="`Last updated ${doc.updated}`" />

  <section class="relative px-5 py-12 sm:py-16">
    <article class="mx-auto max-w-3xl rounded-[2rem] border border-ink/10 bg-white p-7 sm:p-12">
      <section v-for="s in doc.sections" :key="s.heading" class="[&:not(:first-child)]:mt-10">
        <h2 class="font-display text-2xl font-bold">{{ s.heading }}</h2>
        <p v-for="(p, i) in s.body" :key="i" class="mt-3 leading-relaxed text-ink/75">
          <template v-for="(seg, j) in parts(p)" :key="j">
            <a v-if="seg.email" :href="`mailto:${seg.t}`" class="font-semibold text-sales hover:underline">{{ seg.t }}</a>
            <template v-else>{{ seg.t }}</template>
          </template>
        </p>
        <ul v-if="s.items" class="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-ink/75 marker:text-sales">
          <li v-for="it in s.items" :key="it">{{ it }}</li>
        </ul>
      </section>
    </article>
  </section>
</template>
