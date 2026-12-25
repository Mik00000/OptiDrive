"use client";

import Link from 'next/link';
import { Icon } from '@iconify/react';
import LandingNav from '@/components/LandingNav';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { PLANS } from '@optidrive/shared';
import { Button } from '@/components/Button';

const { FREE, PRO, ENTERPRISE } = PLANS;

const formatGb = (bytes: number) => `${formatCount(bytes / 1024 ** 3)} GB`;
const formatMb = (bytes: number) => `${bytes / 1024 ** 2} MB`;
const formatCount = (value: number) => value.toLocaleString('en-US');

export default function PricingPage() {
  const { isAuthenticated } = useAuth();

  const faqs = [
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

  const pricingFeatures = [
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

  return (
    <div className="flex flex-col bg-bg text-text-light font-sans w-full min-h-screen overflow-x-hidden selection:bg-accent selection:text-white">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative px-6 md:px-16 pt-16 pb-12 flex flex-col items-center text-center max-w-7xl mx-auto w-full z-10">
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full bg-accent/10 opacity-55 blur-3xl pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 mb-6">
          <Icon icon="lucide:credit-card" width={12} height={12} className="text-accent" />
          <span className="text-xs font-semibold text-accent">Pricing</span>
        </div>

        <h1 className="font-headings font-bold text-4xl md:text-5xl text-text-light leading-tight mb-4 max-w-2xl">
          Choose a plan that fits your growth
        </h1>
        <p className="text-text-muted max-w-lg text-sm sm:text-base leading-relaxed mb-8">
          Start free and upgrade when you need more storage, bandwidth or team features.
        </p>

      </section>

      {/* Pricing Cards */}
      <section className="px-6 md:px-16 pb-20 max-w-7xl mx-auto w-full z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="bg-sidebar border border-border rounded-2xl p-8 flex flex-col justify-between hover:border-text-muted transition-colors duration-300">
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-lg font-bold text-text-light">Free</h3>
                <p className="text-xs text-text-muted mt-1">For personal projects and testing</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-text-light">$0</span>
                <span className="text-xs text-text-muted">/ forever</span>
              </div>
              <div className="my-2 border-t border-border" />
              <ul className="flex flex-col gap-3 text-xs text-text-muted">
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>{formatGb(FREE.storageBytes)} storage, {formatGb(FREE.bandwidthBytes)} bandwidth</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>{formatCount(FREE.monthlyOptimizations)} optimizations per month</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>7 days trash retention</span>
                </li>
                <li className="flex items-center gap-2.5 opacity-40 line-through">
                  <Icon icon="lucide:x" className="text-text-muted" width={16} />
                  <span>Watermarks & Webhooks</span>
                </li>
              </ul>
            </div>
            <Link href={isAuthenticated ? "/dashboard" : "/register"} className="w-full mt-8">
              <Button variant="bordered" className="w-full py-3 px-4 rounded-xl text-xs font-semibold">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="bg-sidebar border-2 border-accent rounded-2xl p-8 flex flex-col justify-between relative shadow-xl shadow-accent/5">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent text-white text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full">
              Most Popular
            </div>
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-lg font-bold text-text-light">Pro</h3>
                <p className="text-xs text-text-muted mt-1">For production sites and growing businesses</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-text-light">
                  $29
                </span>
                <span className="text-xs text-text-muted">/ month</span>
              </div>
              <div className="my-2 border-t border-border" />
              <ul className="flex flex-col gap-3 text-xs text-text-muted">
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span className="text-text-light font-medium">{formatGb(PRO.storageBytes)} storage, {formatGb(PRO.bandwidthBytes)} bandwidth</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span className="text-text-light font-medium">{formatCount(PRO.monthlyOptimizations)} optimizations per month</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>30 days trash retention</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>{PRO.maxMembers} team members</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>{PRO.maxCustomDomains} custom domain</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>Text watermarks and {PRO.maxWebhooks} webhooks</span>
                </li>
              </ul>
            </div>
            <Link href={isAuthenticated ? "/dashboard" : "/register"} className="w-full mt-8">
              <Button variant="accent" className="w-full py-3 px-4 rounded-xl text-xs font-semibold shadow-md shadow-accent/20">
                Upgrade to Pro
              </Button>
            </Link>
          </div>

          {/* Enterprise Plan */}
          <div className="bg-sidebar border border-border rounded-2xl p-8 flex flex-col justify-between hover:border-text-muted transition-colors duration-300">
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-lg font-bold text-text-light">Enterprise</h3>
                <p className="text-xs text-text-muted mt-1">For heavy media workloads and platforms</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-text-light">Custom</span>
                <span className="text-xs text-text-muted">/ tailored pricing</span>
              </div>
              <div className="my-2 border-t border-border" />
              <ul className="flex flex-col gap-3 text-xs text-text-muted">
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span className="text-text-light font-medium">From {formatGb(ENTERPRISE.storageBytes)} storage</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span className="text-text-light font-medium">From {formatCount(ENTERPRISE.monthlyOptimizations)} optimizations per month</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>Your own S3 bucket</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>Unlimited Custom Domains</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>Text and image watermarks</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Icon icon="lucide:check" className="text-success" width={16} />
                  <span>90 days trash retention</span>
                </li>
              </ul>
            </div>
            <Link href="/contact" className="w-full mt-8">
              <Button variant="bordered" className="w-full py-3 px-4 rounded-xl text-xs font-semibold">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="px-6 md:px-16 py-16 max-w-5xl mx-auto w-full z-10">
        <h3 className="font-headings font-bold text-2xl text-text-light mb-8 text-center">Compare Plan Features</h3>
        <div className="overflow-x-auto border border-border rounded-xl bg-sidebar">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-border bg-slate-900/50">
                <th className="p-4 text-xs font-semibold text-text-light">Feature</th>
                <th className="p-4 text-xs font-semibold text-text-light">Free</th>
                <th className="p-4 text-xs font-semibold text-text-light">Pro</th>
                <th className="p-4 text-xs font-semibold text-text-light">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {pricingFeatures.map((feat, i) => (
                <tr key={i} className="border-b border-border/60 hover:bg-slate-900/35 transition-colors">
                  <td className="p-4 text-xs font-medium text-text-light">{feat.name}</td>
                  <td className="p-4 text-xs text-text-muted">
                    {typeof feat.free === 'boolean' ? (feat.free ? <Icon icon="lucide:check" className="text-success" width={14} /> : <Icon icon="lucide:x" className="text-error" width={14} />) : feat.free}
                  </td>
                  <td className="p-4 text-xs text-text-muted">
                    {typeof feat.pro === 'boolean' ? (feat.pro ? <Icon icon="lucide:check" className="text-success" width={14} /> : <Icon icon="lucide:x" className="text-error" width={14} />) : feat.pro}
                  </td>
                  <td className="p-4 text-xs text-text-muted">
                    {typeof feat.enterprise === 'boolean' ? (feat.enterprise ? <Icon icon="lucide:check" className="text-success" width={14} /> : <Icon icon="lucide:x" className="text-error" width={14} />) : feat.enterprise}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-6 md:px-16 py-16 max-w-4xl mx-auto w-full z-10">
        <h3 className="font-headings font-bold text-2xl text-text-light mb-10 text-center">Frequently Asked Questions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {faqs.map((faq, i) => (
            <div key={i} className="flex flex-col gap-2.5">
              <span className="font-semibold text-sm text-text-light">{faq.q}</span>
              <p className="text-xs text-text-muted leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
