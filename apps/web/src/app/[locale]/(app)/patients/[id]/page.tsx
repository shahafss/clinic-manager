import { PatientDetailPageClient } from './PatientDetailPageClient';

export const dynamic = 'force-dynamic';

interface PatientDetailPageProps {
  params: { id: string };
}

export default function PatientDetailPage({ params }: PatientDetailPageProps): JSX.Element {
  return <PatientDetailPageClient patientId={params.id} />;
}
