<script setup lang="ts">
// Home page signpost: one card per top-level page.
const cards = [
  { to: '/product', title: 'Product', body: 'Seven apps, one customer record, from first enquiry to final payment.', color: '#4f46e5' },
  { to: '/solutions', title: 'Solutions', body: 'See how retail, real estate, education and more run on Arivu.', color: '#00b894' },
  { to: '/pricing', title: 'Pricing', body: 'Per seat, in ₹. Build your price and see the total before you start.', color: '#ff9f1c' },
  { to: '/partnership', title: 'Partnership', body: 'Implement, resell or build on Arivu with us.', color: '#ff4d8d' },
  { to: '/blog', title: 'Blog', body: 'Product updates, guides and stories from the team.', color: '#2f7bff' },
]
</script>

<template>
  <section class="relative px-5 py-20 sm:py-28" aria-label="Explore Arivu">
    <div class="mx-auto max-w-6xl">
      <div v-reveal class="max-w-3xl">
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Explore</p>
        <h2 class="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-extrabold leading-[0.95]">
          Take it from <span class="gradient-text">here.</span>
        </h2>
      </div>
      <div class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <RouterLink
          v-for="(c, i) in cards"
          :key="c.to"
          v-reveal="i * 70"
          :to="c.to"
          class="group relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgb(26_31_54/0.45)]"
        >
          <span class="absolute inset-x-0 top-0 h-1" :style="{ background: c.color }" />
          <h3 class="font-display text-2xl font-bold">{{ c.title }}</h3>
          <p class="mt-2 text-ink/65">{{ c.body }}</p>
          <span class="mt-6 inline-flex items-center gap-1 text-sm font-semibold" :style="{ color: c.color }">
            Explore
            <svg class="transition-transform duration-300 group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
