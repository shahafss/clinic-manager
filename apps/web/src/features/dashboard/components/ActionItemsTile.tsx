'use client';

import { useTranslations } from 'next-intl';

import { SectionHead } from './SectionHead';
import { ActionGroup } from './ActionGroup';
import type { ActionGroupItem } from './ActionGroup';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_SOAP_MISSING, PLACEHOLDER_NEEDS_SCHEDULE } from '../placeholderData';

export function ActionItemsTile(): JSX.Element {
  const t = useTranslations('dashboard');

  const soapItems: ActionGroupItem[] = PLACEHOLDER_SOAP_MISSING.map((x) => ({
    ...x,
    ctaKey: 'actionItems.add',
  }));

  const scheduleItems: ActionGroupItem[] = PLACEHOLDER_NEEDS_SCHEDULE.map((x) => ({
    ...x,
    ctaKey: 'actionItems.book',
  }));

  return (
    <section
      className="cm-rise relative bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-5"
      aria-label={t('actionItems.title')}
    >
      <ComingSoonOverlay />

      <SectionHead titleKey="actionItems.title" subKey="actionItems.sub" icon="note" />

      <div className="flex flex-col gap-5">
        <ActionGroup
          labelKey="actionItems.soapGapLabel"
          tone="var(--terra)"
          count={soapItems.length}
          items={soapItems}
        />
        <ActionGroup
          labelKey="actionItems.scheduleGapLabel"
          tone="var(--gold)"
          count={scheduleItems.length}
          items={scheduleItems}
        />
      </div>
    </section>
  );
}
