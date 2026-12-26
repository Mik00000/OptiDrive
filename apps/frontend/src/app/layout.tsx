import type { Metadata } from 'next';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { registerStaticIcons } from '@/lib/icons';

if (typeof window !== 'undefined') {
  registerStaticIcons();
}

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-mono',
});
export const metadata: Metadata = {
  metadataBase: new URL('https://www.optidrive.app'),
  title: 'OptiDrive | Image optimization and delivery API',
  description: 'Upload an image once, then resize, crop, convert and watermark it by changing the URL. Media library, team roles and a REST API.',
  openGraph: {
    type: 'website',
    siteName: 'OptiDrive',
    title: 'OptiDrive | Image optimization and delivery API',
    description: 'Upload an image once, then resize, crop, convert and watermark it by changing the URL.',
  },
  icons: {
    icon: [
      { url: '/images/logo.svg', type: 'image/svg+xml' },
      { url: '/images/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/images/logo.svg',
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${archivo.variable} ${ibmPlexMono.variable} font-landing`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
