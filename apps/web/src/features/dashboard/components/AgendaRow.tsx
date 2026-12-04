'use client';

import type { CSSProperties, JSX } from 'react';
import type { schemas } from '@clinic/shared';

import { Avatar } from '../atoms/Avatar';
import { StatusChip } from '../atoms/StatusChip';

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
    <li
      className="flex items-center gap-[10px] py-[10px] border-b border-line last:border-b-0 list-none transition-colors duration-[150ms] ease-linear rounded-sm hover:bg-surface-2"
      style={rowStyle}
    >
      {/* Time — RTL-aware: text-end aligns right in LTR, left in RTL */}
      <span className="cm-num text-sm font-semibold text-ink-2 w-12 flex-shrink-0 text-end">
        {vm.time}
      </span>

      {/* Vertical accent stripe — colour via --accent-color CSS var */}
      <span
        className="w-[3px] h-9 rounded-pill flex-shrink-0"
        style={{ background: 'var(--accent-color, var(--terra))' }}
        aria-hidden="true"
      />

      {/* Avatar */}
      <Avatar initials={vm.patientInitials} color={vm.accentColor} size={34} />

      {/* Patient info */}
      <div className="flex-1 min-w-0 flex flex-col gap-px">
        <span className="text-base font-semibold text-ink overflow-hidden text-ellipsis whitespace-nowrap">
          {vm.patientName}
        </span>
        <span className="text-sm text-ink-3 overflow-hidden text-ellipsis whitespace-nowrap">
          {vm.treatmentLabel}
        </span>
      </div>

      {/* Status chip */}
      <StatusChip status={vm.status} />
    </li>
  );
}
