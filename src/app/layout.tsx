import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Costa Prime Cars | Location Voitures, Utilitaires & Bateaux - Costa del Sol',
  description:
    'Location de voitures, utilitaires et bateaux à Malaga Aéroport, Benalmádena et Marbella. Réservation en ligne avec ou sans franchise, livraison aéroport VIP et assistance 24/7.',
  keywords:
    'rent a car malaga, location voiture malaga aéroport, alquiler coches malaga, location bateau benalmadena, utilitaire malaga costa del sol',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body className="min-h-screen flex flex-col antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
