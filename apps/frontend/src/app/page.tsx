"use client";

import Link from 'next/link';
import { PLANS } from '@optidrive/shared';
import LandingNav from '@/components/LandingNav';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { UrlPlayground } from '@/features/landing/UrlPlayground';
import { SAMPLE } from '@/features/landing/sample';
import { formatCount, formatGb } from '@/lib/plan-format';
import { CONTAINER, HEADING, PRIMARY_LINK, TEXT_LINK } from '@/lib/public-styles';

const FEATURES = [
  { name: 'Media library', text: 'Folders, tags, search and an editor for cropping and placing watermarks. Deleted files can be restored from the trash.' },
  { name: 'Roles and invitations', text: 'Invite people to a workspace and decide what each role may do. An activity log records who changed what.' },
  { name: 'Share links', text: 'Send a file or a folder with a link that can expire.' },
  { name: 'Webhooks', text: 'Get a signed request when media changes, and see every delivery attempt.' },
  { name: 'Your domain, your bucket', text: 'Serve images from your own subdomain, or keep the files in your own S3-compatible storage.' },
  { name: 'Usage', text: 'Follow storage, bandwidth and optimizations, with an email before you reach a limit.' },
];

const PLAN_ROWS = [
  { name: 'Free', price: '$0', limits: PLANS.FREE, extra: 'For trying it on a real project' },
  { name: 'Pro', price: '$29 per month', limits: PLANS.PRO, extra: 'Adds webhooks, a custom domain and text watermarks' },
  { name: 'Enterprise', price: 'Custom', limits: PLANS.ENTERPRISE, extra: 'Adds your own bucket and image watermarks', isCustom: true },
];

const REQUEST = `curl https://api.optidrive.app/api/v1/compress \\
  -H "Authorization: Bearer $OPTIDRIVE_KEY" \\
  -F "image=@bridge.jpg" \\
  -F "format=webp"`;

const RESPONSE = `{
  "success": true,
  "data": {
    "originalSize": ${SAMPLE.original.bytes},
    "optimizedSize": ${SAMPLE.variants['w2400-q80.webp'].bytes},
    "format": "webp",
    "cdnUrl": "https://api.optidrive.app/api/v1/media/…"
  }
}`;

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const accountHref = isAuthenticated ? '/dashboard' : '/register';
  const accountLabel = isAuthenticated ? 'Open dashboard' : 'Create free account';

  return (
    <div className="theme-graphite flex min-h-screen w-full flex-col bg-bg font-landing text-text-muted">
      <LandingNav />

      <main>
        <section className={`${CONTAINER} pt-10 md:pt-14`}>
          <h1 className="font-display tracking-[-0.02em] text-[2.5rem] leading-[1.04] font-semibold text-balance text-text-light sm:text-5xl xl:text-[3.5rem]">
            Change the URL, get a different image
          </h1>
          <div className="mt-5 mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <p className="max-w-[52ch] text-lg leading-relaxed">
              Upload a photo to OptiDrive once. Every size, crop and format your site needs is a parameter away.
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-x-7 gap-y-2">
              <Link href={accountHref} className={PRIMARY_LINK}>{accountLabel}</Link>
              <Link href="/api-docs" className={TEXT_LINK}>Read the API docs</Link>
            </div>
          </div>
          <UrlPlayground />
          <p className="mt-4 text-sm">
            These samples were rendered in advance with the settings the API uses. Watermarks need the Pro plan.{' '}
            <a href="https://unsplash.com/photos/BpN4qo98j-Y" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-text-light">
              Photo by Ramiro Checchi
            </a>
          </p>
        </section>

        <section id="features" className={`${CONTAINER} grid scroll-mt-20 gap-10 py-24 md:py-36 lg:grid-cols-[5fr_7fr] lg:gap-20`}>
          <h2 className={`${HEADING} lg:sticky lg:top-28 lg:self-start`}>A shared library around every image</h2>
          <dl className="flex flex-col">
            {FEATURES.map((feature) => (
              <div key={feature.name} className="grid gap-1 border-t border-border py-6 last:border-b sm:grid-cols-[13rem_1fr] sm:gap-8">
                <dt className="text-lg font-semibold text-text-light">{feature.name}</dt>
                <dd className="max-w-[58ch] text-base leading-relaxed">{feature.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="developer" className="scroll-mt-20 border-y border-border py-20 md:py-28">
          <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20`}>
            <div className="flex flex-col items-start gap-5">
              <h2 className={HEADING}>Upload with one request</h2>
              <p className="max-w-[48ch] text-lg leading-relaxed">
                Any HTTP client works, so there is no SDK to install. The reference has examples in JavaScript, cURL, Python and Go.
              </p>
              <Link href="/api-docs" className={TEXT_LINK}>
                Read the API docs
              </Link>
            </div>
            <div className="min-w-0 divide-y divide-border font-mono text-sm leading-7 md:text-[15px]">
              <pre tabIndex={0} aria-label="Example request" className="overflow-x-auto pb-6 text-white"><code>{REQUEST}</code></pre>
              <pre tabIndex={0} aria-label="Example response" className="overflow-x-auto pt-6"><code>{RESPONSE}</code></pre>
            </div>
          </div>
        </section>

        <section id="pricing" className={`${CONTAINER} scroll-mt-20 py-24 md:py-36`}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 className={HEADING}>Start free, pay for more room</h2>
            <Link href="/pricing" className={TEXT_LINK}>Compare all limits</Link>
          </div>
          <div className="border-t border-text-light">
            {PLAN_ROWS.map(({ name, price, limits, extra, isCustom }) => {
              const prefix = isCustom ? 'From ' : '';
              return (
                <div key={name} className="grid gap-x-8 gap-y-3 border-b border-border py-7 md:grid-cols-[1.1fr_1.5fr_2fr] md:items-baseline">
                  <h3 className="font-display tracking-[-0.02em] text-2xl font-semibold text-text-light">{name}</h3>
                  <p className="text-xl font-semibold text-text-light">{price}</p>
                  <div className="text-base leading-relaxed tabular-nums">
                    <p className="text-text-light">
                      {prefix}{formatGb(limits.storageBytes)} storage, {formatGb(limits.bandwidthBytes)} bandwidth and {formatCount(limits.monthlyOptimizations)} optimizations a month
                    </p>
                    <p>{extra}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border-t border-border">
          <div className={`${CONTAINER} flex flex-col items-start gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-24`}>
            <h2 className="max-w-[18ch] font-display tracking-[-0.02em] text-4xl leading-[1.05] font-semibold text-balance text-text-light md:text-6xl">Try it with your own photo</h2>
            <Link href={accountHref} className={PRIMARY_LINK}>
              {accountLabel}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
