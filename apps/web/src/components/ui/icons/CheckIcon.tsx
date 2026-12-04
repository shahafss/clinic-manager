import type { SVGProps, JSX } from 'react';

interface CheckIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function CheckIcon({ size = 16, ...props }: CheckIconProps): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
