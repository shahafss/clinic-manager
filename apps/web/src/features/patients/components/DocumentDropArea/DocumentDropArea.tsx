'use client';

import { useTranslations } from 'next-intl';
import { useState, type DragEvent, type JSX } from 'react';

import clsx from 'clsx';

import { Icon } from '@/components/ui/Icon/Icon';

interface DocumentDropAreaProps {
  /** Today's drop handler: it prevents the default and uploads the first file. */
  readonly onDrop: (event: DragEvent) => void;
  /** Opens the file picker. */
  readonly onChoose: () => void;
  readonly disabled: boolean;
}

export function DocumentDropArea({
  onDrop,
  onChoose,
  disabled,
}: DocumentDropAreaProps): JSX.Element {
  const t = useTranslations('patients.profile.attachments');
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div
      className={clsx(
        'flex items-center justify-center gap-[12px] rounded-pc-lg border-[1.5px] border-dashed px-[18px] py-[16px] text-[14px] text-pc-quiet transition-colors duration-150 ease-pc motion-reduce:transition-none',
        isDragging ? 'border-pc-teal bg-pc-teal-soft' : 'border-pc-field bg-white',
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        setIsDragging(false);
        onDrop(event);
      }}
    >
      <Icon name="upload" size={22} className="shrink-0" />
      <div className="min-w-0">
        <p className="m-0">
          {t('dropHint')}{' '}
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 font-pc text-[14px] font-medium text-pc-teal-ink hover:underline active:underline disabled:cursor-not-allowed disabled:text-pc-quiet disabled:no-underline"
            onClick={onChoose}
            disabled={disabled}
            data-cy="attachment-select-btn"
          >
            {t('choose')}
          </button>
        </p>
        <p className="m-0 text-[13px]">{t('limits')}</p>
      </div>
    </div>
  );
}
