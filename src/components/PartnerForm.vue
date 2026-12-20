<script setup lang="ts">
import { reactive, ref } from 'vue'
import CustomSelect from './CustomSelect.vue'
import { INDUSTRIES } from '../data/industries'

const PARTNERSHIP_EMAIL = 'partnership@arivusystems.com'

/**
 * Static site: FormSubmit forwards to PARTNERSHIP_EMAIL.
 * First-ever submit triggers a one-time activation email; until activated, messages are held.
 */
const ENDPOINT = `https://formsubmit.co/ajax/${PARTNERSHIP_EMAIL}`

const partnershipTypes = [
  'Implementation partner',
  'Referral partner',
  'Technology partner',
  'Other',
] as const

const industryOptions = [...INDUSTRIES.map((i) => i.name), 'Other']

const serviceOptions = [
  'Implementation & configuration',
  'Consulting & advisory',
  'Custom development',
  'Systems integration',
  'Training & enablement',
  'Reselling',
  'Managed support',
  'Other',
] as const

const countries = [
  'India',
  'United Arab Emirates',
  'Singapore',
  'United Kingdom',
  'United States',
  'Australia',
  'Canada',
  'Germany',
  'Netherlands',
  'Saudi Arabia',
  'South Africa',
  'Other',
] as const

/** Common personal / free mail hosts — not accepted as a business email. */
const FREE_EMAIL_HOSTS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'yahoo.co.uk',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'yandex.com',
  'mail.com',
  'gmx.com',
  'gmx.net',
  'rediffmail.com',
])

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const PHONE_CHARS_RE = /^[0-9+()\-\s]+$/

type Status = 'idle' | 'sending' | 'sent' | 'error'
const status = ref<Status>('idle')
const sentTo = ref('')

const empty = () => ({
  fullName: '',
  email: '',
  phone: '',
  companyName: '',
  companyWebsite: '',
  country: '',
  city: '',
  partnershipType: '',
  industries: [] as string[],
  services: [] as string[],
  interest: '',
  website: '', // honeypot
})

const form = reactive(empty())
const errors = reactive({ email: '', phone: '' })

function emailError(raw: string): string {
  const value = raw.trim()
  if (!value) return 'Enter a business email.'
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address.'
  const host = value.slice(value.lastIndexOf('@') + 1).toLowerCase()
  if (FREE_EMAIL_HOSTS.has(host)) return 'Use your company email, not a personal one.'
  return ''
}

function phoneError(raw: string): string {
  const value = raw.trim()
  if (!value) return 'Enter a contact number.'
  if (!PHONE_CHARS_RE.test(value)) return 'Use digits, spaces, and + ( ) - only.'
  const digits = value.replace(/\D/g, '')
  if (digits.length < 7) return 'Enter a phone number with at least 7 digits.'
  if (digits.length > 15) return 'Phone numbers can have at most 15 digits.'
  return ''
}

function validateEmail() {
  errors.email = emailError(form.email)
  return !errors.email
}

function validatePhone() {
  errors.phone = phoneError(form.phone)
  return !errors.phone
}

function validateContactFields() {
  const emailOk = validateEmail()
  const phoneOk = validatePhone()
  return emailOk && phoneOk
}

async function submit() {
  if (status.value === 'sending') return
  if (form.website) {
    status.value = 'sent'
    return
  }
  if (!form.industries.length || !form.services.length) return
  if (!validateContactFields()) {
    const focusId = errors.email ? 'partner-email' : 'partner-phone'
    document.getElementById(focusId)?.focus()
    return
  }

  status.value = 'sending'
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        'Full name': form.fullName.trim(),
        email: form.email.trim(),
        'Contact number': form.phone.trim(),
        'Company name': form.companyName.trim(),
        'Company website': form.companyWebsite.trim() || '(not given)',
        Country: form.country,
        City: form.city.trim(),
        'Partnership type': form.partnershipType,
        Industries: form.industries.join(', '),
        Services: form.services.join(', '),
        'Why partner with Arivu': form.interest.trim(),
        _subject: `Arivu partner enquiry from ${form.fullName.trim()}`,
        _template: 'table',
        _captcha: 'false',
      }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok || String(data?.success) !== 'true') throw new Error('rejected')
    sentTo.value = form.email.trim()
    Object.assign(form, empty())
    errors.email = ''
    errors.phone = ''
    status.value = 'sent'
  } catch {
    status.value = 'error'
  }
}

const input =
  'mt-2 block w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base text-ink placeholder:text-ink/40 transition focus:border-sales focus:outline-none focus:ring-4 focus:ring-sales/15'
const inputBad =
  '!border-marketing/50 focus:!border-marketing focus:!ring-marketing/15'
const label = 'block text-sm font-semibold text-ink/80'
const chip =
  'inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition select-none'
const fieldError = 'mt-1.5 text-sm text-marketing'
</script>

<template>
  <div class="rounded-[2rem] border border-ink/10 bg-white p-6 sm:p-10">
    <div v-if="status === 'sent'" role="status" class="py-8 text-center sm:py-14">
      <span class="mx-auto grid size-16 place-items-center rounded-full bg-helpdesk text-white" style="animation: pop 0.5s both">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
      </span>
      <h2 class="mt-6 font-display text-3xl font-extrabold">Application sent.</h2>
      <p class="mx-auto mt-3 max-w-md text-ink/70">
        Thanks for your interest<template v-if="sentTo">. We'll reply to <b class="text-ink">{{ sentTo }}</b></template>
        about the next step.
      </p>
      <button type="button" class="btn btn-ghost mt-8" @click="status = 'idle'">Submit another application</button>
    </div>

    <form v-else class="grid gap-5 sm:grid-cols-2" @submit.prevent="submit">
      <div class="sm:col-span-2">
        <h2 class="font-display text-2xl font-extrabold sm:text-3xl">Become a partner</h2>
        <p class="mt-2 text-ink/65">Tell us about your company and how you'd like to work with Arivu.</p>
      </div>

      <div>
        <label for="partner-fullName" :class="label">Full name</label>
        <input
          id="partner-fullName"
          v-model="form.fullName"
          :class="input"
          type="text"
          name="fullName"
          autocomplete="name"
          required
          maxlength="120"
        />
      </div>

      <div>
        <label for="partner-email" :class="label">Business email</label>
        <input
          id="partner-email"
          v-model="form.email"
          :class="[input, errors.email ? inputBad : '']"
          type="email"
          name="email"
          autocomplete="email"
          placeholder="you@company.com"
          required
          maxlength="120"
          :aria-invalid="errors.email ? 'true' : undefined"
          :aria-describedby="errors.email ? 'partner-email-error' : undefined"
          @blur="validateEmail"
          @input="errors.email && validateEmail()"
        />
        <p v-if="errors.email" id="partner-email-error" role="alert" :class="fieldError">{{ errors.email }}</p>
      </div>

      <div>
        <label for="partner-phone" :class="label">Contact number</label>
        <input
          id="partner-phone"
          v-model="form.phone"
          :class="[input, errors.phone ? inputBad : '']"
          type="tel"
          name="phone"
          autocomplete="tel"
          inputmode="tel"
          placeholder="+91 98765 43210"
          required
          maxlength="20"
          :aria-invalid="errors.phone ? 'true' : undefined"
          :aria-describedby="errors.phone ? 'partner-phone-error' : undefined"
          @blur="validatePhone"
          @input="errors.phone && validatePhone()"
        />
        <p v-if="errors.phone" id="partner-phone-error" role="alert" :class="fieldError">{{ errors.phone }}</p>
      </div>

      <div>
        <label for="partner-company" :class="label">Company name</label>
        <input
          id="partner-company"
          v-model="form.companyName"
          :class="input"
          type="text"
          name="companyName"
          autocomplete="organization"
          required
          maxlength="120"
        />
      </div>

      <div class="sm:col-span-2">
        <label for="partner-website" :class="label">Company website <span class="font-normal text-ink/55">(optional)</span></label>
        <input
          id="partner-website"
          v-model="form.companyWebsite"
          :class="input"
          type="url"
          name="companyWebsite"
          autocomplete="url"
          placeholder="https://"
          maxlength="200"
        />
      </div>

      <div>
        <label for="partner-country" :class="label">Country</label>
        <CustomSelect
          id="partner-country"
          v-model="form.country"
          name="country"
          :options="countries"
          placeholder="Select a country"
          searchable
          search-placeholder="Search countries"
          required
        />
      </div>

      <div>
        <label for="partner-city" :class="label">City</label>
        <input
          id="partner-city"
          v-model="form.city"
          :class="input"
          type="text"
          name="city"
          autocomplete="address-level2"
          required
          maxlength="80"
        />
      </div>

      <div class="sm:col-span-2">
        <label for="partner-type" :class="label">Type of partnership interested in</label>
        <CustomSelect
          id="partner-type"
          v-model="form.partnershipType"
          name="partnershipType"
          :options="partnershipTypes"
          placeholder="Select a type"
          required
        />
      </div>

      <fieldset class="sm:col-span-2">
        <legend :class="label">Which industries do you serve?</legend>
        <p class="mt-1 text-sm text-ink/55">Select all that apply.</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <label
            v-for="opt in industryOptions"
            :key="opt"
            :class="[
              chip,
              form.industries.includes(opt)
                ? 'border-sales/40 bg-sales/10 text-ink'
                : 'border-ink/15 bg-white text-ink/75 hover:border-ink/30',
            ]"
          >
            <input v-model="form.industries" type="checkbox" class="sr-only" :value="opt" />
            {{ opt }}
          </label>
        </div>
      </fieldset>

      <fieldset class="sm:col-span-2">
        <legend :class="label">What services does your company offer?</legend>
        <p class="mt-1 text-sm text-ink/55">Select all that apply.</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <label
            v-for="opt in serviceOptions"
            :key="opt"
            :class="[
              chip,
              form.services.includes(opt)
                ? 'border-sales/40 bg-sales/10 text-ink'
                : 'border-ink/15 bg-white text-ink/75 hover:border-ink/30',
            ]"
          >
            <input v-model="form.services" type="checkbox" class="sr-only" :value="opt" />
            {{ opt }}
          </label>
        </div>
      </fieldset>

      <div class="sm:col-span-2">
        <label for="partner-interest" :class="label">Why are you interested in partnering with Arivu?</label>
        <textarea
          id="partner-interest"
          v-model="form.interest"
          :class="input"
          name="interest"
          rows="5"
          required
          maxlength="3000"
          placeholder="Tell us about your clients, your focus, and how you'd like to work together."
        />
      </div>

      <!-- honeypot -->
      <div style="position: absolute; left: -9999px; top: auto; width: 1px; height: 1px; overflow: hidden" aria-hidden="true">
        <label for="partner-hp">Website</label>
        <input id="partner-hp" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" />
      </div>

      <div class="sm:col-span-2">
        <p v-if="status === 'error'" role="alert" class="mb-4 rounded-xl border border-marketing/30 bg-marketing/5 px-4 py-3 text-sm text-ink/80">
          Sorry, that didn't go through. Please try again, or email us directly at
          <a :href="`mailto:${PARTNERSHIP_EMAIL}`" class="font-semibold text-sales underline">{{ PARTNERSHIP_EMAIL }}</a>.
        </p>
        <p
          v-if="!form.industries.length || !form.services.length"
          class="mb-4 text-sm text-ink/55"
        >
          Choose at least one industry and one service before submitting.
        </p>
        <div class="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            class="btn btn-primary disabled:cursor-not-allowed disabled:opacity-70"
            :disabled="status === 'sending' || !form.industries.length || !form.services.length"
          >
            {{ status === 'sending' ? 'Sending…' : 'Submit application' }}
          </button>
          <p class="text-sm text-ink/60">We'll only use your details to follow up on this partnership enquiry.</p>
        </div>
      </div>
    </form>
  </div>
</template>
