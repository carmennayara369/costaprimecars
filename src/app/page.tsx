import { visibleVehicles } from '@/lib/catalog';
import React from 'react';
import Header from '@/components/Header';
import HomeClientInteractive from '@/components/HomeClientInteractive';
import BoatExperienceSection from '@/components/BoatExperienceSection';
import WhyUsSection from '@/components/WhyUsSection';
import Footer from '@/components/Footer';
import { getReviews } from '@/lib/reviews';
import { getAllVehicles, getSeasonConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const reviews = await getReviews();
  const vehicles = visibleVehicles(getAllVehicles());
  const seasonConfig = getSeasonConfig();
  const mainYacht = vehicles.find((v) => v.type === 'boat');

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      <HomeClientInteractive vehicles={vehicles} seasonConfig={seasonConfig} reviews={reviews} />

      {mainYacht && <BoatExperienceSection yacht={mainYacht} />}

      <WhyUsSection />

      <Footer />
    </div>
  );
}
