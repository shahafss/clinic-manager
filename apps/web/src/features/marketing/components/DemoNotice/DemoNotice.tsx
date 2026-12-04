import { getTranslations } from 'next-intl/server';

import type { JSX } from 'react';

/** Small notice that the product screens show fictional demo data. */
export async function DemoNotice(): Promise<JSX.Element> {
  const t = await getTranslations('marketing');

  return (
    <p
      data-testid="demo-notice"
      className="m-0 bg-white px-[16px] pb-[56px] pt-[22px] text-center text-[13px] text-pc-quiet"
    >
      {t('demoNotice')}
    </p>
  );
}
