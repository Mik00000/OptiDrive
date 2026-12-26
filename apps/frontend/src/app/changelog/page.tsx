import { PublicPage } from '@/components/PublicPage';

const RELEASES = [
  {
    version: 'v1.2.0',
    date: 'July 8, 2026',
    title: 'Rate limits and scoped API tokens',
    description: 'We have updated our internal and public APIs to support secure, scoped tokens with fine-grained rate limits.',
    changes: [
      'Added rate limits to the public API: 100 requests per minute, and 15 per minute for compression.',
      'Added dynamic fallback for Custom Domains verification to allow direct edge deliveries.',
      'Upgraded dashboard core rendering: pre-compiled and bundled SVG assets locally to eliminate FCP network delays.',
      'Fixed historical session restoration bug (bfcache) which occasionally froze the dashboard in loading states.'
    ]
  },
  {
    version: 'v1.1.0',
    date: 'June 20, 2026',
    title: 'Your own storage, and webhooks',
    description: 'Users can now bring their own AWS S3, Cloudflare R2, or Backblaze B2 storage containers, with automated workspace migration.',
    changes: [
      'Added full custom S3 compatibility support to store master images in your own cloud accounts.',
      'Built background workspace S3 migration engine: move media from the default storage to your own bucket.',
      'Introduced real-time webhooks integration: receive payloads upon successful image compression or optimization errors.',
      'Launched real-time bandwidth & storage alerts in the side panel for Pro workspaces.'
    ]
  },
  {
    version: 'v1.0.0',
    date: 'June 1, 2026',
    title: 'First release',
    description: 'The smart asset pipeline for developers and media-heavy applications is now live.',
    changes: [
      'Launched modern developer dashboard with active compression ratio statistics.',
      'Built real-time image compression engine supporting WebP, AVIF, JPEG, and PNG conversions.',
      'Published the API reference with request examples.',
      'Enabled automatic metadata stripping, size bounding, and format-auto-negotiation headers.'
    ]
  }
];

export default function ChangelogPage() {
  return (
    <PublicPage title="Changelog" lead="What changed in OptiDrive, release by release.">
      <div className="mt-12 md:mt-16">
        {RELEASES.map((release) => (
          <article key={release.version} className="grid gap-5 border-t border-border py-10 lg:grid-cols-[5fr_7fr] lg:gap-20 md:py-14">
            <div className="tabular-nums">
              <p className="font-display text-2xl font-semibold text-text-light">{release.version}</p>
              <p className="mt-1 text-base">{release.date}</p>
            </div>
            <div className="max-w-[68ch]">
              <h2 className="text-2xl font-semibold text-balance text-text-light">{release.title}</h2>
              <p className="mt-3 text-lg leading-relaxed">{release.description}</p>
              <ul className="mt-5 flex list-disc flex-col gap-2.5 pl-5 text-base leading-relaxed marker:text-border">
                {release.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </PublicPage>
  );
}
