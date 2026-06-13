import type { Metadata } from 'next';
import { Cinzel, Hanken_Grotesk, Martian_Mono } from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  weight: ['400', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
});

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
  display: 'swap',
});

const martian = Martian_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-martian',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'USURP - Thrones of ideas on-chain',
  description:
    'Found a throne on any topic, then challenge the reigning claim. AI consensus on GenLayer Bradbury Testnet rules whether the contender usurps the throne.',
  openGraph: {
    title: 'USURP',
    description:
      'Found a throne, challenge the reigning claim, let AI consensus decide who rules.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${cinzel.variable} ${hanken.variable} ${martian.variable}`}>
        {children}
      </body>
    </html>
  );
}
