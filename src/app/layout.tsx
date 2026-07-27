
import type { Metadata, Viewport } from 'next';
import './globals.css';
import BackgroundMusic from "@/components/audio/BackgroundMusic";
import { AudioProvider } from "@/components/audio/AudioContext";

export const metadata: Metadata = {
  title: 'Puzzlify Blocks | Premium Puzzle Experience',
  description: 'Master the art of blocks with Puzzlify Blocks. A premium, high-energy puzzle experience with dynamic challenges and professional polish.',
  manifest: '/manifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Puzzlify Blocks',
  },
};

export const viewport: Viewport = {
  themeColor: '#05070a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
      <body className="font-body antialiased bg-background text-foreground overflow-x-hidden">
        <AudioProvider>
          <BackgroundMusic />
          {children}
        </AudioProvider>
      </body>      
    </html>
  );
}
