import { getStoreData } from '@/lib/server/db';
import { mergeSiteContent } from '@/lib/defaultSiteContent';
import VisualEditor from '@/components/admin/VisualEditor';

export const dynamic = 'force-dynamic';

export default async function VisualEditorPage() {
  const store = await getStoreData();

  return (
    <VisualEditor
      initialSiteContent={mergeSiteContent(store.siteContent)}
      initialHeroCards={store.heroCards}
      initialAnnouncement={store.campaigns.announcementBar}
      initialVehicles={store.vehicles}
      initialSocials={(store.socialLinks || []).filter((s) => s.enabled)}
    />
  );
}
