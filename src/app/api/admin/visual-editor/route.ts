import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/server/auth';
import { getStoreData, saveStoreData } from '@/lib/server/db';
import { mergeSiteContent } from '@/lib/defaultSiteContent';
import type { HeroActionCard, CampaignSettings, SiteContentConfig, VehicleModel } from '@/lib/types/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const isAuth = await getAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const store = await getStoreData();
    return NextResponse.json({
      siteContent: mergeSiteContent(store.siteContent),
      heroCards: store.heroCards,
      campaigns: store.campaigns,
      vehicles: store.vehicles,
      socialLinks: store.socialLinks || [],
    });
  } catch (error) {
    console.error('Failed to load visual editor data:', error);
    return NextResponse.json({ error: 'Failed to load visual editor data' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const isAuth = await getAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      siteContent?: Partial<SiteContentConfig>;
      heroCards?: HeroActionCard[];
      announcementBar?: CampaignSettings['announcementBar'];
      vehicleUpdates?: Array<{
        id: string;
        name?: string;
        badge?: string | null;
        exShowroomRange?: string;
        onRoadKochiRange?: string;
        image?: string;
      }>;
    };

    const store = await getStoreData(true);

    if (body.siteContent) {
      store.siteContent = mergeSiteContent(body.siteContent);
    }

    if (Array.isArray(body.heroCards)) {
      store.heroCards = body.heroCards;
    }

    if (body.announcementBar) {
      store.campaigns = {
        ...store.campaigns,
        announcementBar: body.announcementBar,
      };
    }

    if (Array.isArray(body.vehicleUpdates) && body.vehicleUpdates.length > 0) {
      const updateMap = new Map(body.vehicleUpdates.map((u) => [u.id, u]));
      store.vehicles = store.vehicles.map((v: VehicleModel) => {
        const patch = updateMap.get(v.id);
        if (!patch) return v;
        return {
          ...v,
          ...(patch.name !== undefined ? { name: patch.name } : {}),
          ...(patch.badge !== undefined ? { badge: patch.badge } : {}),
          ...(patch.exShowroomRange !== undefined ? { exShowroomRange: patch.exShowroomRange } : {}),
          ...(patch.onRoadKochiRange !== undefined ? { onRoadKochiRange: patch.onRoadKochiRange } : {}),
          ...(patch.image !== undefined ? { image: patch.image } : {}),
        };
      });
    }

    await saveStoreData(store);

    return NextResponse.json({
      success: true,
      lastUpdated: store.lastUpdated,
    });
  } catch (error) {
    console.error('Failed to publish visual editor changes:', error);
    return NextResponse.json({ error: 'Failed to publish visual edits' }, { status: 500 });
  }
}
