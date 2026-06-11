import { getTranslations } from 'next-intl/server';

const ROW_INDICES = ['0', '1', '2', '3'] as const;
const ROW_STATUS_TONE: Record<string, 'teal' | 'ink' | 'mute'> = {
  '0': 'teal',
  '1': 'ink',
  '2': 'mute',
  '3': 'teal',
};
const ROW_INITIAL_TONE: Record<string, 1 | 2 | 3 | 4> = {
  '0': 1,
  '1': 2,
  '2': 3,
  '3': 4,
};

// Avatar color variants mapped to Heartwood tokens
const AVATAR_CLS: Record<1 | 2 | 3 | 4, string> = {
  1: 'bg-[var(--color-blush)] text-[#6f3d24]',
  2: 'bg-[var(--color-teal-soft)] text-[#2f4a47]',
  3: 'bg-[var(--color-clay-soft)] text-[var(--color-clay-deep)]',
  4: 'bg-[var(--color-bone-deep)] text-ink',
};

// Status pill variants
const PILL_CLS: Record<'teal' | 'ink' | 'mute', string> = {
  teal: 'bg-[var(--color-teal-soft)] text-[var(--color-teal-deep)] border border-[rgb(94_143_137/0.25)]',
  ink: 'bg-ink text-[var(--color-bone-soft)] border-transparent',
  mute: 'bg-[var(--color-bone)] text-[var(--color-slate-500)] border border-[var(--color-line)]',
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

export async function HeroComposition(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.hero.composition');

  return (
    <div
      className="relative w-full min-h-[32.5rem] max-md:min-h-[26rem]"
      data-testid="hero-composition"
    >
      {/* Schedule card */}
      <article
        className="relative z-[2] bg-surface border border-[var(--color-line)] rounded-lg shadow-lg mt-8 ms-8 max-md:mt-3 max-md:ms-0 max-md:[transform:none]"
        style={{
          paddingBlock: '1.375rem 0.875rem',
          paddingInline: '1.375rem',
          transform: 'rotate(-0.8deg)',
        }}
        data-testid="hero-composition-schedule"
      >
        {/* Schedule header */}
        <header className="flex items-end justify-between mb-3 pb-3 border-b border-b-[var(--color-line-soft)]">
          <div>
            <div className="text-[0.65625rem] font-medium tracking-[0.12em] uppercase text-[var(--color-slate-400)] mb-[6px]">
              {t('todayLabel')}
            </div>
            <div className="font-[var(--font-serif),Georgia,serif] italic text-[1.875rem] text-ink leading-none tracking-[-0.015em]">
              {t('today')}
            </div>
          </div>
          <div
            className="font-[var(--font-serif),Georgia,serif] italic text-[2.75rem] text-clay leading-none tracking-[-0.03em]"
            aria-label={t('countSuffix')}
          >
            4
          </div>
        </header>

        {/* Appointment rows */}
        <ul className="flex flex-col list-none m-0 p-0">
          {ROW_INDICES.map((idx) => {
            const tone = ROW_STATUS_TONE[idx]!;
            const initialTone = ROW_INITIAL_TONE[idx]!;
            const name = t(`rows.${idx}.name`);
            const isOn = idx === '1';
            return (
              <li
                key={idx}
                className={`grid [grid-template-columns:auto_1fr_auto] gap-3 items-center py-3 px-[6px] -mx-[6px] rounded-md relative ${
                  isOn
                    ? 'bg-[var(--color-bone)] border-t border-t-[var(--color-line)] border-b border-b-[var(--color-line)]'
                    : '[&+li]:border-t [&+li]:border-t-[var(--color-line-soft)]'
                }`}
              >
                <span className="font-medium text-[0.75rem] leading-none text-[var(--color-slate-500)] tracking-[0.02em] w-[2.75rem] [font-variant-numeric:tabular-nums]">
                  {t(`rows.${idx}.time`)}
                </span>
                <span className="inline-flex items-center gap-[0.6875rem] min-w-0">
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-semibold text-[0.6875rem] leading-none tracking-[0.04em] flex-none border border-[var(--color-line)] ${AVATAR_CLS[initialTone]}`}
                    aria-hidden="true"
                  >
                    {initials(name)}
                  </span>
                  <span className="inline-flex flex-col gap-[2px]">
                    <span className="font-semibold text-[0.84375rem] leading-[1.2] text-ink">
                      {name}
                    </span>
                    <span className="font-medium text-[0.71875rem] leading-[1.2] text-[var(--color-slate-500)]">
                      {t(`rows.${idx}.subtitle`)}
                    </span>
                  </span>
                </span>
                <span
                  className={`font-medium text-[0.625rem] leading-none tracking-[0.08em] uppercase py-[5px] px-[9px] rounded-pill whitespace-nowrap border ${PILL_CLS[tone]}`}
                >
                  {t(`rows.${idx}.status`)}
                </span>
              </li>
            );
          })}
        </ul>
      </article>

      {/* SOAP note card */}
      <aside
        className="absolute z-[3] bg-[var(--color-bone-soft)] border border-[var(--color-line)] rounded-md shadow-md text-[0.78125rem] leading-[1.4] text-[var(--color-slate-700)] py-3 px-4 max-md:w-[14rem] max-md:[inset-inline-start:-0.5rem] max-md:[transform:rotate(-2deg)]"
        style={{
          insetBlockEnd: '-1.375rem',
          insetInlineStart: '-1.75rem',
          inlineSize: '17rem',
          transform: 'rotate(-3deg)',
        }}
        data-testid="hero-composition-soap"
        aria-label={t('soap.eyebrow')}
      >
        <header className="flex items-center justify-between mb-2 pb-2 border-b border-b-dashed border-b-[var(--color-line)]">
          <span className="font-medium text-[0.625rem] leading-none tracking-[0.12em] uppercase text-[var(--color-slate-500)]">
            {t('soap.eyebrow')}
          </span>
          <span className="font-[var(--font-serif),Georgia,serif] italic text-clay text-[0.875rem]">
            {t('soap.date')}
          </span>
        </header>
        <p className="m-0 mb-1">
          <b className="font-bold text-ink me-1">S.</b> {t('soap.subjective')}
        </p>
        <p className="m-0 mb-1">
          <b className="font-bold text-ink me-1">O.</b> {t('soap.objective')}
        </p>
        <footer className="mt-2 pt-2 border-t border-t-dashed border-t-[var(--color-line)] font-medium text-[0.65625rem] leading-none text-[var(--color-slate-500)] inline-flex items-center gap-[6px]">
          <span
            className="w-[6px] h-[6px] rounded-full bg-[var(--color-teal)] animate-cm-pulse-dot motion-reduce:animate-none"
            aria-hidden="true"
          />
          {t('soap.foot')}
        </footer>
      </aside>

      {/* Spinning seal ornament */}
      <div
        className="absolute z-[4] w-[6.75rem] h-[6.75rem] animate-cm-spin-slow motion-reduce:animate-none max-md:w-20 max-md:h-20 max-md:[inset-block-start:-0.5rem] max-md:[inset-inline-end:0]"
        style={{ insetBlockStart: '-1rem', insetInlineEnd: '-0.5rem' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 80 80" width="100%" height="100%">
          <defs>
            <path id="hcSealCircle" d="M40,40 m-30,0 a30,30 0 1,1 60,0 a30,30 0 1,1 -60,0" />
          </defs>
          <text
            fontSize="7.6"
            fontFamily="var(--font-sans-display), sans-serif"
            fontWeight="500"
            letterSpacing="3.4"
            fill="var(--color-ink)"
          >
            <textPath href="#hcSealCircle" startOffset="0">
              {t('seal')}
            </textPath>
          </text>
          <g transform="translate(40 40)">
            <circle r="13" fill="var(--color-clay)" />
            <path
              d="M-5 0 L-1.5 4 L6 -4.5"
              stroke="var(--color-bone-soft)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      {/* Reminder badge */}
      <div
        className="absolute z-[3] inline-flex items-center gap-3 bg-surface border border-[var(--color-line)] rounded-md shadow-md py-2 px-4"
        style={{
          insetBlockEnd: '5rem',
          insetInlineEnd: '-1.25rem',
          transform: 'rotate(2.2deg)',
        }}
        aria-label={t('reminder.title')}
      >
        <span
          className="w-2 h-2 rounded-full bg-[var(--color-teal)] shadow-[0_0_0_4px_rgb(94_143_137/0.18)]"
          aria-hidden="true"
        />
        <span className="inline-flex flex-col gap-[2px]">
          <span className="font-semibold text-[0.75rem] leading-none text-ink">
            {t('reminder.title')}
          </span>
          <span className="font-medium text-[0.6875rem] leading-none text-[var(--color-slate-500)]">
            {t('reminder.subtitle')}
          </span>
        </span>
      </div>
    </div>
  );
}
