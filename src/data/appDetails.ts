import type { AppKey } from './apps'

/**
 * Per-app copy for the Product page. Every claim here comes from the Arivu architecture doc.
 *
 * NOT covered (no source detail yet, so deliberately left out of the page):
 *   - "Field Sales" (listed in pricing, no feature detail)
 *   - "Projects" (registered app key, no feature detail)
 */
export interface AppDetail {
  key: AppKey
  /** short label above the headline */
  kicker: string
  headline: string
  summary: string
  /** the 3-4 things that matter most */
  capabilities: { title: string; text: string }[]
  /** an ordered path through the app, drawn as a stepper */
  flowTitle: string
  flow: { label: string; note?: string }[]
  /** the long tail, shown as chips */
  also?: string[]
  /** other Arivu pieces this app leans on */
  worksWith?: string[]
  /** only set where the price is confirmed */
  priceNote?: string
}

export const APP_DETAILS: AppDetail[] = [
  {
    key: 'sales',
    kicker: 'Sales · CRM',
    headline: 'From first lead to money in the bank, in one line.',
    summary:
      'Manage leads, contacts, companies and deals in one pipeline. A deal flows straight into a quote, an order, an invoice and a payment, with no re-keying between tools.',
    capabilities: [
      {
        title: 'Pipelines that match how you sell',
        text: 'Configurable pipelines and stages, with Open, Won and Lost tracking.',
      },
      {
        title: 'Deals that know who is involved',
        text: 'Each deal carries line items and links to multiple people and companies.',
      },
      {
        title: 'Quote to cash',
        text: 'Share a quote with a public acceptance link and send an invoice with a public pay link.',
      },
      {
        title: 'Clean data from day one',
        text: 'Duplicate prevention and CSV import keep the record trustworthy.',
      },
    ],
    flowTitle: 'One flow, five steps',
    flow: [
      { label: 'Deal', note: 'Line items, people, companies' },
      { label: 'Quote', note: 'Public acceptance link' },
      { label: 'Sales order' },
      { label: 'Invoice', note: 'Public pay link' },
      { label: 'Payment' },
    ],
    also: [
      'Tasks',
      'Events',
      'Appointment booking',
      'Product catalog',
      'Price books',
      'Goals and KPIs',
    ],
  },
  {
    key: 'helpdesk',
    kicker: 'Helpdesk',
    headline: 'Every customer issue owned, timed and closed.',
    summary:
      'A full agent desk for case management, with SLA clocks that run across modules and email that turns itself into cases.',
    capabilities: [
      {
        title: 'An agent desk built for volume',
        text: 'Case management with assignment rules and response templates.',
      },
      {
        title: 'SLAs that cross modules',
        text: 'Cross-module SLA policies and clocks, with business hours built in.',
      },
      {
        title: 'Email-to-case',
        text: 'An inbound mail pipeline turns customer emails into cases automatically.',
      },
      {
        title: 'Answers on file',
        text: 'A knowledge base of articles, searchable by agents and customers.',
      },
    ],
    flowTitle: 'From inbox to resolution',
    flow: [
      { label: 'Email arrives', note: 'Inbound mail pipeline' },
      { label: 'Case created' },
      { label: 'Assigned', note: 'Assignment rules' },
      { label: 'SLA clock runs' },
      { label: 'Resolved', note: 'Template reply, KB article' },
    ],
    worksWith: ['Live Chat', 'Customer Portal'],
  },
  {
    key: 'audit',
    kicker: 'Audit · Field execution',
    headline: 'Send people into the field. Get the truth back.',
    summary:
      'Assign audits and visits, run them through survey forms and keep a full timeline. It works on mobile, including where there is no signal.',
    capabilities: [
      {
        title: 'Assign and track',
        text: 'Assign audits and visits, and follow each one on a timeline.',
      },
      {
        title: 'Surveys that fit the job',
        text: 'Run every visit through a survey form.',
      },
      {
        title: 'Geo and beat aware',
        text: 'Events understand location and beats, so routes and visits line up.',
      },
      {
        title: 'Works offline',
        text: 'Offline sync on mobile means a dead zone never loses a visit.',
      },
    ],
    flowTitle: 'A visit, end to end',
    flow: [
      { label: 'Assign', note: 'Audit or visit' },
      { label: 'Go on site', note: 'Geo and beat aware' },
      { label: 'Fill the survey', note: 'Works offline' },
      { label: 'Sync', note: 'When back online' },
      { label: 'Timeline updated' },
    ],
    worksWith: ['Sales events', 'Sales forms'],
  },
  {
    key: 'inventory',
    kicker: 'Inventory',
    headline: 'Know exactly what you have, and where it went.',
    summary:
      'A stock ledger with locations, lots and serials, plus the purchasing and delivery paperwork around it. Fulfillment ties directly to Sales Orders.',
    capabilities: [
      {
        title: 'A real stock ledger',
        text: 'Locations, lots, serials, reservations, transfers, adjustments and counts.',
      },
      {
        title: 'Buy it in',
        text: 'Purchase orders and receipt notes for what arrives.',
      },
      {
        title: 'Send it out',
        text: 'Delivery notes and returns, tied directly to Sales Orders.',
      },
      {
        title: 'Tax done once',
        text: 'A shared tax engine, including GST, used across the platform.',
      },
    ],
    flowTitle: 'Stock, in and out',
    flow: [
      { label: 'Purchase order' },
      { label: 'Receipt note' },
      { label: 'Stock ledger', note: 'Lots, serials, locations' },
      { label: 'Reserved', note: 'Against a sales order' },
      { label: 'Delivery note', note: 'Returns handled too' },
    ],
    worksWith: ['Sales orders', 'Tax engine (GST)'],
  },
  {
    key: 'marketing',
    kicker: 'Marketing',
    headline: 'Reach the right people, and respect their choices.',
    summary:
      'Email campaigns built on audiences and segments, with subscription preferences and suppression lists keeping every send compliant.',
    capabilities: [
      {
        title: 'Campaigns with real audiences',
        text: 'Email campaigns driven by audiences, segments and reusable assets.',
      },
      {
        title: 'Consent built in',
        text: 'Subscription preferences and suppression lists.',
      },
      {
        title: 'Capture leads anywhere',
        text: 'Lead-capture webforms feed straight into the customer record.',
      },
      {
        title: 'Publish on your terms',
        text: 'A headless blog, so content shows up wherever your site lives.',
      },
    ],
    flowTitle: 'Audience to results',
    flow: [
      { label: 'Audience', note: 'Segments' },
      { label: 'Campaign', note: 'Reusable assets' },
      { label: 'Queue-based send' },
      { label: 'Preferences honored', note: 'Suppression lists' },
      { label: 'Dashboard and reports' },
    ],
    also: ['Webforms', 'Headless blog', 'Reusable assets', 'Reports'],
  },
  {
    key: 'portal',
    kicker: 'Portal',
    headline: 'A front door your customers will actually use.',
    summary:
      'A self-service space for customers and stakeholders, kept separate from the staff CRM so people see only what is theirs.',
    capabilities: [
      {
        title: 'See their own cases',
        text: 'Customers track their cases without emailing to ask.',
      },
      {
        title: 'Quotes and invoices',
        text: 'Customers see their quotes and invoices in one place.',
      },
      {
        title: 'Pay online',
        text: 'Settle invoices without leaving the portal.',
      },
      {
        title: 'Help themselves',
        text: 'Browse the knowledge base before opening a case.',
      },
    ],
    flowTitle: 'What a customer can do',
    flow: [
      { label: 'Sign in' },
      { label: 'View cases' },
      { label: 'Review quotes' },
      { label: 'Pay invoices', note: 'Online' },
      { label: 'Browse the knowledge base' },
    ],
    worksWith: ['Helpdesk', 'Sales'],
  },
  {
    key: 'learning',
    kicker: 'Learning',
    headline: 'Train your team and your learners from one place.',
    summary:
      'A learning management app with two surfaces: an internal Learning App for your team and an external Academy for learners. One identity covers both, with separate access control.',
    capabilities: [
      {
        title: 'Internal Learning App',
        text: 'Train your own staff at /learning.',
      },
      {
        title: 'External Learning Academy',
        text: 'Give outside learners their own space at /academy.',
      },
      {
        title: 'One identity',
        text: 'The same login works across both surfaces.',
      },
      {
        title: 'Separate access control',
        text: 'Staff and learners get different permissions.',
      },
    ],
    flowTitle: 'Two surfaces, one identity',
    flow: [
      { label: 'One identity' },
      { label: 'Learning App', note: 'Internal · /learning' },
      { label: 'Learning Academy', note: 'External · /academy' },
    ],
    priceNote: 'Priced by learner seats: ₹1,999 for 50, ₹5,999 for 200, ₹11,999 for 500 learners per month.',
  },
]
