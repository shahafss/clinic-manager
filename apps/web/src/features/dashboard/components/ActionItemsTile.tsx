'use client';

import { useTranslations } from 'next-intl';

import { SectionHead } from './SectionHead';
import { ActionGroup } from './ActionGroup';
import type { ActionGroupItem } from './ActionGroup';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_SOAP_MISSING, PLACEHOLDER_NEEDS_SCHEDULE } from '../placeholderData';
import styles from './ActionItemsTile.module.css';

/**
 * Gap tile: SOAP-note + scheduling action items. Illustrative placeholder data
 * behind a "Coming Soon" overlay until the M8.1 endpoint exists (FR-110, D1).
 */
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
    <section className={`${styles.tile} cm-rise`} aria-label={t('actionItems.title')}>
      <ComingSoonOverlay />

      <SectionHead titleKey="actionItems.title" subKey="actionItems.sub" icon="note" />

      <div className={styles.groups}>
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
