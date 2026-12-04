import { getLocale, getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';
import { hasLegalPage } from '@clinic/utils/marketing';

import { Link } from '@/i18n/routing';

import { SECURITY_KEYS } from '../../content';
import { LEGAL_PAGES_AVAILABLE } from '../../legal';
import { RICH_TEXT_TAGS } from '../../richText';
import { AngledShapes } from '../AngledShapes/AngledShapes';
import { SecurityPoint } from './SecurityPoint';

import type { JSX } from 'react';

/** Security and privacy: text column beside a white card of four points. */
export async function Security(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.security');
  const locale = LocaleSchema.catch(DEFAULT_LOCALE).parse(await getLocale());
  const showPrivacyLink = hasLegalPage(LEGAL_PAGES_AVAILABLE, locale, 'privacy');

  return (
    <section
      id="security"
      data-testid="section-security"
      data-entrance="start"
      className="relative scroll-mt-[var(--pc-header-h)] overflow-clip bg-white pb-[64px] pt-[56px] lg:pb-[100px] lg:pt-[92px]"
    >
      <AngledShapes placement="security" />
      <div className="relative mx-auto grid max-w-[1288px] grid-cols-[minmax(0,1fr)] items-center gap-[40px] px-[16px] sm:px-[24px] lg:grid-cols-[1fr_560px] lg:gap-[90px]">
        <div>
          <h2 className="m-0 text-[28px] font-bold leading-[1.22] tracking-[-0.012em] text-pc-plum [text-wrap:balance] sm:text-[34px]">
            {t('title')}
          </h2>
          <p className="mx-0 mb-0 mt-[16px] text-[17px] leading-[1.65]">
            {t.rich('lead', RICH_TEXT_TAGS)}
          </p>
          {showPrivacyLink ? (
            <Link
              href="/privacy"
              data-testid="security-privacy-link"
              className="mt-[20px] inline-block text-[16px] text-pc-teal-ink underline underline-offset-4"
            >
              {t('privacyLink')}
            </Link>
          ) : null}
        </div>
        <ul
          data-entrance-stagger
          className="m-0 list-none divide-y divide-solid divide-pc-hair rounded-[10px] bg-white px-[30px] py-[8px] shadow-pc-surface"
        >
          {SECURITY_KEYS.map((key) => (
            <SecurityPoint
              key={key}
              icon={key}
              title={t.rich(`items.${key}.title`, RICH_TEXT_TAGS)}
              body={t.rich(`items.${key}.body`, RICH_TEXT_TAGS)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
