"use client";

import { useEffect, useState } from 'react';
import { PublicPage } from '@/components/PublicPage';

interface Incident {
  id: string;
  createdAt: string;
  title: string;
  status: string;
  description: string;
  isActive: boolean;
}

type CheckState = 'checking' | 'working' | 'down';

interface Check {
  state: CheckState;
  latencyMs?: number;
}

const REFRESH_INTERVAL_MS = 60_000;

const STATE_LABELS: Record<CheckState, string> = { checking: 'Checking', working: 'Working', down: 'Not responding' };
const STATE_COLORS: Record<CheckState, string> = { checking: 'bg-text-muted', working: 'bg-success', down: 'bg-error' };

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const formatIncidentStatus = (status: string) => status.charAt(0) + status.slice(1).toLowerCase();

const measure = async (request: () => Promise<boolean>): Promise<Check> => {
  const startedAt = performance.now();
  try {
    const isWorking = await request();
    return { state: isWorking ? 'working' : 'down', latencyMs: Math.round(performance.now() - startedAt) };
  } catch {
    return { state: 'down' };
  }
};

export default function StatusPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [api, setApi] = useState<Check>({ state: 'checking' });
  const [website, setWebsite] = useState<Check>({ state: 'checking' });
  const [incidents, setIncidents] = useState<Incident[] | null>(null);

  const checkStatus = async () => {
    setIsLoading(true);
    await Promise.all([
      measure(async () => {
        const response = await fetch('/api/public/status', { cache: 'no-store' });
        if (!response.ok) return false;
        const data = await response.json();
        if (data.success) setIncidents(data.incidents);
        return data.success && data.status === 'operational';
      }).then(setApi),
      measure(async () => (await fetch('/images/logo.svg', { method: 'HEAD', cache: 'no-store' })).ok).then(setWebsite),
    ]);
    setIsLoading(false);
  };

  useEffect(() => {
    const firstCheck = setTimeout(checkStatus, 0);
    const interval = setInterval(checkStatus, REFRESH_INTERVAL_MS);
    return () => {
      clearTimeout(firstCheck);
      clearInterval(interval);
    };
  }, []);

  const services = [
    { name: 'API and database', text: 'Uploads, image processing and the dashboard depend on it', check: api },
    { name: 'Website', text: 'The pages you are browsing now', check: website },
  ];

  return (
    <PublicPage title="Status" lead="Checked from your browser when you open this page, then every minute.">
      <div className="mt-12 md:mt-16">
        <ul aria-live="polite" className="border-t border-text-light">
          {services.map(({ name, text, check }) => (
            <li key={name} className="grid gap-x-8 gap-y-2 border-b border-border py-6 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <h2 className="text-xl font-semibold text-text-light">{name}</h2>
                <p className="mt-1 text-base">{text}</p>
              </div>
              <p className="flex items-center gap-3 text-base tabular-nums">
                {check.state === 'working' && check.latencyMs !== undefined && <span>{check.latencyMs} ms</span>}
                <span aria-hidden="true" className={`size-2.5 rounded-full ${STATE_COLORS[check.state]}`} />
                <span className="font-semibold text-text-light">{STATE_LABELS[check.state]}</span>
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-base">
          <p>The first check after a quiet period can take up to a minute while the API starts.</p>
          <button
            type="button"
            onClick={checkStatus}
            disabled={isLoading}
            className="min-h-11 cursor-pointer font-semibold text-text-light underline decoration-text-muted decoration-2 underline-offset-8 hover:decoration-text-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-default disabled:text-text-muted disabled:no-underline"
          >
            {isLoading ? 'Checking…' : 'Check again'}
          </button>
        </div>
      </div>

      <section className="grid gap-6 pt-20 md:pt-28 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-text-light">Incidents</h2>
        {incidents === null && <p className="text-base">{isLoading ? 'Loading…' : 'The list is not available while the API is not responding.'}</p>}
        {incidents?.length === 0 && <p className="text-base">No incidents recorded.</p>}
        {incidents !== null && incidents.length > 0 && (
          <ul>
            {incidents.map((incident) => (
              <li key={incident.id} className="border-t border-border py-6 last:border-b">
                <p className="text-base">
                  {formatDate(incident.createdAt)}, <span className={incident.isActive ? 'text-text-light' : ''}>{formatIncidentStatus(incident.status)}</span>
                </p>
                <h3 className="mt-1 text-lg font-semibold text-text-light">{incident.title}</h3>
                <p className="mt-2 max-w-[65ch] text-base leading-relaxed">{incident.description}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PublicPage>
  );
}
