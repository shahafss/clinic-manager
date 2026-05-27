import styles from './FeatureCard.module.css';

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
      className={`${styles.root} ${wide ? styles.wide : ''}`}
      data-testid="feature-card"
      data-wide={wide ? 'true' : 'false'}
    >
      <header className={styles.top}>
        <span className={styles.num} aria-hidden="true">
          {n}
        </span>
        <span className={styles.tag}>{tag}</span>
      </header>
      <div className={styles.icon} aria-hidden="true">
        {ICON_MAP[icon] ?? '✦'}
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      <span className={styles.cta}>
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
