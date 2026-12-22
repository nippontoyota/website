import type { Metadata } from 'next';
import Header from '@/components/Header';
import VehicleDetailView from '@/components/VehicleDetailView';
import PublicStoreHydrator from '@/components/PublicStoreHydrator';
import { INITIAL_SHOWCASE, DETAIL_KEY_ALIAS, resolveVehicleSlug } from '@/data/showcaseCatalog';
import { getPublicStoreData } from '@/lib/server/db';

export const revalidate = 300;

export function generateStaticParams() {
  const slugs = new Set<string>(INITIAL_SHOWCASE.map((car) => car.id));
  for (const key of Object.values(DETAIL_KEY_ALIAS)) {
    slugs.add(key);
  }
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const canonical = resolveVehicleSlug(slug);
  const car = INITIAL_SHOWCASE.find((item) => item.id === canonical);

  return {
    title: car ? `${car.fullName} | Nippon Toyota Kerala` : 'Toyota Lineup | Nippon Toyota',
    description: car?.tagline || 'Explore specifications, trims, colours, and Kerala pricing at Nippon Toyota.',
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, store] = await Promise.all([params, getPublicStoreData()]);

  return (
    <div className="flex min-h-screen flex-col font-sans bg-white text-[#1d1d1f]">
      <PublicStoreHydrator data={store} />
      <Header initialAnnouncement={store.campaigns.announcementBar} />
      <main className="flex-grow">
        <VehicleDetailView
          slug={slug}
          initialVehicles={store.vehicles}
          initialBranches={store.branches}
          initialRtoConfig={store.rtoConfig}
        />
      </main>
    </div>
  );
}
