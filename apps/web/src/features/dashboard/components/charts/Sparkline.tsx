'use client';

import { useEffect, useRef, useId } from 'react';

import { sparklinePoints, sparklinePath } from '@clinic/utils/dashboard';

import styles from './Sparkline.module.css';

interface SparklineProps {
  data: number[];
  /** CSS color value passed as --spark-color. Default: var(--terra). */
  color?: string;
  width?: number;
  height?: number;
  fillArea?: boolean;
  /** Accessible title for the SVG (omit for decorative sparklines). */
  titleKey?: string;
}

export function Sparkline({
  data,
  color,
  width = 132,
  height = 40,
  fillArea = true,
  titleKey,
}: SparklineProps): JSX.Element {
  const gradientId = useId();
  const pathRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);

  const pad = 3;
  const points = sparklinePoints(data, width, height, pad);
  const linePath = sparklinePath(points);

  const lastPt = points[points.length - 1];

  // Area path: extend the line path down to baseline and close
  const areaPath =
    points.length > 0 && lastPt
      ? `${linePath} L${(width - pad).toFixed(2)} ${(height - pad).toFixed(2)} L${pad} ${(height - pad).toFixed(2)} Z`
      : '';

  useEffect(() => {
    const path = pathRef.current;
    if (!path || data.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const len = path.getTotalLength();
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);

    if (reducedMotion) {
      path.style.strokeDashoffset = '0';
      if (areaRef.current) areaRef.current.style.opacity = '1';
      if (dotRef.current) dotRef.current.style.opacity = '1';
      return;
    }

    // Trigger draw animation
    requestAnimationFrame(() => {
      path.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.4,.6,.2,1) 300ms';
      path.style.strokeDashoffset = '0';
    });

    // Fade in area + endpoint dot after draw completes
    const areaTimer = setTimeout(() => {
      if (areaRef.current) areaRef.current.style.opacity = '1';
    }, 900);
    const dotTimer = setTimeout(() => {
      if (dotRef.current) dotRef.current.style.opacity = '1';
    }, 1200);

    return () => {
      clearTimeout(areaTimer);
      clearTimeout(dotTimer);
    };
  }, [data]);

  const svgStyle: React.CSSProperties & Record<string, string> = {
    '--spark-color': color ?? 'var(--terra)',
  };

  const isDecorative = titleKey === undefined;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={styles.sparkline}
      style={svgStyle}
      aria-hidden={isDecorative ? true : undefined}
      role={isDecorative ? undefined : 'img'}
    >
      {!isDecorative && titleKey && <title>{titleKey}</title>}

      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--spark-color)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--spark-color)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {fillArea && areaPath && (
        <path ref={areaRef} d={areaPath} fill={`url(#${gradientId})`} className={styles.area} />
      )}

      <path ref={pathRef} d={linePath} fill="none" className={`${styles.line} cm-draw-path`} />

      {lastPt && <circle ref={dotRef} cx={lastPt.x} cy={lastPt.y} r={3} className={styles.dot} />}
    </svg>
  );
}
