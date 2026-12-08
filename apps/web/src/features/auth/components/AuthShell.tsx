import type { JSX, ReactNode } from 'react';

import { Card } from '@/components/ui/Card/Card';
import { ErrorTooltip } from '@/components/ui/ErrorTooltip/ErrorTooltip';
import { PastelBand } from '@/components/ui/PastelBand/PastelBand';

interface AuthShellProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly formError?: string | undefined;
  readonly children?: ReactNode;
  readonly footer?: ReactNode;
}

/**
 * Page frame of the four auth pages: pastel band, one card, the page's only `<h1>`.
 * The form error is a tooltip over the gap above the form area, so an error never
 * changes the card's height (decision D15).
 */
export function AuthShell({
  title,
  subtitle,
  formError,
  children,
  footer,
}: AuthShellProps): JSX.Element {
  // The form area has a 16px margin on top of the card's 16px gap: together the fixed 32px band that holds the form-error tooltip (D15). Its 4px top padding keeps a first field's tooltip (about 8px above its input) below that tooltip.
  const hasBody = children !== undefined || formError !== undefined;
  return (
    <PastelBand as="main" shapes="auth" minHeight="page" className="pc-ui font-pc">
      <Card
        data-testid="auth-card"
        className="grid w-full max-w-[420px] gap-[16px] px-[20px] pb-[22px] pt-[24px] text-start sm:px-[32px] sm:pb-[28px] sm:pt-[32px]"
      >
        <h1 className="m-0 text-[22px] font-bold leading-[1.25] text-pc-plum sm:text-[26px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="m-0 -mt-[10px] text-[15px] leading-[1.5] text-pc-quiet">{subtitle}</p>
        ) : null}
        {hasBody ? (
          <div className="relative mt-[16px] grid gap-[16px] pt-[4px]">
            {formError ? (
              <ErrorTooltip
                id="auth-form-error-message"
                placement="above-start"
                data-testid="auth-form-error"
              >
                {formError}
              </ErrorTooltip>
            ) : null}
            {children}
          </div>
        ) : null}
        {footer ? <p className="m-0 text-center text-[14px] text-pc-quiet">{footer}</p> : null}
      </Card>
    </PastelBand>
  );
}
