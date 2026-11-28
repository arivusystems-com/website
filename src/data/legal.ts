export interface LegalSection {
  heading: string
  /** paragraph(s) shown under the heading */
  body?: string[]
  /** bullet list shown after the paragraph(s) */
  items?: string[]
}

export interface LegalDoc {
  title: string
  updated: string
  sections: LegalSection[]
}

/** Copied word for word from the live pages at arivusystems.com/privacy and /terms. */
export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  updated: 'July 6, 2026',
  sections: [
    {
      heading: 'Overview',
      body: [
        'Arivu Systems (“Arivu,” “we,” “us,” or “our”) provides a process-first platform and connected business applications. This Privacy Policy explains how we collect, use, disclose, and safeguard information when you visit our website or use our services.',
      ],
    },
    {
      heading: 'Information we collect',
      body: ['We may collect information in the following ways:'],
      items: [
        'Account and contact information such as your name, email address, company name, and billing details when you register, request a demo, or subscribe to updates.',
        'Usage information such as pages visited, features used, device type, browser, IP address, and approximate location derived from IP.',
        'Communications including messages you send us through forms, email, or support channels.',
        'Cookies and similar technologies to operate the site, remember preferences, and understand how visitors use our services.',
      ],
    },
    {
      heading: 'How we use information',
      body: ['We use the information we collect to:'],
      items: [
        'Provide, maintain, and improve our website and platform',
        'Respond to inquiries, demos, and support requests',
        'Send service-related notices and, where permitted, marketing communications',
        'Monitor usage, troubleshoot issues, and protect against fraud or abuse',
        'Comply with legal obligations and enforce our terms',
      ],
    },
    {
      heading: 'How we share information',
      body: [
        'We do not sell your personal information. We may share information with service providers who help us operate our business (such as hosting, analytics, email, and payment processing), when required by law, or in connection with a merger, acquisition, or sale of assets. Providers are permitted to use information only to perform services on our behalf.',
      ],
    },
    {
      heading: 'Data retention',
      body: [
        'We retain information for as long as needed to provide our services, fulfill the purposes described in this policy, comply with legal obligations, resolve disputes, and enforce our agreements.',
      ],
    },
    {
      heading: 'Your choices',
      body: [
        'You may opt out of marketing emails by using the unsubscribe link in those messages. You may disable cookies through your browser settings, though some site features may not function properly. Depending on your location, you may have additional rights to access, correct, delete, or restrict processing of your personal information.',
      ],
    },
    {
      heading: 'Security',
      body: [
        'We use reasonable administrative, technical, and organizational measures designed to protect information. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.',
      ],
    },
    {
      heading: 'International transfers',
      body: [
        'If you access our services from outside the country where we operate, your information may be transferred to and processed in jurisdictions that may have different data protection laws.',
      ],
    },
    {
      heading: 'Children',
      body: ['Our services are not directed to children under 16, and we do not knowingly collect personal information from them.'],
    },
    {
      heading: 'Changes to this policy',
      body: [
        'We may update this Privacy Policy from time to time. We will post the revised policy on this page and update the “Last updated” date above.',
      ],
    },
    {
      heading: 'Contact us',
      body: ['If you have questions about this Privacy Policy or our data practices, contact us at privacy@arivusystems.com.'],
    },
  ],
}

export const TERMS: LegalDoc = {
  title: 'Terms of Service',
  updated: 'July 6, 2026',
  sections: [
    {
      heading: 'Agreement',
      body: [
        'These Terms of Service (“Terms”) govern your access to and use of the Arivu Systems website, platform, and related services (collectively, the “Services”). By accessing or using the Services, you agree to these Terms. If you are using the Services on behalf of an organization, you represent that you have authority to bind that organization.',
      ],
    },
    {
      heading: 'Use of the Services',
      body: ['You agree to use the Services only for lawful business purposes and not to:'],
      items: [
        'Violate applicable laws, regulations, or third-party rights',
        'Attempt to gain unauthorized access to systems, accounts, or data',
        'Interfere with or disrupt the integrity or performance of the Services',
        'Upload malicious code or use the Services to send spam or abusive content',
        'Reverse engineer or copy the Services except as permitted by law',
      ],
    },
    {
      heading: 'Accounts',
      body: [
        'You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Notify us promptly of any unauthorized use or security incident.',
      ],
    },
    {
      heading: 'Subscriptions and fees',
      body: [
        'Paid plans, if applicable, are billed according to the order form or pricing page you accept. Fees are non-refundable except where required by law or expressly stated in your agreement. We may change pricing for future billing periods with reasonable notice.',
      ],
    },
    {
      heading: 'Customer data',
      body: [
        'You retain ownership of data you submit to the Services (“Customer Data”). You grant Arivu a limited license to host, process, and display Customer Data solely to provide and improve the Services. You are responsible for obtaining any rights and consents needed to submit Customer Data.',
      ],
    },
    {
      heading: 'Intellectual property',
      body: [
        'Arivu and its licensors own the Services, including software, branding, documentation, and other materials. Except for the limited rights expressly granted to you, no rights are transferred under these Terms.',
      ],
    },
    {
      heading: 'Third-party services',
      body: [
        'The Services may integrate with or link to third-party products. Those services are governed by their own terms and privacy policies. Arivu is not responsible for third-party services.',
      ],
    },
    {
      heading: 'Disclaimer',
      body: [
        'THE SERVICES ARE PROVIDED “AS IS” AND “AS AVAILABLE.” TO THE MAXIMUM EXTENT PERMITTED BY LAW, ARIVU DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.',
      ],
    },
    {
      heading: 'Limitation of liability',
      body: [
        'TO THE MAXIMUM EXTENT PERMITTED BY LAW, ARIVU WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR FOR ANY LOSS OF PROFITS, REVENUE, DATA, OR GOODWILL. OUR TOTAL LIABILITY FOR ANY CLAIM ARISING OUT OF OR RELATING TO THE SERVICES WILL NOT EXCEED THE AMOUNTS PAID BY YOU TO ARIVU FOR THE SERVICES IN THE TWELVE (12) MONTHS BEFORE THE EVENT GIVING RISE TO THE CLAIM.',
      ],
    },
    {
      heading: 'Termination',
      body: [
        'You may stop using the Services at any time. We may suspend or terminate access if you materially breach these Terms or if required for legal, security, or operational reasons. Provisions that by their nature should survive termination will survive.',
      ],
    },
    {
      heading: 'Changes',
      body: [
        'We may modify these Terms from time to time. If we make material changes, we will provide notice by posting the updated Terms on this page and updating the “Last updated” date. Continued use of the Services after changes become effective constitutes acceptance.',
      ],
    },
    {
      heading: 'Governing law',
      body: [
        'These Terms are governed by the laws applicable in the jurisdiction where Arivu Systems is established, without regard to conflict-of-law principles. Disputes will be resolved in the courts of that jurisdiction, unless otherwise required by applicable law.',
      ],
    },
    {
      heading: 'Contact',
      body: ['Questions about these Terms may be sent to legal@arivusystems.com.'],
    },
  ],
}
