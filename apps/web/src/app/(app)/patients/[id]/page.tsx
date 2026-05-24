import { PatientDetailPageClient } from './PatientDetailPageClient';

export const dynamic = 'force-dynamic';

interface PatientDetailPageProps {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function PatientDetailPage({
  params,
  searchParams,
}: PatientDetailPageProps): JSX.Element {
  return <PatientDetailPageClient patientId={params.id} editing={searchParams.edit === '1'} />;
}
