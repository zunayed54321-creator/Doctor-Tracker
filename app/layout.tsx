import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { QueryProvider } from '@/components/providers/query-provider';
import { AuthProvider } from '@/hooks/use-auth';
import './globals.css';

export const metadata: Metadata = {
  title: 'MedTrack Admin — Doctor & Patient Clinical Tracker',
  description:
    'Clinical operations and administrative dashboard for managing doctors, medical specializations, and patient assignments.',
  openGraph: {
    title: 'MedTrack Admin — Doctor & Patient Clinical Tracker',
    description:
      'Clinical operations and administrative dashboard for managing doctors, medical specializations, and patient assignments.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MedTrack Admin — Doctor & Patient Clinical Tracker',
    description:
      'Clinical operations and administrative dashboard for managing doctors, medical specializations, and patient assignments.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  borderRadius: '14px',
                  border: '1px solid #E5E7EB',
                },
              }}
            />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
