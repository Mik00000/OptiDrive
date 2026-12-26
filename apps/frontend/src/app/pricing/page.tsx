"use client";

import Link from 'next/link';
import { PLANS } from '@optidrive/shared';
import { PublicPage } from '@/components/PublicPage';
import { useAuth } from '@/contexts/AuthContext';
import { formatCount, formatGb, formatMb } from '@/lib/plan-format';
import { HEADING } from '@/lib/public-styles';

const { FREE, PRO, ENTERPRISE } = PLANS;

type PlanKey = 'free' | 'pro' | 'enterprise';
type Feature = { name: string } & Record<PlanKey, string | boolean>;

const FEATURES: Feature[] = [
  { name: 'Monthly optimizations', free: formatCount(FREE.monthlyOptimizations), pro: formatCount(PRO.monthlyOptimizations), enterprise: `From ${formatCount(ENTERPRISE.monthlyOptimizations)}` },
  { name: 'Monthly bandwidth', free: formatGb(FREE.bandwidthBytes), pro: formatGb(PRO.bandwidthBytes), enterprise: `From ${formatGb(ENTERPRISE.bandwidthBytes)}` },
  { name: 'Storage', free: formatGb(FREE.storageBytes), pro: formatGb(PRO.storageBytes), enterprise: `From ${formatGb(ENTERPRISE.storageBytes)}` },
  { name: 'Maximum file size', free: formatMb(FREE.maxFileSize), pro: formatMb(PRO.maxFileSize), enterprise: formatMb(ENTERPRISE.maxFileSize) },
  { name: 'Team members', free: `${FREE.maxMembers}`, pro: `${PRO.maxMembers}`, enterprise: 'Unlimited' },
  { name: 'API keys', free: `${FREE.maxApiKeys}`, pro: `${PRO.maxApiKeys}`, enterprise: `${ENTERPRISE.maxApiKeys}` },
  { name: 'Custom delivery domains', free: false, pro: `${PRO.maxCustomDomains}`, enterprise: 'Unlimited' },
  { name: 'Webhooks', free: false, pro: `${PRO.maxWebhooks}`, enterprise: 'Unlimited' },
  { name: 'Watermarks', free: false, pro: 'Text', enterprise: 'Text and image' },
  { name: 'Trash retention', free: '7 days', pro: '30 days', enterprise: '90 days' },
  { name: 'Your own S3 bucket', free: false, pro: false, enterprise: true },
];

const FAQS = [
  {
    q: 'What is considered bandwidth usage?',
    a: 'Bandwidth is the total data transferred when visitors load your images. Smaller optimized files use less of it.'
  },
  {
    q: 'Can I connect my own S3 bucket?',
    a: 'Yes, on the Enterprise plan. You can connect AWS S3, Cloudflare R2 or any S3-compatible storage, and existing files are moved for you.'
  },
  {
    q: 'How do Custom Domains work?',
    a: 'With the Pro and Enterprise plans, you can configure your own subdomain (e.g. assets.mywebsite.com) to deliver optimized assets instead of using the default OptiDrive domain.'
  },
  {
    q: 'What happens if I exceed my plan limits?',
    a: 'You get an email alert as you approach a limit. Once it is reached, new uploads are paused until the next billing cycle or an upgrade.'
  }
];

const ACTION = 'inline-flex min-h-12 w-full items-center justify-center rounded-md px-5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';
const ACTION_ACCENT = `${ACTION} bg-accent text-white hover:bg-accent-strong`;
const ACTION_PLAIN = `${ACTION} border border-border text-text-light hover:border-text-muted`;

function FeatureValue({ value }: { value: string | boolean }) {
  if (value === true) return <span className="text-text-light">Yes</span>;
  if (value === false) return <span><span aria-hidden="true">–</span><span className="sr-only">Not included</span></span>;
  return <span className="text-text-light">{value}</span>;
}

export default function PricingPage() {
  const { isAuthenticated } = useAuth();

  const plans = [
    { key: 'free' as const, name: 'Free', price: '$0', note: 'No card needed', href: isAuthenticated ? '/dashboard' : '/register', action: isAuthenticated ? 'Open dashboard' : 'Create free account', className: ACTION_ACCENT },
    { key: 'pro' as const, name: 'Pro', price: '$29', note: 'per month', href: isAuthenticated ? '/billing' : '/register', action: isAuthenticated ? 'Upgrade in billing' : 'Sign up, then upgrade', className: ACTION_PLAIN },
    { key: 'enterprise' as const, name: 'Enterprise', price: 'Custom', note: 'agreed with you', href: '/contact', action: 'Contact us', className: ACTION_PLAIN },
  ];

  return (
    <PublicPage title="Pricing" lead="Start free. Upgrade when you need more storage, bandwidth or team features.">
      <table className="mt-14 hidden w-full table-fixed border-collapse text-left text-base tabular-nums md:table">
        <caption className="sr-only">Limits and features of each plan</caption>
        <thead>
          <tr className="border-b border-text-light align-bottom">
            <td className="w-[28%]" />
            {plans.map((plan) => (
              <th key={plan.key} scope="col" className="pr-6 pb-7 font-normal last:pr-0">
                <span className="block text-xl font-semibold text-text-light">{plan.name}</span>
                <span className="mt-3 block font-display text-4xl font-semibold tracking-[-0.02em] text-text-light">{plan.price}</span>
                <span className="mt-1 mb-5 block">{plan.note}</span>
                <Link href={plan.href} className={plan.className}>{plan.action}</Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FEATURES.map((feature) => (
            <tr key={feature.name} className="border-b border-border">
              <th scope="row" className="py-4 pr-6 font-normal">{feature.name}</th>
              {plans.map((plan) => (
                <td key={plan.key} className="py-4 pr-6"><FeatureValue value={feature[plan.key]} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-10 flex flex-col gap-14 md:hidden">
        {plans.map((plan) => (
          <section key={plan.key} className="border-t border-text-light pt-6">
            <h2 className="text-xl font-semibold text-text-light">{plan.name}</h2>
            <p className="mt-2 mb-5 flex items-baseline gap-2">
              <span className="font-display text-4xl font-semibold tracking-[-0.02em] text-text-light">{plan.price}</span>
              <span>{plan.note}</span>
            </p>
            <Link href={plan.href} className={plan.className}>{plan.action}</Link>
            <dl className="mt-4 tabular-nums">
              {FEATURES.map((feature) => (
                <div key={feature.name} className="flex justify-between gap-4 border-b border-border py-3">
                  <dt>{feature.name}</dt>
                  <dd className="text-right"><FeatureValue value={feature[plan.key]} /></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <section className="grid gap-8 pt-24 md:pt-36 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <h2 className={HEADING}>Questions about plans</h2>
        <dl>
          {FAQS.map((faq) => (
            <div key={faq.q} className="border-t border-border py-6 last:border-b">
              <dt className="text-lg font-semibold text-text-light">{faq.q}</dt>
              <dd className="mt-2 max-w-[65ch] text-base leading-relaxed">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PublicPage>
  );
}
