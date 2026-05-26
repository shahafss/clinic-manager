'use client';

import { TreatmentTypeForm } from '@/features/calendar/components/TreatmentTypeForm/TreatmentTypeForm';
import { TreatmentTypeList } from '@/features/calendar/components/TreatmentTypeList/TreatmentTypeList';
import {
  useCreateTreatmentType,
  useDeactivateTreatmentType,
  useTreatmentTypeList,
} from '@/features/calendar/api/useTreatmentTypes';

import styles from './TreatmentTypesPage.module.css';

export default function TreatmentTypesPage() {
  const { data: treatmentTypes = [], isLoading } = useTreatmentTypeList();
  const createMutation = useCreateTreatmentType();
  const deactivateMutation = useDeactivateTreatmentType();

  return (
    <section className={styles.page}>
      <h1 className={styles.heading}>Treatment Types</h1>

      <div className={styles.layout}>
        <div className={styles.listSection}>
          {isLoading ? (
            <p>Loading…</p>
          ) : (
            <TreatmentTypeList
              treatmentTypes={treatmentTypes}
              onDeactivate={(id) => deactivateMutation.mutate(id)}
            />
          )}
        </div>

        <div className={styles.formSection}>
          <h2 className={styles.subheading}>Add Treatment Type</h2>
          <TreatmentTypeForm
            onSubmit={(data) => createMutation.mutate(data)}
            isLoading={createMutation.isPending}
          />
          {createMutation.isError && (
            <p className={styles.errorMsg}>{createMutation.error.message}</p>
          )}
        </div>
      </div>
    </section>
  );
}
