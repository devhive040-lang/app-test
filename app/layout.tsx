import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NOVA Platform - Your DevOps Command Center',
  description: 'NOVA is a local, private, and self-healing AI coding assistant. Operates as a CLI tool, real-time web dashboard (NOVA Studio), and Telegram Bot Gateway.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}