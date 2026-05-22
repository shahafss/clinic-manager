import styles from './FeatureCard.module.css';

export interface FeatureCardProps {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

const ICON_MAP: Record<string, string> = {
  calendar: '📅',
  users: '👥',
  bell: '🔔',
  receipt: '🧾',
};

export function FeatureCard({ icon, title, description }: FeatureCardProps): JSX.Element {
  return (
    <article className={styles.root} data-testid="feature-card">
      <div className={styles.icon} aria-hidden="true">
        {ICON_MAP[icon] ?? '✦'}
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
    </article>
  );
}
