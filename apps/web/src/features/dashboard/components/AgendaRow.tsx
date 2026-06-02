'use client';

import type { CSSProperties } from 'react';
import type { schemas } from '@clinic/shared';

import { Avatar } from '../atoms/Avatar';
import { StatusChip } from '../atoms/StatusChip';
import styles from './AgendaRow.module.css';

/**
 * Shaped view-model for a single agenda row. Derived from `AgendaItem` inside
 * `AgendaTile` using `minutesBetween`, `initials`, and `appointmentStatusToChip`.
 */
export interface AgendaRowVM {
  id: string;
  /** Time string already formatted for the locale (e.g. "9:00 AM" / "09:00"). */
  time: string;
  durationMinutes: number;
  patientName: string;
  patientInitials: string;
  treatmentLabel: string;
  /** Hex / CSS color for the accent stripe, from treatmentType.color. */
  accentColor: string;
  status: schemas.AppointmentStatus;
}

interface AgendaRowProps {
  vm: AgendaRowVM;
}

export function AgendaRow({ vm }: AgendaRowProps): JSX.Element {
  const rowStyle: CSSProperties & Record<string, string> = {
    '--accent-color': vm.accentColor,
  };

  return (
    <li className={styles.row} style={rowStyle}>
      {/* Time */}
      <span className={`${styles.time} cm-num`}>{vm.time}</span>

      {/* Vertical accent stripe */}
      <span className={styles.stripe} aria-hidden="true" />

      {/* Avatar */}
      <Avatar initials={vm.patientInitials} color={vm.accentColor} size={34} />

      {/* Patient info */}
      <div className={styles.info}>
        <span className={styles.name}>{vm.patientName}</span>
        <span className={styles.treatment}>{vm.treatmentLabel}</span>
      </div>

      {/* Status chip */}
      <StatusChip status={vm.status} />
    </li>
  );
}
