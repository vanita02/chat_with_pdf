import './globals.css';
import React from 'react';
import { ThemeProvider } from '../components/ThemeProvider';

export const metadata = {
  title: 'AI PDF Chat',
  description: 'A professional AI chat interface for your PDFs',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}