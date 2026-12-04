import { getLocale, getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';
import { getCurrentYear } from '@clinic/utils/date';
import { hasLegalPage } from '@clinic/utils/marketing';

import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Link } from '@/i18n/routing';

import { LEGAL_PAGES_AVAILABLE } from '../../legal';
import { Wordmark } from '../Wordmark/Wordmark';
import { FooterAccountLinks } from './FooterAccountLinks';

import type { JSX } from 'react';

const LINK_CLASSES = 'text-pc-footer-text no-underline hover:underline hover:underline-offset-4';

/** Plum footer: wordmark, anchors and account links, language switcher, copyright and legal links. */
export async function MarketingFooter(): Promise<JSX.Element> {
  const tMarketing = await getTranslations('marketing');
  const tFooter = await getTranslations('marketing.footer');
  const tHeader = await getTranslations('header');
  const tLang = await getTranslations('languageSwitcher');
  const currentLocale = LocaleSchema.catch(DEFAULT_LOCALE).parse(await getLocale());
  const showPrivacy = hasLegalPage(LEGAL_PAGES_AVAILABLE, currentLocale, 'privacy');
  const showTerms = hasLegalPage(LEGAL_PAGES_AVAILABLE, currentLocale, 'terms');

  return (
    <footer
      data-testid="site-footer"
      className="bg-pc-plum pb-[34px] pt-[44px] text-[15.5px] text-pc-footer-text"
    >
      <div className="mx-auto max-w-[1240px] px-[16px] sm:px-[24px]">
        <div className="flex flex-col items-start gap-[24px] lg:flex-row lg:items-center lg:gap-[40px]">
          <Link
            href="/#top"
            aria-label={tHeader('guest.homeAria', { brand: tMarketing('wordmark') })}
            className="no-underline"
          >
            <Wordmark tone="onPlum" />
          </Link>
          <nav
            aria-label={tFooter('navLabel')}
            className="flex flex-wrap gap-x-[30px] gap-y-[12px] lg:ms-auto"
          >
            <Link href="/#features" className={LINK_CLASSES}>
              {tHeader('guest.features')}
            </Link>
            <Link href="/#security" className={LINK_CLASSES}>
              {tHeader('guest.security')}
            </Link>
            <Link href="/#faq" className={LINK_CLASSES}>
              {tHeader('guest.faq')}
            </Link>
            <FooterAccountLinks />
          </nav>
          <LanguageSwitcher
            tone="onPlum"
            testId="footer-language-switcher"
            currentLocale={currentLocale}
            label={tLang('label')}
          />
        </div>
        <div className="mt-[30px] flex flex-col gap-[12px] border-0 border-t border-solid border-white/[0.16] pt-[22px] text-[14px] text-pc-footer-muted sm:flex-row sm:justify-between">
          <span>
            {tFooter('copyright', { year: getCurrentYear(), brand: tMarketing('wordmark') })}
          </span>
          {showPrivacy || showTerms ? (
            <nav
              aria-label={tFooter('legalLabel')}
              className="flex flex-wrap gap-x-[26px] gap-y-[8px]"
            >
              {showPrivacy ? (
                <Link href="/privacy" className={LINK_CLASSES} data-testid="footer-privacy">
                  {tFooter('privacy')}
                </Link>
              ) : null}
              {showTerms ? (
                <Link href="/terms" className={LINK_CLASSES} data-testid="footer-terms">
                  {tFooter('terms')}
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
