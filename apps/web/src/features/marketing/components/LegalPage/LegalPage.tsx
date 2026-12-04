import type { LegalDocument } from '../../legalSchema';

import type { JSX } from 'react';

interface LegalPageProps {
  readonly document: LegalDocument;
}

/** Privacy policy / terms of use: title, updated line and ordered sections at a 760px reading width. */
export function LegalPage({ document }: LegalPageProps): JSX.Element {
  return (
    <main
      data-testid="legal-page"
      className="mx-auto max-w-[760px] px-[16px] pb-[64px] pt-[48px] sm:px-[24px] lg:pb-[96px] lg:pt-[72px]"
    >
      <h1 className="m-0 text-[34px] font-bold leading-[1.18] tracking-[-0.012em] text-pc-plum sm:text-[44px]">
        {document.title}
      </h1>
      <p className="mx-0 mb-0 mt-[12px] text-[14px] text-pc-quiet">{document.updated}</p>
      {document.sections.map((section, sectionIndex) => (
        <section key={`${sectionIndex}-${section.heading}`} className="mt-[36px]">
          <h2 className="m-0 text-[22px] font-bold leading-[1.3] text-pc-plum sm:text-[26px]">
            {section.heading}
          </h2>
          {section.body.map((paragraph, paragraphIndex) => (
            <p key={paragraphIndex} className="mx-0 mb-0 mt-[14px] text-[17px] leading-[1.7]">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
