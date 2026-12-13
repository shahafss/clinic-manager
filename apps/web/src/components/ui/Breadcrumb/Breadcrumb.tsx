import type { JSX } from 'react';

import { Icon } from '@/components/ui/Icon/Icon';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { TEXT_LINK_CLASSES } from '@/components/ui/TextLink/textLinkClasses';
import { Link } from '@/i18n/routing';

interface BreadcrumbItem {
  readonly label: string;
  /** Without an `href` the item is plain text; an item with an `href` is a link even when it is the last one. */
  readonly href?: string;
  /** Shows a skeleton bar instead of the label (the name is still loading). */
  readonly loading?: boolean;
}

interface BreadcrumbProps {
  /** The accessible name of the navigation. */
  readonly label: string;
  readonly items: readonly BreadcrumbItem[];
}

export function Breadcrumb({ label, items }: BreadcrumbProps): JSX.Element {
  return (
    <nav aria-label={label} className="font-pc text-[13.5px] text-pc-quiet">
      <ol className="m-0 flex list-none items-center gap-[8px] p-0">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${index}-${item.label}`} className="flex min-w-0 items-center gap-[8px]">
              {item.loading ? (
                <Skeleton className="h-[14px] w-[120px]" />
              ) : !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  title={item.label}
                  className="min-w-0 truncate"
                >
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className={TEXT_LINK_CLASSES}>
                  {item.label}
                </Link>
              )}
              {isLast ? null : (
                <>
                  <Icon name="left" size={14} className="hidden rtl:block" />
                  <Icon name="right" size={14} className="hidden ltr:block" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
