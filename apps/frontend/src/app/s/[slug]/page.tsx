'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { Icon } from '@iconify/react';
import { PageLoader } from '@/components/PageLoader';
import { AuthHeading, Field } from '@/features/auth/AuthForm';
import { PRIMARY_LINK, TEXT_LINK } from '@/lib/public-styles';
import { getPublicShareInfoApi } from '@/features/share/api';
import Image from 'next/image';
import Link from 'next/link';

export default function SharedLinkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<any>(null);
  
  const [requirePassword, setRequirePassword] = useState(false);
  const [password, setPassword] = useState('');
  const [pwdError, setPwdError] = useState('');

  const fetchInfo = useCallback(async (pwd?: string) => {
    setLoading(true);
    setError(null);
    setPwdError('');
    try {
      const data = await getPublicShareInfoApi(slug, pwd);
      setInfo(data);
      setRequirePassword(false);
    } catch (err: any) {
      if (err.status === 401 && err.requirePassword) {
        setRequirePassword(true);
      } else if (err.status === 403 && pwd) {
        setPwdError('Incorrect password');
      } else {
        setError(err.error || 'Failed to load link');
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchInfo();
  }, [fetchInfo]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password) {
      fetchInfo(password);
    }
  };

  const handleDownload = () => {
    let url = `/api/public/share/${slug}/download`;
    if (password) {
      url += `?password=${encodeURIComponent(password)}`;
    }
    
    // Create an invisible anchor tag to trigger download without fetching via JS
    const link = document.createElement('a');
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return <PageLoader />;
  }

  if (error) {
    return (
      <div className="theme-graphite flex min-h-screen items-center justify-center bg-bg p-5 font-landing text-text-muted">
        <div className="w-full max-w-md">
          <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-[-0.02em] text-text-light">This link does not work</h1>
          <p className="mt-3 mb-8 text-base leading-relaxed">{error}</p>
          <Link href="/" className={TEXT_LINK}>What is OptiDrive?</Link>
        </div>
      </div>
    );
  }

  if (requirePassword) {
    return (
      <div className="theme-graphite flex min-h-screen items-center justify-center bg-bg p-5 font-landing text-text-muted">
        <form onSubmit={handlePasswordSubmit} className="flex w-full max-w-md flex-col gap-6">
          <AuthHeading title="This link has a password">Ask the person who sent it if you do not have one.</AuthHeading>
          <Field id="share-password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={pwdError} autoFocus />
          <button type="submit" className={`${PRIMARY_LINK} cursor-pointer`}>Open</button>
        </form>
      </div>
    );
  }

  if (info) {
    const folders = info.children?.folders ?? [];
    const files = info.children?.files ?? [];
    const itemCount = folders.length + files.length;

    return (
      <div className="theme-graphite flex h-dvh flex-col overflow-hidden bg-bg font-landing text-text-muted">
        <header className="flex shrink-0 items-center justify-between gap-6 border-b border-border px-5 py-3.5 md:px-10">
          <Link href="/" className="flex min-h-11 items-center gap-2.5">
            <Image src="/images/logo.svg" alt="" width={32} height={32} />
            <span className="text-lg font-bold tracking-tight text-text-light">OptiDrive</span>
          </Link>
          <p className="truncate text-base">
            Shared by <span className="font-semibold text-text-light">{info.workspaceName}</span>
          </p>
        </header>

        {info.isFolder ? (
          <main className="custom-scrollbar flex-1 overflow-y-auto px-5 py-10 md:px-10">
            <ul className="mx-auto max-w-3xl border-t border-border">
              {folders.map((folder: any) => (
                <li key={folder.id} className="flex items-center gap-3 border-b border-border py-4 text-base text-text-light">
                  <Icon icon="lucide:folder" width={20} className="shrink-0 text-text-muted" aria-label="Folder" />
                  <span className="truncate">{folder.name}</span>
                </li>
              ))}
              {files.map((file: any) => (
                <li key={file.id} className="flex items-center gap-3 border-b border-border py-4 text-base text-text-light">
                  <Icon icon="lucide:file" width={20} className="shrink-0 text-text-muted" aria-label="File" />
                  <span className="flex-1 truncate">{file.name}</span>
                  <span className="shrink-0 text-text-muted tabular-nums">{formatBytes(file.optimizedSize)}</span>
                </li>
              ))}
              {itemCount === 0 && <li className="py-4 text-base">This folder is empty.</li>}
            </ul>
          </main>
        ) : (
          <main className="flex min-h-0 flex-1 items-center justify-center p-4 md:p-6">
            {info.cdnUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={info.cdnUrl} alt={info.name} className="max-h-full max-w-full object-contain" />
            ) : (
              <p className="text-base">There is no preview for this file.</p>
            )}
          </main>
        )}

        <footer className="flex shrink-0 flex-col gap-4 border-t border-border px-5 py-4 md:flex-row md:items-center md:justify-between md:px-10">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-text-light" title={info.name}>{info.name}</h1>
            <p className="text-base tabular-nums">
              {info.isFolder
                ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
                : `${String(info.format ?? '').toUpperCase()} ${formatBytes(info.size)}`}
            </p>
          </div>
          <button type="button" onClick={handleDownload} className={`${PRIMARY_LINK} shrink-0 cursor-pointer`}>
            {info.isFolder ? 'Download as ZIP' : 'Download'}
          </button>
        </footer>
      </div>
    );
  }

  return null;
}
