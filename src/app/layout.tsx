import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Puzzlify Blocks | Premium Puzzle Experience',
  description: 'Master the art of blocks with Puzzlify Blocks. A premium, high-energy puzzle experience with AI-powered challenges and professional polish.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground overflow-hidden">{children}</body>
    </html>
  );
}
