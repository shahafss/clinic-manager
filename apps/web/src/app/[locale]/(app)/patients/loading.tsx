import { RouteLoadingSpinner } from '@/components/RouteLoadingSpinner/RouteLoadingSpinner';

import type { JSX } from 'react';

export default function PatientsLoading(): JSX.Element {
  return (
    <div className="pc-ui bg-pc-ground">
      <RouteLoadingSpinner />
    </div>
  );
}
