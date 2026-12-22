"use client";

import { useEffect } from 'react';
import { seedPublicStore } from '@/lib/publicStoreClient';
import type { PublicStoreData } from '@/lib/types/publicStore';

export default function PublicStoreHydrator({ data }: { data: PublicStoreData }) {
  useEffect(() => {
    seedPublicStore(data);
  }, [data]);

  return null;
}
