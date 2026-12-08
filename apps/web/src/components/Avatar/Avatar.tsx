import { getEmailInitial } from '@clinic/utils/avatar';

import type { JSX } from 'react';

interface AvatarProps {
  readonly email: string;
}

export function Avatar({ email }: AvatarProps): JSX.Element {
  const initial = getEmailInitial(email);

  return (
    <span
      className="inline-flex h-[38px] w-[38px] shrink-0 select-none items-center justify-center rounded-full bg-pc-plum font-pc text-[13px] font-semibold text-white"
      data-testid="user-avatar"
      aria-label={`Avatar for ${email}`}
    >
      {initial}
    </span>
  );
}
