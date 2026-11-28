import { computed, reactive, ref } from 'vue'
import {
  ADDONS,
  APP_PRICES,
  DEFAULT_LEARNING_TIER,
  LEARNING_TIERS,
  SEAT_PRICES,
  type AddonKey,
  type PricedAppKey,
  type Preset,
} from '../data/pricing'

/**
 * The price-builder state, kept in one shared place so PricingSection just renders it.
 */
export const annual = ref(false)
export const seats = reactive({ admin: 1, standard: 4, portal: 10 })
export const picked = reactive<Record<PricedAppKey, boolean>>({
  helpdesk: true,
  sales: true,
  audit: false,
  inventory: false,
  fieldsales: false,
  marketing: false,
})
/** How many people each app is assigned to. null = everyone (all Admin + Standard seats). */
export const assigned = reactive<Record<PricedAppKey, number | null>>({
  helpdesk: null,
  sales: null,
  audit: null,
  inventory: null,
  fieldsales: null,
  marketing: null,
})
export const addons = reactive<Record<AddonKey, boolean>>({
  stockroom: false,
  liveagent: false,
  customfields: false,
  custombuilder: false,
  storageguard: false,
})
export const learningOn = ref(false)
export const tier = ref<number>(DEFAULT_LEARNING_TIER)

/** Admin + Standard seats: the people an app can be assigned to. Portal seats don't count. */
export const headcount = computed(() => seats.admin + seats.standard)

/** Users an app is billed for: everyone unless narrowed, never more than the headcount. */
export const appUsers = (k: PricedAppKey) => Math.min(assigned[k] ?? headcount.value, headcount.value)

/** Bumped whenever something outside the pricing section changes the plan; the section flashes. */
export const planFlash = ref(0)

const appKeys = Object.keys(APP_PRICES) as PricedAppKey[]

/** Monthly total in ₹, excluding GST. */
export const monthly = computed(() => {
  let sum = seats.admin * SEAT_PRICES.admin + seats.standard * SEAT_PRICES.standard + seats.portal * SEAT_PRICES.portal
  for (const k of appKeys) if (picked[k]) sum += appUsers(k) * APP_PRICES[k]
  for (const a of ADDONS) if (addons[a.key]) sum += a.price
  if (learningOn.value) sum += LEARNING_TIERS[tier.value].price
  return sum
})

/** Replace the whole plan with a preset. */
export function applyPreset(p: Preset) {
  Object.assign(seats, p.seats)
  for (const k of appKeys) {
    picked[k] = p.apps.includes(k)
    assigned[k] = null
  }
  for (const a of ADDONS) addons[a.key] = false
  learningOn.value = false
  tier.value = DEFAULT_LEARNING_TIER
  planFlash.value++
}

/** True while the builder still matches this preset exactly. */
export const matchesPreset = (p: Preset) =>
  seats.admin === p.seats.admin &&
  seats.standard === p.seats.standard &&
  seats.portal === p.seats.portal &&
  !learningOn.value &&
  ADDONS.every((a) => !addons[a.key]) &&
  appKeys.every((k) => picked[k] === p.apps.includes(k) && assigned[k] === null)
