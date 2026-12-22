import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function AdminRootPage() {
  redirect('/team-portal/visual-editor');
}
