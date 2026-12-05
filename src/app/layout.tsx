import { getAllVehicles } from '@/lib/storage';
import { CategoriesProvider } from '@/lib/categories';
import { categoriesOf } from '@/lib/catalog';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { LangProvider } from '@/lib/i18n';
import { LANG_COOKIE, pickLang } from '@/lib/lang';
import './globals.css';

async function currentLang() {
  return pickLang((await cookies()).get(LANG_COOKIE)?.value, (await headers()).get('accept-language'));
}

const META = {
  fr: {
    title: 'Costa Prime Cars | Location de voitures et bateaux - Costa del Sol',
    description:
      'Location de voitures et bateaux à Malaga Aéroport, Benalmádena et Marbella. Livraison aéroport VIP et assistance 24/7.',
  },
  es: {
    title: 'Costa Prime Cars | Alquiler de coches y barcos - Costa del Sol',
    description:
      'Alquiler de coches y barcos en el Aeropuerto de Málaga, Benalmádena y Marbella. Entrega VIP en el aeropuerto y asistencia 24/7.',
  },
  en: {
    title: 'Costa Prime Cars | Car and boat rental - Costa del Sol',
    description:
      'Car and boat rental at Malaga Airport, Benalmádena and Marbella. VIP airport delivery and 24/7 assistance.',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...META[await currentLang()],
    keywords:
      'rent a car malaga, location voiture malaga aéroport, alquiler coches malaga, location bateau benalmadena',
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/assets/icon.svg', type: 'image/svg+xml' },
      ],
      apple: '/assets/apple-touch-icon.png',
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await currentLang();
  return (
    <html lang={lang} className="scroll-smooth">
      <body className="min-h-screen flex flex-col antialiased bg-slate-50 text-slate-900">
        <LangProvider initial={lang}>
          <CategoriesProvider value={categoriesOf(getAllVehicles())}>{children}</CategoriesProvider>
        </LangProvider>
      </body>
    </html>
  );
}
