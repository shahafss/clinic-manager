import { PatientsPageClient } from './PatientsPageClient';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Patients' };

export default function PatientsPage(): JSX.Element {
  return <PatientsPageClient />;
}
