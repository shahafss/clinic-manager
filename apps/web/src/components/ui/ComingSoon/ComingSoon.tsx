import type { JSX, ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { CenteredMessage } from '@/components/ui/CenteredMessage/CenteredMessage';
import { Icon } from '@/components/ui/Icon/Icon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

interface ComingSoonProps {
  readonly icon: IconName;
  readonly title: string;
  readonly body: string;
  readonly action?: ReactNode;
}

export function ComingSoon({ icon, title, body, action }: ComingSoonProps): JSX.Element {
  const t = useTranslations('comingSoon');
  return (
    <CenteredMessage
      icon={<Icon name={icon} size={38} />}
      eyebrow={
        <span
          data-testid="coming-soon-badge"
          className="inline-flex h-[22px] items-center rounded-pc-sm bg-pc-lavender px-[8px] text-[12.5px] font-medium text-pc-soon-ink"
        >
          {t('badge')}
        </span>
      }
      title={title}
      actions={action}
    >
      {body}
    </CenteredMessage>
  );
}
