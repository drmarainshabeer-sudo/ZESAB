// app/layout.tsx
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/lib/auth-context';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ZESAB - Medical Exam Preparation Platform',
  description: 'Comprehensive question banks for USMLE and medical students',
  openGraph: {
    title: 'ZESAB - Medical Exam Preparation Platform',
    description: 'Comprehensive question banks for USMLE and medical students',
    images: [
      {
        url: '/og-image.png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZESAB - Medical Exam Preparation Platform',
    description: 'Comprehensive question banks for USMLE and medical students',
    images: [
      {
        url: '/og-image.png',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}