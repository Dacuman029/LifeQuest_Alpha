
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Poppins, Nunito } from 'next/font/google';
import { ClientProviders } from '@/components/layout/ClientProviders';

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
  weight: ['400', '500', '600', '700']
});

const nunito = Nunito({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
  weight: ['400', '500', '600', '700', '800']
});

export const metadata: Metadata = {
  title: 'LifeQuest RPG',
  description: 'Level Up Your Life, One Quest at a Time',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.variable} ${nunito.variable} font-body antialiased`} suppressHydrationWarning>
          <ClientProviders>
            {children}
            <Toaster />
          </ClientProviders>
      </body>
    </html>
  );
}
