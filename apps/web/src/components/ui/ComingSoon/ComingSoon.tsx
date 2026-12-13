import type { JSX, ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/Badge/Badge';
import { CenteredMessage } from '@/components/ui/CenteredMessage/CenteredMessage';
import { Icon } from '@/components/ui/Icon/Icon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

interface ComingSoonPageProps {
  readonly layout?: 'page';
  readonly icon: IconName;
  readonly title: string;
  readonly body: string;
  readonly action?: ReactNode;
}

/** The one-row body of a record section; its title row belongs to the section. */
interface ComingSoonSectionProps {
  readonly layout: 'section';
  readonly icon: IconName;
  readonly body: string;
}

type ComingSoonProps = ComingSoonPageProps | ComingSoonSectionProps;

export function ComingSoon(props: ComingSoonProps): JSX.Element {
  const t = useTranslations('comingSoon');
  const { icon, body } = props;
  if (props.layout === 'section') {
    return (
      <div className="flex items-center gap-[12px] pt-[6px] pb-[2px] font-pc">
        <span
          aria-hidden="true"
          className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[9px] bg-pc-fill text-pc-quiet"
        >
          <Icon name={icon} size={20} />
        </span>
        <p className="m-0 text-[14px] text-pc-quiet">{body}</p>
      </div>
    );
  }
  return (
    <CenteredMessage
      icon={<Icon name={icon} size={38} />}
      eyebrow={
        <Badge tone="soon" data-testid="coming-soon-badge">
          {t('badge')}
        </Badge>
      }
      title={props.title}
      actions={props.action}
    >
      {body}
    </CenteredMessage>
  );
}
