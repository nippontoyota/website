import { NextResponse } from 'next/server';
import { getPublicStoreData } from '@/lib/server/db';

export async function GET() {
  try {
    const publicData = await getPublicStoreData();

    return NextResponse.json(publicData, {
      headers: {
        'Cache-Control': 'public, max-age=15, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching public store:', error);
    return NextResponse.json({ error: 'Failed to retrieve public catalog' }, { status: 500 });
  }
}
