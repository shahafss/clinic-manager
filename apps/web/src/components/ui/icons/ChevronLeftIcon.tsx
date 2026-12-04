import type { SVGProps, JSX } from 'react';

interface ChevronLeftIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function ChevronLeftIcon({ size = 16, ...props }: ChevronLeftIconProps): JSX.Element {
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
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}
