<script setup lang="ts">
import { computed } from 'vue'
import PageHero from '../components/PageHero.vue'
import { CONTACT_URL } from '../data/apps'
import { POSTS } from '../data/posts'

const posts = computed(() => [...POSTS].sort((a, b) => b.date.localeCompare(a.date)))
const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <PageHero
    eyebrow="Blog"
    title="Notes from"
    accent="the Arivu team."
    lede="Product updates, guides for running a connected business, and stories from the teams who use Arivu."
  />

  <section class="relative px-5 py-16 sm:py-20">
    <div class="mx-auto max-w-6xl">
      <div v-if="posts.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <a
          v-for="(p, i) in posts"
          :key="p.slug"
          v-reveal="i * 60"
          :href="p.url"
          class="group flex flex-col rounded-[2rem] border border-ink/10 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgb(26_31_54/0.45)]"
        >
          <div class="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-mute">
            <span class="text-sales">{{ p.category }}</span>
            <time :datetime="p.date">{{ fmt(p.date) }}</time>
          </div>
          <h2 class="mt-4 font-display text-2xl font-bold leading-tight">{{ p.title }}</h2>
          <p class="mt-3 flex-1 text-ink/65">{{ p.excerpt }}</p>
          <span class="mt-6 text-sm font-semibold text-sales">Read article →</span>
        </a>
      </div>

      <div v-else v-reveal class="mx-auto max-w-2xl rounded-[2rem] border border-dashed border-ink/20 bg-white/70 px-8 py-14 text-center">
        <h2 class="font-display text-3xl font-extrabold">New articles are on the way.</h2>
        <p class="mx-auto mt-3 max-w-md text-ink/65">We are getting the first ones ready. In the meantime, ask us anything directly.</p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
          <RouterLink :to="CONTACT_URL" class="btn btn-primary">Talk to us</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
