import { TreatmentTypesPageClient } from './TreatmentTypesPageClient';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Treatment Types' };

export default function TreatmentTypesPage(): JSX.Element {
  return <TreatmentTypesPageClient />;
}
