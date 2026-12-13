'use client';

import { useTranslations } from 'next-intl';
import { useId, type JSX } from 'react';

import type { schemas } from '@clinic/shared';
import { formatBytes, isInlineViewableMime } from '@clinic/utils/attachment';

import { ActionMenu, type ActionMenuItem } from '@/components/ui/ActionMenu/ActionMenu';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { useIsMobile } from '@/lib/useIsMobile';

interface DocumentRowProps {
  readonly attachment: schemas.AttachmentResponse;
  /** The download link for this file is being prepared. */
  readonly downloadPending: boolean;
  readonly onView: () => void;
  readonly onDownload: () => void;
  readonly onDelete: () => void;
}

export function DocumentRow({
  attachment,
  downloadPending,
  onView,
  onDownload,
  onDelete,
}: DocumentRowProps): JSX.Element {
  const t = useTranslations('patients.profile.attachments');
  const isMobile = useIsMobile();
  const nameId = useId();

  const viewable = isInlineViewableMime(attachment.mimeType);
  const downloadLabel = downloadPending ? t('preparing') : t('download');

  const menuItems: readonly ActionMenuItem[] = [
    ...(viewable
      ? [
          {
            id: 'view',
            label: t('view'),
            icon: 'eye',
            onSelect: onView,
            attrs: { 'data-cy': 'attachment-view' },
          } satisfies ActionMenuItem,
        ]
      : []),
    {
      id: 'download',
      label: downloadLabel,
      icon: 'download',
      disabled: downloadPending,
      onSelect: onDownload,
      attrs: { 'data-cy': 'attachment-download' },
    },
    {
      id: 'delete',
      label: t('delete'),
      icon: 'trash',
      danger: true,
      onSelect: onDelete,
      attrs: { 'data-cy': 'attachment-delete' },
    },
  ];

  return (
    <div
      className="flex items-center gap-[12px] border-0 border-b border-solid border-pc-hair py-[11px] text-[14.5px] first:pt-0 last:border-b-0 last:pb-0"
      data-cy="attachment-item"
    >
      <Icon
        name={attachment.mimeType === 'application/pdf' ? 'file' : 'image'}
        size={20}
        className="shrink-0 text-pc-quiet"
      />
      <b
        id={nameId}
        className="min-w-0 truncate font-medium text-pc-plum"
        title={attachment.fileName}
      >
        <bdi>{attachment.fileName}</bdi>
      </b>
      <span className="shrink-0 tabular-nums text-pc-quiet max-[640px]:hidden">
        <bdi>{formatBytes(attachment.sizeBytes)}</bdi>
      </span>
      <div className="ms-auto flex shrink-0 items-center gap-[2px]">
        {isMobile ? (
          <ActionMenu
            label={t('fileActions', { fileName: attachment.fileName })}
            items={menuItems}
            triggerAttrs={{ 'data-cy': 'attachment-more' }}
          />
        ) : (
          <>
            {viewable && (
              <Button
                variant="quiet"
                iconOnly
                onClick={onView}
                aria-describedby={nameId}
                aria-label={t('view')}
                title={t('view')}
                data-cy="attachment-view"
              >
                <Icon name="eye" size={18} />
              </Button>
            )}
            <Button
              variant="quiet"
              iconOnly
              onClick={onDownload}
              disabled={downloadPending}
              aria-describedby={nameId}
              aria-label={downloadLabel}
              title={downloadLabel}
              data-cy="attachment-download"
            >
              <Icon name="download" size={18} />
            </Button>
            <Button
              variant="quiet"
              iconOnly
              onClick={onDelete}
              aria-describedby={nameId}
              aria-label={t('delete')}
              title={t('delete')}
              data-cy="attachment-delete"
            >
              <Icon name="trash" size={18} />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
