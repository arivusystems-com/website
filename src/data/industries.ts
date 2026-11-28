import type { AppKey } from './apps'
import { APP_PRICES } from './pricing'

/**
 * Per-industry copy for the Solutions pages (/solutions and /solutions/:industry).
 *
 * DRAFT COPY. Every step and capability maps to something that exists in `appDetails.ts`
 * (pipelines, quotes with public links, SLAs, email-to-case, offline audits, stock ledger,
 * webforms, portal, learning). The "today" side of each `replaces` row is written from how
 * businesses in the industry commonly work, not from customer research. Have each industry
 * owner review before launch.
 *
 * `proof` is deliberately empty everywhere. Fill it only with a real, approved customer
 * quote; the page shows the block only when it exists.
 */
export interface Industry {
  /** the URL slug: /solutions/:key */
  key: string
  name: string
  /** accent for pills, checks and steppers */
  color: string
  /** one-line promise, used on the picker cards */
  headline: string
  /** short paragraph under the headline */
  body: string
  /** the hero of the industry page */
  hero: { title: string; accent: string; lede: string }
  points: string[]
  apps: AppKey[]
  /** one day (or one journey), step by step, each step handled by one app */
  flowTitle: string
  flow: { app: AppKey; label: string; note?: string }[]
  /** what the team does today, and what replaces it */
  replaces: { today: string; app: AppKey; now: string }[]
  /** a real, approved customer quote. Leave out until there is one. */
  proof?: { quote: string; name: string; role: string; company: string }
}

export const INDUSTRIES: Industry[] = [
  {
    key: 'retail',
    name: 'Retail',
    color: '#4f46e5',
    headline: 'Run every store and channel from one connected system.',
    body: 'From stock to sales to customer support, one platform to manage operations, track performance and keep every location consistent.',
    hero: {
      title: 'Every store.',
      accent: 'One customer record.',
      lede: 'Stock, sales and support for every location on one platform, so what happens at one counter is known at every other.',
    },
    points: [
      'Stock by location, lot and serial',
      'Sales pipeline, quotes and orders',
      'Store and field audits that work offline',
      'Customer support tied to purchase history',
    ],
    apps: ['sales', 'inventory', 'helpdesk', 'audit', 'marketing'],
    flowTitle: 'A day across the stores',
    flow: [
      { app: 'marketing', label: 'Campaign goes out', note: 'To an audience segment' },
      { app: 'sales', label: 'Order is taken', note: 'Deal to quote to sales order' },
      { app: 'inventory', label: 'Stock is reserved', note: 'Against that order' },
      { app: 'inventory', label: 'Delivery note sent', note: 'Returns handled too' },
      { app: 'helpdesk', label: 'A query becomes a case', note: 'With the order in view' },
    ],
    replaces: [
      { today: 'A stock spreadsheet for each store', app: 'inventory', now: 'One stock ledger across every location' },
      { today: 'Order notes in chats and notebooks', app: 'sales', now: 'Deals, quotes and orders in one pipeline' },
      { today: 'Customer queries in a shared inbox', app: 'helpdesk', now: 'Email becomes a case with an owner and a clock' },
      { today: 'Store visits on paper checklists', app: 'audit', now: 'Offline audits with survey forms' },
    ],
  },
  {
    key: 'real-estate',
    name: 'Real estate',
    color: '#ff9f1c',
    headline: 'Every enquiry, site visit and booking in one place.',
    body: 'Capture leads from your website, schedule visits, and carry each buyer from first enquiry to signed deal without losing the thread.',
    hero: {
      title: 'From first enquiry',
      accent: 'to signed deal.',
      lede: 'Web leads, site visits, quotes and payments on one record, so no buyer slips through between calls.',
    },
    points: [
      'Web-form leads straight into the pipeline',
      'Appointment booking for site visits',
      'Quotes with a public acceptance link',
      'Invoices with a public pay link',
    ],
    apps: ['sales', 'marketing', 'portal'],
    flowTitle: 'Enquiry to booking',
    flow: [
      { app: 'marketing', label: 'Webform lead captured', note: 'Straight into the record' },
      { app: 'sales', label: 'Lead enters the pipeline' },
      { app: 'sales', label: 'Site visit booked', note: 'Appointment booking' },
      { app: 'sales', label: 'Quote shared', note: 'Public acceptance link' },
      { app: 'portal', label: 'Buyer pays online', note: 'From their portal' },
    ],
    replaces: [
      { today: 'Leads copied from forms into a sheet', app: 'marketing', now: 'Webforms feed the customer record directly' },
      { today: 'Site visits kept in a diary', app: 'sales', now: 'Appointment booking and follow-ups on the deal' },
      { today: 'Quotes sent as PDFs and chased by phone', app: 'sales', now: 'A quote with a public acceptance link' },
      { today: 'Payment reminders over calls', app: 'portal', now: 'Invoices with a pay link, status in the portal' },
    ],
  },
  {
    key: 'education',
    name: 'Education',
    color: '#ff6b35',
    headline: 'From admissions to learning on a single record.',
    body: 'Run enquiries, support and training together, so a student or parent is one person across every touchpoint.',
    hero: {
      title: 'From admission',
      accent: 'to the classroom.',
      lede: 'Enquiries, fees, support and learning on a single record, so a parent or student is one person everywhere.',
    },
    points: [
      'Enquiry-to-admission pipeline',
      'Learning Academy for external learners',
      'Parent and student support cases',
      'Fees and receipts in the portal',
    ],
    apps: ['learning', 'sales', 'helpdesk', 'portal'],
    flowTitle: 'Enquiry to classroom',
    flow: [
      { app: 'sales', label: 'Enquiry lands', note: 'Admissions pipeline' },
      { app: 'sales', label: 'Admission confirmed', note: 'Invoice with a pay link' },
      { app: 'portal', label: 'Parent pays online' },
      { app: 'learning', label: 'Student joins the Academy', note: 'One identity' },
      { app: 'helpdesk', label: 'A question becomes a case', note: 'Owned and timed' },
    ],
    replaces: [
      { today: 'An enquiry register and loose follow-ups', app: 'sales', now: 'An admissions pipeline with stages' },
      { today: 'Fee reminders by phone', app: 'portal', now: 'Invoices with a pay link, receipts in the portal' },
      { today: 'Parent questions over calls and messages', app: 'helpdesk', now: 'Every question becomes a case with an owner' },
      { today: 'A separate tool for training', app: 'learning', now: 'A Learning Academy on the same login' },
    ],
  },
  {
    key: 'healthcare',
    name: 'Healthcare',
    color: '#00b894',
    headline: 'Appointments, follow-ups and supplies, coordinated.',
    body: 'Keep front-desk bookings, patient queries and clinical stock in sync, with clear ownership on every request.',
    hero: {
      title: 'Appointments, supplies',
      accent: 'and follow-ups, in step.',
      lede: 'Front desk, patient queries and clinical stock on one record, with clear ownership on every request.',
    },
    points: [
      'Appointment booking at the front desk',
      'Case-based queries with response targets',
      'Supplies tracked by lot and location',
      'Patients see their own cases and invoices',
    ],
    apps: ['sales', 'helpdesk', 'inventory', 'portal'],
    flowTitle: 'A clinic day',
    flow: [
      { app: 'sales', label: 'Appointment booked', note: 'Front desk' },
      { app: 'helpdesk', label: 'Patient query arrives', note: 'Email becomes a case' },
      { app: 'helpdesk', label: 'SLA clock runs', note: 'Business hours built in' },
      { app: 'inventory', label: 'Supplies drawn down', note: 'By lot and location' },
      { app: 'portal', label: 'Patient checks status', note: 'And pays the invoice' },
    ],
    replaces: [
      { today: 'An appointment diary at the desk', app: 'sales', now: 'Appointment booking on the patient record' },
      { today: 'Patient queries by phone and email', app: 'helpdesk', now: 'Cases with owners and response targets' },
      { today: 'Supplies counted by hand', app: 'inventory', now: 'A stock ledger with lots and locations' },
      { today: 'Paper bills and receipts', app: 'portal', now: 'Invoices patients can see and pay online' },
    ],
  },
  {
    key: 'it-services',
    name: 'IT & services',
    color: '#2f7bff',
    headline: 'Win it, deliver it, support it, bill it.',
    body: 'One flow from the first proposal to the support ticket and the invoice, with clients able to check status themselves.',
    hero: {
      title: 'Win it, deliver it,',
      accent: 'support it, bill it.',
      lede: 'One flow from proposal to support ticket to invoice, with clients checking status themselves.',
    },
    points: [
      'Pipeline to quote to invoice',
      'Helpdesk with SLAs for client support',
      'Email-to-case for every inbound request',
      'Client portal for cases, quotes and invoices',
    ],
    apps: ['sales', 'helpdesk', 'portal'],
    flowTitle: 'Proposal to support',
    flow: [
      { app: 'sales', label: 'Deal won', note: 'Quote accepted online' },
      { app: 'sales', label: 'Invoice sent', note: 'Public pay link' },
      { app: 'portal', label: 'Client signs in', note: 'Sees quotes and invoices' },
      { app: 'helpdesk', label: 'Client raises a case', note: 'Or emails it in' },
      { app: 'helpdesk', label: 'Resolved inside the SLA' },
    ],
    replaces: [
      { today: 'Proposals as documents in email threads', app: 'sales', now: 'A quote the client accepts from a link' },
      { today: 'Invoices raised elsewhere and chased by hand', app: 'sales', now: 'An invoice with a public pay link' },
      { today: 'Support requests in a shared inbox', app: 'helpdesk', now: 'Email-to-case with SLA clocks' },
      { today: '"Any update?" emails from clients', app: 'portal', now: 'A portal where clients see their own status' },
    ],
  },
  {
    key: 'professional-services',
    name: 'Professional services',
    color: '#ff4d8d',
    headline: 'Proposals, clients and billing without the busywork.',
    body: 'Send proposals, keep every client conversation on one record, and get paid faster with built-in payment links.',
    hero: {
      title: 'Proposals out.',
      accent: 'Payments in, faster.',
      lede: 'Send proposals, keep every client conversation on one record and get paid through built-in payment links.',
    },
    points: [
      'Quotes with a public acceptance link',
      'Client portal for quotes and invoices',
      'Invoices with a public pay link',
      'Campaigns to keep past clients warm',
    ],
    apps: ['sales', 'portal', 'marketing'],
    flowTitle: 'Lead to paid',
    flow: [
      { app: 'marketing', label: 'Lead arrives', note: 'Webform on your site' },
      { app: 'sales', label: 'Proposal sent', note: 'Quote with acceptance link' },
      { app: 'sales', label: 'Invoice issued', note: 'Public pay link' },
      { app: 'portal', label: 'Client pays online' },
      { app: 'marketing', label: 'Follow-up campaign', note: 'Preferences honored' },
    ],
    replaces: [
      { today: 'Website enquiries landing in one inbox', app: 'marketing', now: 'Webforms that feed the customer record' },
      { today: 'Proposals sent as attachments', app: 'sales', now: 'A quote with a public acceptance link' },
      { today: 'Invoices chased by hand', app: 'sales', now: 'A pay link on every invoice' },
      { today: 'Status updates by email', app: 'portal', now: 'A client portal with quotes and invoices' },
    ],
  },
]

export const industryByKey = (k: string) => INDUSTRIES.find((i) => i.key === k)

/**
 * Query for /pricing so the builder opens with this industry's apps switched on.
 * Portal is a seat type rather than a priced app, so only priced apps and Learning go in.
 */
export const planQuery = (d: Industry) => ({
  apps: d.apps.filter((k) => k in APP_PRICES || k === 'learning').join(','),
  for: d.key,
})
