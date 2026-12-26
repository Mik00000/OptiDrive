"use client";

import { PublicPage } from '@/components/PublicPage';

interface LegalPageProps {
  title: string;
  lead: string;
  updated: string;
  sections: { title: string; content: string }[];
}

export function LegalPage({ title, lead, updated, sections }: LegalPageProps) {
  return (
    <PublicPage title={title} lead={lead}>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6 text-base">
        <span>Last updated {updated}</span>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 cursor-pointer font-semibold text-text-light underline decoration-text-muted decoration-2 underline-offset-8 hover:decoration-text-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white print:hidden"
        >
          Print
        </button>
      </div>
      {sections.map((section) => (
        <section key={section.title} className="grid break-inside-avoid gap-3 border-b border-border py-8 lg:grid-cols-[5fr_7fr] lg:gap-20 md:py-10">
          <h2 className="text-xl font-semibold text-balance text-text-light print:text-black">{section.title}</h2>
          <p className="max-w-[68ch] text-base leading-relaxed whitespace-pre-line print:text-black">{section.content}</p>
        </section>
      ))}
    </PublicPage>
  );
}
