/**
 * Pricing, in INR per month, excluding GST. All figures are from the Arivu price list.
 *
 *   seats     — billed per user. Admin 999, Standard 699, Portal (external) 199.
 *               Every Admin is billed; Portal seats don't use an Admin or Standard seat.
 *   apps      — billed per ASSIGNED Admin or Standard user, not once per workspace.
 *   learning  — one shared pool of learner seats. Growth is the default SKU.
 *   add-ons   — flat monthly boosters.
 *   annual    — 10x monthly (about two months free).
 *   GST       — 18%.
 *   Nothing is bundled; seats and apps can be added or removed at any time.
 */
export const SEAT_PRICES = { admin: 999, standard: 699, portal: 199 } as const

/** Per assigned user, per month. */
export const APP_PRICES = {
  helpdesk: 249,
  sales: 299,
  audit: 299,
  inventory: 349,
  fieldsales: 399,
  marketing: 599,
} as const

export type PricedAppKey = keyof typeof APP_PRICES

/** Field Sales is priced but isn't one of the marketing-site apps, so its look lives here. */
export const FIELD_SALES = {
  key: 'fieldsales',
  name: 'Field Sales',
  blurb: 'For teams selling in the field.',
  color: '#0ea5e9',
  icon: 'M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
} as const

export const LEARNING_TIERS = [
  { name: 'Starter', learners: 50, price: 1999 },
  { name: 'Growth', learners: 200, price: 5999 },
  { name: 'Business', learners: 500, price: 11999 },
] as const
/** The Learning default SKU is Growth. */
export const DEFAULT_LEARNING_TIER = 1

/** Flat monthly add-ons. */
export const ADDONS = [
  { key: 'stockroom', name: 'Stockroom', price: 999 },
  { key: 'liveagent', name: 'Live Agent', price: 1499 },
  { key: 'customfields', name: 'Custom Fields', price: 499 },
  { key: 'custombuilder', name: 'Custom Builder', price: 999 },
  { key: 'storageguard', name: 'Storage Guard', price: 299 },
] as const
export type AddonKey = (typeof ADDONS)[number]['key']

/** Smallest possible plan: one Admin seat, no apps. Shown as "From" in the page hero. */
export const STARTING_PRICE = SEAT_PRICES.admin

export interface Preset {
  key: string
  label: string
  hint: string
  seats: { admin: number; standard: number; portal: number }
  apps: PricedAppKey[]
}

/** One-click starting points so a visitor never faces a blank builder. */
export const PRESETS: Preset[] = [
  { key: 'solo', label: 'Solo founder', hint: '1 person', seats: { admin: 1, standard: 0, portal: 0 }, apps: ['sales'] },
  { key: 'team', label: 'Small team', hint: '5 people', seats: { admin: 1, standard: 4, portal: 0 }, apps: ['sales', 'helpdesk'] },
  { key: 'field', label: 'Field operations', hint: '10 people', seats: { admin: 1, standard: 9, portal: 0 }, apps: ['audit', 'fieldsales'] },
  {
    key: 'growing',
    label: 'Growing business',
    hint: '20 people + customers',
    seats: { admin: 2, standard: 18, portal: 20 },
    apps: ['sales', 'helpdesk', 'marketing', 'inventory'],
  },
]

export const ANNUAL_MULTIPLIER = 10
export const GST_RATE = 0.18
export const TRIAL_DAYS = 14
export const FOUNDER_SPOTS = 100
export const FOUNDER_LOCK_MONTHS = 24
