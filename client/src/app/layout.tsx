import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'QuizArena — Real-Time Quiz Platform',
  description: 'Create, host, and play interactive quizzes in real-time. Challenge your friends and compete for the top spot!',
  keywords: ['quiz', 'real-time', 'trivia', 'game', 'multiplayer'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className={`${inter.className} antialiased min-h-screen text-white`}>
        <div className="animated-bg" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
