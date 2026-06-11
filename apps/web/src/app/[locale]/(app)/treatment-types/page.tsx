'use client';

import { TreatmentTypeForm } from '@/features/calendar/components/TreatmentTypeForm/TreatmentTypeForm';
import { TreatmentTypeList } from '@/features/calendar/components/TreatmentTypeList/TreatmentTypeList';
import {
  useCreateTreatmentType,
  useDeactivateTreatmentType,
  useTreatmentTypeList,
} from '@/features/calendar/api/useTreatmentTypes';

export default function TreatmentTypesPage() {
  const { data: treatmentTypes = [], isLoading } = useTreatmentTypeList();
  const createMutation = useCreateTreatmentType();
  const deactivateMutation = useDeactivateTreatmentType();

  return (
    <section className="flex flex-col gap-6 p-6 max-sm:p-4">
      <h1 className="text-xl font-bold text-ink m-0">Treatment Types</h1>

      <div className="grid [grid-template-columns:1fr_var(--sidebar-width)] gap-6 items-start max-sm:[grid-template-columns:1fr] max-sm:gap-5">
        <div className="min-w-0">
          {isLoading ? (
            <p>Loading…</p>
          ) : (
            <TreatmentTypeList
              treatmentTypes={treatmentTypes}
              onDeactivate={(id) => deactivateMutation.mutate(id)}
            />
          )}
        </div>

        <div className="p-5 bg-surface-2 border border-line rounded-lg">
          <h2 className="text-lg font-semibold text-ink m-0 mb-4">Add Treatment Type</h2>
          <TreatmentTypeForm
            onSubmit={(data) => createMutation.mutate(data)}
            isLoading={createMutation.isPending}
          />
          {createMutation.isError && (
            <p className="mt-3 text-sm text-status-alert">{createMutation.error.message}</p>
          )}
        </div>
      </div>
    </section>
  );
}
