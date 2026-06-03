import styles from './RouteLoadingSpinner.module.css';

export function RouteLoadingSpinner(): JSX.Element {
  return (
    <div className={`${styles.root} cm-root`}>
      <div className={styles.spinner} role="status" aria-label="Loading" />
    </div>
  );
}
