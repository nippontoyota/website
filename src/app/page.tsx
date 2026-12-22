import Header from '@/components/Header';
import BannerSlider from '@/components/BannerSlider';
import Vehicles from '@/components/Vehicles';
import LeadForm from '@/components/LeadForm';
import Footer from '@/components/Footer';
import PublicStoreHydrator from '@/components/PublicStoreHydrator';
import { getPublicStoreData } from '@/lib/server/db';

export const revalidate = 300;

export default async function Home() {
  const store = await getPublicStoreData();

  return (
    <div className="flex min-h-screen flex-col font-sans bg-white text-[#1d1d1f]">
      <PublicStoreHydrator data={store} />
      <Header initialAnnouncement={store.campaigns.announcementBar} />

      <main className="flex-grow">
        <BannerSlider
          initialHeroCards={store.heroCards}
          initialHeroContent={store.siteContent.hero}
        />
        <Vehicles
          initialVehicles={store.vehicles}
          initialHeading={store.siteContent.lineup.heading}
        />
        <LeadForm initialCallbackContent={store.siteContent.callback} />
      </main>

      <Footer
        initialSocials={store.socialLinks}
        initialFooterContent={store.siteContent.footer}
      />
    </div>
  );
}
