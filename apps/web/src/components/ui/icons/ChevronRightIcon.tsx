import type { SVGProps, JSX } from 'react';

interface ChevronRightIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function ChevronRightIcon({ size = 16, ...props }: ChevronRightIconProps): JSX.Element {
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
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}
