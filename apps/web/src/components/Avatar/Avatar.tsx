import { getEmailInitial, pickAvatarColorVariant } from '@clinic/utils/avatar';

import styles from './Avatar.module.css';

interface AvatarProps {
  readonly email: string;
}

export function Avatar({ email }: AvatarProps): JSX.Element {
  const initial = getEmailInitial(email);
  const variant = pickAvatarColorVariant(email);

  return (
    <span
      className={`${styles.root} ${styles[`color-${variant}`]}`}
      data-testid="user-avatar"
      aria-label={`Avatar for ${email}`}
    >
      {initial}
    </span>
  );
}
