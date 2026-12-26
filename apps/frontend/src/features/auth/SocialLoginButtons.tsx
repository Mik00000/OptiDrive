import { Icon } from '@iconify/react';

const PROVIDERS = [
  { name: 'Google', icon: 'mdi:google', href: '/api/internal/auth/google' },
  { name: 'GitHub', icon: 'mdi:github', href: '/api/internal/auth/github' },
];

export function SocialLoginButtons() {
  return (
    <div className="grid grid-cols-2 gap-3 border-t border-border pt-6">
      {PROVIDERS.map((provider) => (
        // A plain link: the address belongs to the API, so the client router must not handle it.
        <a
          key={provider.name}
          href={provider.href}
          className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-md border border-[#6b6b6b] px-4 text-base font-semibold text-text-light transition-colors hover:border-text-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Icon icon={provider.icon} width={20} height={20} aria-hidden="true" />
          {provider.name}
        </a>
      ))}
    </div>
  );
}
