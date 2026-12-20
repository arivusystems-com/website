<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PageHero from '../components/PageHero.vue'
import PartnerForm from '../components/PartnerForm.vue'

// Draft copy: built only from what the product does. No programme terms (margins, tiers) are
// promised here. Add them once the partner programme is defined.
const kinds = [
  {
    title: 'Implementation partners',
    body: 'Set Arivu up for your clients: configure the apps, workflows, forms and approvals to match how they already work, with no coding.',
    color: '#4f46e5',
  },
  {
    title: 'Referral partners',
    body: 'Know a business drowning in disconnected tools? Introduce them to Arivu and we take it from there.',
    color: '#ff9f1c',
  },
  {
    title: 'Technology partners',
    body: 'Build on top of the platform or connect your product to the customer record every Arivu app shares.',
    color: '#00b894',
  },
]

const reasons = [
  { t: 'One platform to sell', d: 'Sales, Helpdesk, Audit, Inventory, Marketing, Portal and Learning, so one engagement can grow into many.' },
  { t: 'Transparent pricing', d: 'Per seat, in ₹, with the apps you switch on. Easy to quote and easy for clients to understand.' },
  { t: 'Clean separation', d: 'Each customer can have its own database or Kubernetes instance, with roles and field-level permissions on top.' },
  { t: 'Made for local teams', d: 'Available in 13 languages, with a mobile app and offline field audits.' },
]

const formOpen = ref(false)
const formSection = ref<HTMLElement | null>(null)
const route = useRoute()

async function openForm() {
  formOpen.value = true
  await nextTick()
  formSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function closeForm() {
  formOpen.value = false
}

onMounted(() => {
  if (route.hash === '#become-a-partner') openForm()
})

watch(
  () => route.hash,
  (hash) => {
    if (hash === '#become-a-partner') openForm()
  },
)
</script>

<template>
  <PageHero
    eyebrow="Partnership"
    title="Grow with us."
    accent="Bring Arivu to more businesses."
    lede="Whether you implement, refer or build, partnering with Arivu means helping teams replace a patchwork of tools with one connected platform."
  >
    <button type="button" class="btn btn-primary" @click="openForm">Become a partner</button>
  </PageHero>

  <section class="relative px-5 py-16 sm:py-20">
    <div class="mx-auto max-w-6xl">
      <p v-reveal class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute">Ways to partner</p>
      <div class="grid gap-4 md:grid-cols-3">
        <div v-for="(k, i) in kinds" :key="k.title" v-reveal="i * 80" class="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-7">
          <span class="absolute inset-x-0 top-0 h-1" :style="{ background: k.color }" />
          <h2 class="font-display text-2xl font-bold">{{ k.title }}</h2>
          <p class="mt-3 text-ink/65">{{ k.body }}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="relative px-5 py-16 sm:py-20">
    <div class="mx-auto max-w-6xl">
      <h2 v-reveal class="max-w-3xl font-display text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold leading-[0.95]">
        Why partners <span class="gradient-text">choose Arivu.</span>
      </h2>
      <dl class="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        <div v-for="(r, i) in reasons" :key="r.t" v-reveal="i * 70" class="border-t border-ink/10 pt-5">
          <dt class="font-display text-xl font-bold">{{ r.t }}</dt>
          <dd class="mt-2 text-ink/65">{{ r.d }}</dd>
        </div>
      </dl>
    </div>
  </section>

  <section class="relative px-5 pb-20 pt-6 sm:pb-28">
    <div v-reveal class="mx-auto max-w-6xl rounded-[2.5rem] bg-ink px-6 py-16 text-center text-white sm:px-14">
      <h2 class="font-display text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold leading-[0.95]">Let's talk about <span class="gradient-text">working together.</span></h2>
      <p class="mx-auto mt-5 max-w-xl text-white/65">Tell us about your clients and what you do for them. We'll get back with the best way to work together.</p>
      <button type="button" class="btn btn-light mt-8" @click="openForm">Become a partner</button>
    </div>
  </section>

  <section
    v-if="formOpen"
    id="become-a-partner"
    ref="formSection"
    class="relative scroll-mt-24 px-5 pb-24 sm:pb-32"
    aria-label="Become a partner form"
  >
    <div class="mx-auto max-w-3xl">
      <div class="mb-4 flex justify-end">
        <button type="button" class="btn btn-ghost" @click="closeForm">Close</button>
      </div>
      <PartnerForm />
    </div>
  </section>
</template>
