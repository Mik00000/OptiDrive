import { LegalPage } from '@/components/LegalPage';

const SECTIONS = [
  {
    title: '1. Introduction and Scope',
    content: 'OptiDrive ("we", "us", or "our") respects your privacy and is committed to protecting your personal data and uploaded media assets. This Privacy Policy explains how we collect, process, share, and protect your information when you register for an account, access our dashboard, or utilize our global image optimization APIs and content delivery networks (CDN).'
  },
  {
    title: '2. Information We Collect',
    content: 'We collect several types of information to provide high-performance asset delivery services:\n\n• Account Credentials: Name, email address, password hashes, and profile avatars.\n• Billing & Payment Data: Payment methods and subscription histories processed securely via Stripe. We do not store full credit card details on our servers.\n• Media Files & Assets: Images, vectors, and other files uploaded to our cloud buckets. For "Bring Your Own Storage" (BYOS) accounts, we do not store master assets but temporarily cache processed assets.\n• Technical Metadata: File sizes, mime-types, optimization rates, original file names, image dimensions, and URL paths.\n• API & Client Logs: Request IP addresses, HTTP headers, request paths, API keys used, bandwidth consumption, and response statuses.'
  },
  {
    title: '3. Legal Basis for Processing (GDPR/CCPA)',
    content: 'If you reside in the European Economic Area (EEA) or California, our processing of your data is grounded on: (a) Performance of a contract to deliver our optimization services; (b) Compliance with legal obligations (e.g. tax laws); and (c) Our legitimate business interests, including service security, prevention of API key abuse, and performance analytics.'
  },
  {
    title: '4. Data Retention and Deletion Policy',
    content: 'We adhere to strict data minimization guidelines:\n\n• Account Data: Maintained as long as your account remains active. Upon workspace deletion, account details are purged within 30 days.\n• Master Media Files: Retained until you trigger a deletion via our API or Dashboard. Once deleted, files stay in the trash for the retention period of your plan (7, 30 or 90 days) and are then erased from storage.\n• CDN Cache: Optimized copies cached by the CDN expire based on their cache headers.\n• Access Logs: Security and performance logs are rotated and deleted automatically after 90 days.'
  },
  {
    title: '5. Security of Your Credentials & Data',
    content: 'All traffic to our API gateways and control panels is encrypted using TLS (HTTPS). S3 credentials for BYOS configurations are never returned to the browser after they are saved, except for the access key ID. Developer API keys are stored in hashed formats to prevent unauthorized read access.'
  },
  {
    title: '6. Sharing & Third-Party Processors',
    content: 'We do not sell, rent, or trade your personal data or uploaded media assets. We only share information with trusted sub-processors necessary to run the platform:\n\n• Infrastructure Providers: Cloud hosting and object storage providers (e.g., AWS, Neon, Vercel).\n• Payment Gateways: Stripe, for billing and processing subscriptions.\n• Communication Tools: Email delivery servers (e.g., Resend, Nodemailer) for system warnings and transaction updates.'
  },
  {
    title: '7. Your Rights and Choices',
    content: 'Depending on your location, you hold legal rights regarding your information: the right to access the personal data we hold about you, request corrections, request deletion, limit processing, or request a portable copy of your account profile. To exercise these rights, please contact our support desk at troutundefined5894@gmail.com.'
  }
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      lead="How OptiDrive collects, processes and stores data."
      updated="July 9, 2026"
      sections={SECTIONS}
    />
  );
}
