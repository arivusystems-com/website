<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import PageHero from '../components/PageHero.vue'
import { CONTACT_EMAIL, TRIAL_URL } from '../data/apps'
import { TRIAL_DAYS } from '../data/pricing'

/**
 * The site is static, so the form is forwarded to the inbox by FormSubmit (formsubmit.co).
 * The first submission ever sent makes FormSubmit email CONTACT_EMAIL a one-time activation
 * link; until someone clicks it, messages are held and not delivered.
 */
const ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`

type Status = 'idle' | 'sending' | 'sent' | 'error'
const status = ref<Status>('idle')

const empty = () => ({ firstName: '', lastName: '', email: '', phone: '', message: '', website: '' })
const form = reactive(empty())
const sentTo = ref('')

const fullName = computed(() => `${form.firstName} ${form.lastName}`.trim())

async function submit() {
  if (status.value === 'sending') return
  // `website` is a honeypot: people never see it, bots fill it. Pretend it worked.
  if (form.website) {
    status.value = 'sent'
    return
  }
  status.value = 'sending'
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        'First name': form.firstName.trim(),
        'Last name': form.lastName.trim(),
        // FormSubmit uses a field called "email" as the Reply-To address
        email: form.email.trim(),
        Phone: form.phone.trim() || '(not given)',
        Message: form.message.trim(),
        _subject: `Arivu website enquiry from ${fullName.value}`,
        _template: 'table',
        _captcha: 'false',
      }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok || String(data?.success) !== 'true') throw new Error('rejected')
    sentTo.value = form.email.trim()
    Object.assign(form, empty())
    status.value = 'sent'
  } catch {
    status.value = 'error'
  }
}

const input =
  'mt-2 block w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base text-ink placeholder:text-ink/40 transition focus:border-sales focus:outline-none focus:ring-4 focus:ring-sales/15'
const label = 'block text-sm font-semibold text-ink/80'
</script>

<template>
  <PageHero
    eyebrow="Contact"
    title="Let's talk."
    accent="Tell us what you need."
    lede="Questions about plans, partnering, or setting Arivu up for your team? Send us a message and we'll reply in under an hour."
  />

  <section class="relative px-5 pb-24 pt-8 sm:pb-32">
    <div class="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <!-- form -->
      <div v-reveal class="rounded-[2rem] border border-ink/10 bg-white p-6 sm:p-10">
        <div v-if="status === 'sent'" role="status" class="py-8 text-center sm:py-14">
          <span class="mx-auto grid size-16 place-items-center rounded-full bg-helpdesk text-white" style="animation: pop 0.5s both">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
          </span>
          <h2 class="mt-6 font-display text-3xl font-extrabold">Message sent.</h2>
          <p class="mx-auto mt-3 max-w-md text-ink/70">
            Thanks for reaching out<template v-if="sentTo">. We'll reply to <b class="text-ink">{{ sentTo }}</b></template>
            in under an hour.
          </p>
          <button class="btn btn-ghost mt-8" @click="status = 'idle'">Send another message</button>
        </div>

        <form v-else class="grid gap-5 sm:grid-cols-2" @submit.prevent="submit">
          <div>
            <label for="firstName" :class="label">First name</label>
            <input id="firstName" v-model="form.firstName" :class="input" type="text" name="firstName" autocomplete="given-name" required maxlength="60" />
          </div>
          <div>
            <label for="lastName" :class="label">Last name</label>
            <input id="lastName" v-model="form.lastName" :class="input" type="text" name="lastName" autocomplete="family-name" required maxlength="60" />
          </div>
          <div>
            <label for="email" :class="label">Email</label>
            <input id="email" v-model="form.email" :class="input" type="email" name="email" autocomplete="email" placeholder="you@company.com" required maxlength="120" />
          </div>
          <div>
            <label for="phone" :class="label">Phone <span class="font-normal text-ink/55">(optional)</span></label>
            <input
              id="phone"
              v-model="form.phone"
              :class="input"
              type="tel"
              name="phone"
              autocomplete="tel"
              inputmode="tel"
              placeholder="+91 98765 43210"
              pattern="[0-9+()\-\s]{7,20}"
              title="Digits, spaces, + ( ) and - only"
              maxlength="20"
            />
          </div>
          <div class="sm:col-span-2">
            <label for="message" :class="label">Message</label>
            <textarea
              id="message"
              v-model="form.message"
              :class="input"
              name="message"
              rows="6"
              required
              maxlength="3000"
              placeholder="Tell us about your team, the apps you're considering, or how we can help."
            />
          </div>

          <!-- honeypot: hidden from people and screen readers -->
          <div style="position: absolute; left: -9999px; top: auto; width: 1px; height: 1px; overflow: hidden" aria-hidden="true">
            <label for="website">Website</label>
            <input id="website" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" />
          </div>

          <div class="sm:col-span-2">
            <p v-if="status === 'error'" role="alert" class="mb-4 rounded-xl border border-marketing/30 bg-marketing/5 px-4 py-3 text-sm text-ink/80">
              Sorry, that didn't go through. Please try again, or email us directly at
              <a :href="`mailto:${CONTACT_EMAIL}`" class="font-semibold text-sales underline">{{ CONTACT_EMAIL }}</a>.
            </p>
            <div class="flex flex-wrap items-center gap-4">
              <button type="submit" class="btn btn-primary disabled:cursor-wait disabled:opacity-70" :disabled="status === 'sending'">
                {{ status === 'sending' ? 'Sending…' : 'Send message' }}
              </button>
              <p class="text-sm text-ink/60">We reply in under an hour. We'll only use your details to reply to you.</p>
            </div>
          </div>
        </form>
      </div>

      <!-- side -->
      <aside class="space-y-4">
        <div v-reveal="100" class="rounded-[2rem] border border-ink/10 bg-white p-6">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-mute">Email</p>
          <a :href="`mailto:${CONTACT_EMAIL}`" class="mt-2 block break-all font-display text-xl font-bold text-ink transition hover:text-sales">{{ CONTACT_EMAIL }}</a>
          <p class="mt-2 text-sm text-ink/65">Prefer your own mail app? Write to us directly.</p>
        </div>
        <div v-reveal="180" class="rounded-[2rem] bg-ink p-6 text-white">
          <p class="font-display text-xl font-bold">Rather just try it?</p>
          <p class="mt-2 text-sm text-white/70">Start a {{ TRIAL_DAYS }}-day free trial and see Arivu on your own data.</p>
          <a :href="TRIAL_URL" class="btn btn-light mt-5 w-full justify-center">Start free trial</a>
        </div>
        <div v-reveal="260" class="rounded-[2rem] border border-ink/10 bg-white p-6 text-sm text-ink/70">
          <p>
            Looking for an answer now? Try the
            <RouterLink to="/help" class="font-semibold text-sales hover:underline">help center</RouterLink>
            or see the <RouterLink to="/pricing" class="font-semibold text-sales hover:underline">pricing</RouterLink>.
          </p>
        </div>
      </aside>
    </div>
  </section>
</template>
