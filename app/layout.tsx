import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FRAMEKIT — Global Personal Web Identity Platform',
  description: 'One link. Your whole digital world. Build a fast, bilingual mini-website for your social bio.',
  openGraph: {
    title: 'FRAMEKIT — Your Space. Your Story. One Link.',
    description: 'One link. Your whole digital world.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FRAMEKIT — Global Personal Web Identity Platform',
    description: 'One link. Your whole digital world.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-indigo-600 selection:text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
