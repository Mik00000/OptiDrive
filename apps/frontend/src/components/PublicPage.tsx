import type { ReactNode } from 'react';
import LandingNav from '@/components/LandingNav';
import Footer from '@/components/Footer';
import { CONTAINER } from '@/lib/public-styles';

interface PublicPageProps {
  title: string;
  lead: string;
  children?: ReactNode;
}

export function PublicPage({ title, lead, children }: PublicPageProps) {
  return (
    <div className="theme-graphite flex min-h-screen w-full flex-col bg-bg font-landing text-text-muted print:bg-white print:text-black">
      <div className="contents print:hidden">
        <LandingNav />
      </div>
      <main className={`${CONTAINER} flex-1 pt-12 pb-24 md:pt-20 md:pb-36`}>
        <h1 className="font-display text-[2.5rem] leading-[1.04] font-semibold tracking-[-0.02em] text-balance text-text-light sm:text-5xl xl:text-[3.5rem] print:text-black">
          {title}
        </h1>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed print:text-black">{lead}</p>
        {children}
      </main>
      <div className="contents print:hidden">
        <Footer />
      </div>
    </div>
  );
}
