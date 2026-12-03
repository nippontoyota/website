import { getStoreData } from '@/lib/server/db';
import LeadsManager from '@/components/admin/LeadsManager';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  const store = await getStoreData();

  const summaryStats = {
    availableModels: store.vehicles.filter((v) => v.status === 'AVAILABLE').length,
    totalModels: store.vehicles.length,
    brochuresCount: store.vehicles.filter((v) => Boolean(v.brochureUrl)).length,
    branchesCount: store.branches.length,
  };

  return <LeadsManager initialLeads={store.leads} summaryStats={summaryStats} />;
}
