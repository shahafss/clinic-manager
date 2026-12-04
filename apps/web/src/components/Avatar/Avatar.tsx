import { getEmailInitial, pickAvatarColorVariant } from '@clinic/utils/avatar';

import type { JSX } from 'react';

const COLOR_CLASSES: Record<string, string> = {
  mint: 'bg-sage-soft',
  lavender: 'bg-mist-soft',
  peach: 'bg-terra-soft',
  blush: 'bg-sand-soft',
  sky: 'bg-mist-soft',
  sage: 'bg-sage-soft',
};

interface AvatarProps {
  readonly email: string;
}

export function Avatar({ email }: AvatarProps): JSX.Element {
  const initial = getEmailInitial(email);
  const variant = pickAvatarColorVariant(email);

  return (
    <span
      className={`inline-flex items-center justify-center w-[2.25rem] h-[2.25rem] rounded-full text-sm font-bold text-ink select-none shrink-0 ${COLOR_CLASSES[variant] ?? 'bg-surface-2'}`}
      data-testid="user-avatar"
      aria-label={`Avatar for ${email}`}
    >
      {initial}
    </span>
  );
}
