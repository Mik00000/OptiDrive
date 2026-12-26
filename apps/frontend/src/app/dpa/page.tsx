import { LegalPage } from '@/components/LegalPage';

const SECTIONS = [
  {
    title: '1. Purpose and Scope',
    content: 'This Data Processing Agreement ("DPA") governs the processing of personal data by OptiDrive on behalf of the customer ("Controller") in connection with the image optimization and content delivery services defined in the Terms of Service. This DPA forms an integral part of the service agreement between both parties and is designed to ensure compliance with Article 28 of the GDPR, CCPA, and equivalent global privacy laws.'
  },
  {
    title: '2. Details of the Processing Operations',
    content: '• Categories of Data Subjects: Users, customers, website visitors, and employees of the Controller whose media assets are processed or delivered via OptiDrive.\n• Types of Personal Data: Uploaded media assets containing human likenesses, user profiles, image metadata, request IP addresses, geolocations, and referring URLs.\n• Nature and Purpose: Automated real-time image compression, resizing, transformation, caching, and CDN asset delivery.\n• Duration: The duration of processing corresponds to the lifespan of the Controller\'s workspace registration.'
  },
  {
    title: '3. Obligations of the Processor (OptiDrive)',
    content: 'OptiDrive hereby covenants and agrees to:\n\n• Process Personal Data only on documented instructions from the Controller, including with respect to transfers of personal data to a third country.\n• Ensure that personnel authorized to process the personal data have committed themselves to strict confidentiality or are under an appropriate statutory obligation of confidentiality.\n• Implement and maintain appropriate technical and organizational security measures (defined in Section 4) to ensure a level of security appropriate to the risk.'
  },
  {
    title: '4. Technical and Organizational Security Measures',
    content: 'OptiDrive maintains the following measures:\n\n• Encryption in Transit: API and dashboard traffic is served over HTTPS.\n• Credentials: Passwords and API keys are stored as hashes.\n• Access Control: Workspace data is available only to its members, according to their role.\n• Activity Log: Changes to workspace files and settings are recorded.'
  },
  {
    title: '5. Sub-processors',
    content: 'The Controller grants a general authorization to OptiDrive to engage third-party sub-processors (such as Stripe for payments, AWS/Vercel for CDN, and Neon for database hosting). We will maintain an up-to-date list of sub-processors on our website and notify the Controller of any intended changes at least 14 days in advance, giving the Controller the opportunity to object to such changes.'
  },
  {
    title: '6. Personal Data Breach Notification',
    content: 'In the event of a confirmed security incident resulting in the accidental or unlawful destruction, loss, alteration, unauthorized disclosure of, or access to personal data processed by us, OptiDrive will notify the Controller without undue delay, and in any event within 72 hours of becoming aware of the breach.'
  },
  {
    title: '7. Assistance and Audits',
    content: 'OptiDrive will assist the Controller in fulfilling its obligations to respond to data subjects\' requests to exercise their rights under GDPR Chapter III. Furthermore, OptiDrive will make available to the Controller all information necessary to demonstrate compliance with Article 28 of the GDPR and allow for and contribute to audits, including inspections, conducted by the Controller or an auditor mandated by the Controller.'
  },
  {
    title: '8. Deletion or Return of Personal Data',
    content: 'Upon termination of the service agreement, or upon manual deletion of assets by the Controller via the API/Dashboard, OptiDrive will permanently delete all master files and cached duplicates within 30 days, unless EU or member state law requires retention of the personal data.'
  }
];

export default function DpaPage() {
  return (
    <LegalPage
      title="Data processing agreement"
      lead="How OptiDrive processes personal data on behalf of its customers."
      updated="July 9, 2026"
      sections={SECTIONS}
    />
  );
}
