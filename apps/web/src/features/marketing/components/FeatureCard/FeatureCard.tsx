import clsx from 'clsx';

export interface FeatureCardProps {
  readonly icon: string;
  readonly n: string;
  readonly tag: string;
  readonly title: string;
  readonly description: string;
  readonly cardCta: string;
  readonly wide?: boolean;
}

const ICON_MAP: Record<string, string> = {
  calendar: '📅',
  users: '👥',
  note: '📝',
  lock: '🔒',
  bell: '🔔',
  receipt: '🧾',
};

export function FeatureCard({
  icon,
  n,
  tag,
  title,
  description,
  cardCta,
  wide = false,
}: FeatureCardProps): JSX.Element {
  return (
    <article
      className={clsx(
        'group relative bg-[var(--color-bone-soft)] border border-[var(--color-line)] rounded-xl py-7 px-7 flex flex-col min-h-[22rem] overflow-hidden',
        'transition-[transform,box-shadow,border-color,background] duration-slow ease-slow',
        'hover:-translate-y-1 hover:bg-surface hover:shadow-md hover:border-[rgb(31_42_51/0.18)]',
        'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        wide &&
          'min-[1025px]:col-span-2 min-[1025px]:[background:linear-gradient(180deg,var(--surface),var(--color-bone-soft))]',
      )}
      data-testid="feature-card"
      data-wide={wide ? 'true' : 'false'}
    >
      <header className="flex items-center justify-between mb-5">
        <span
          className="font-[var(--font-serif),Georgia,serif] italic text-[1.75rem] text-clay leading-none tracking-[-0.02em]"
          aria-hidden="true"
        >
          {n}
        </span>
        <span className="text-[0.65625rem] font-medium tracking-[0.12em] uppercase text-[var(--color-slate-500)] py-[6px] px-[10px] rounded-pill border border-[var(--color-line)] bg-[var(--color-bone)]">
          {tag}
        </span>
      </header>
      <div className="text-[2rem] leading-none mb-4" aria-hidden="true">
        {ICON_MAP[icon] ?? '✦'}
      </div>
      <h3
        className={clsx(
          'm-0 mb-2 font-display font-medium tracking-[-0.02em] leading-[1.18] text-ink',
          wide
            ? 'min-[1025px]:text-[1.875rem] min-[1025px]:tracking-[-0.025em] text-[1.375rem]'
            : 'text-[1.375rem]',
        )}
      >
        {title}
      </h3>
      <p className="m-0 mb-auto pb-5 text-[0.90625rem] leading-[1.55] text-[var(--color-slate-700)] [text-wrap:pretty] max-w-[36em]">
        {description}
      </p>
      <span className="inline-flex items-center gap-[6px] font-medium text-[0.8125rem] leading-none text-ink self-start pb-[3px] border-b border-b-ink transition-[gap,color,border-color] duration-slow ease-slow group-hover:text-[var(--color-clay-deep)] group-hover:border-b-[var(--color-clay-deep)] group-hover:gap-3 motion-reduce:transition-none">
        {cardCta}
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h13M13 6l6 6-6 6" />
        </svg>
      </span>
    </article>
  );
}
