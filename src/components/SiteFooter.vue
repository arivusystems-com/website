<script setup lang="ts">
import ArivuLogo from './ArivuLogo.vue'
import { CONTACT_URL, LOGIN_URL } from '../data/apps'

const cols = [
  { title: 'Platform', links: [['Home', '/'], ['Product', '/product'], ['Solutions', '/solutions'], ['Pricing', '/pricing']] },
  { title: 'Explore', links: [['Partnership', '/partnership'], ['Blog', '/blog'], ['FAQ', '/pricing#faq'], ['Help center', '/help']] },
  { title: 'Company', links: [['Contact', CONTACT_URL], ['Log in', LOGIN_URL], ['Privacy Policy', '/privacy'], ['Terms of Service', '/terms']] },
]
// internal paths use the router (no full reload); everything else is a normal link
const isInternal = (href: string) => href.startsWith('/')
</script>

<template>
  <footer class="border-t border-ink/10 bg-white px-5 pb-10 pt-16">
    <div class="mx-auto flex max-w-6xl flex-col gap-12 lg:flex-row lg:justify-between">
      <div class="max-w-xs">
        <ArivuLogo />
        <p class="mt-3 font-display text-2xl font-extrabold"><span class="gradient-text">Everything to grow.</span></p>
        <p class="mt-3 text-ink/60">One platform that knows your customer, so every team can act on the same truth.</p>
      </div>
      <div class="grid grid-cols-2 gap-x-14 gap-y-10 sm:grid-cols-3">
        <div v-for="c in cols" :key="c.title">
          <div class="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-mute">{{ c.title }}</div>
          <ul class="space-y-2.5">
            <li v-for="l in c.links" :key="l[0]">
              <RouterLink v-if="isInternal(l[1])" :to="l[1]" class="text-ink/75 transition hover:text-sales">{{ l[0] }}</RouterLink>
              <a v-else :href="l[1]" class="text-ink/75 transition hover:text-sales">{{ l[0] }}</a>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <div class="mx-auto mt-14 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6 text-sm text-ink/45">
      <span>© {{ new Date().getFullYear() }} Arivu Systems. All rights reserved.</span>
      <span>Priced in ₹ · GST extra</span>
    </div>
  </footer>
</template>
