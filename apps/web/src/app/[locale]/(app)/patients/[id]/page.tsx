import type { JSX } from 'react';

import { PatientDetailPageClient } from './PatientDetailPageClient';

export const dynamic = 'force-dynamic';

interface PatientDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PatientDetailPage({
  params,
}: PatientDetailPageProps): Promise<JSX.Element> {
  const { id } = await params;
  return <PatientDetailPageClient patientId={id} />;
}
