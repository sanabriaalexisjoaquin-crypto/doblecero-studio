import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { Navbar, Footer } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'DOBLECERO STUDIO — Grabación, mezcla y master',
  description: 'Estudio independiente en Buenos Aires. Grabación, mezcla y masterización con reservas online.',
  icons: { icon: '/doblecero-logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
