'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

export interface CalendarWeekModeToggleProps {
  mode: 'agenda' | 'columns';
  onChange: (mode: 'agenda' | 'columns') => void;
}

const segmentBase =
  'px-4 py-1.5 rounded-pill text-sm font-semibold transition-colors duration-fast cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra';

export function CalendarWeekModeToggle({ mode, onChange }: CalendarWeekModeToggleProps) {
  const t = useTranslations('calendar');

  return (
    <div className="flex items-center rounded-pill bg-surface-3 border border-line p-0.5">
      <button
        type="button"
        className={clsx(
          segmentBase,
          mode === 'agenda'
            ? 'bg-surface text-ink font-bold shadow-sm'
            : 'text-ink-3 hover:text-ink-2',
        )}
        onClick={() => onChange('agenda')}
        data-cy="calendar-weekmode-agenda"
      >
        {t('agendaMode')}
      </button>
      <button
        type="button"
        className={clsx(
          segmentBase,
          mode === 'columns'
            ? 'bg-surface text-ink font-bold shadow-sm'
            : 'text-ink-3 hover:text-ink-2',
        )}
        onClick={() => onChange('columns')}
        data-cy="calendar-weekmode-columns"
      >
        {t('columnsMode')}
      </button>
    </div>
  );
}
