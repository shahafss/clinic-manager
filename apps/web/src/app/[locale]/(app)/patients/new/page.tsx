import { NewPatientPageClient } from './NewPatientPageClient';

import type { JSX } from 'react';

export const metadata = { title: 'New patient' };

export default function NewPatientPage(): JSX.Element {
  return <NewPatientPageClient />;
}
