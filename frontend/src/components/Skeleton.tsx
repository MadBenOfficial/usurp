'use client';

export interface SkeletonProps {
  height?: number | string;
  width?: number | string;
  radius?: number;
  style?: React.CSSProperties;
}

export function Skeleton({ height = 16, width = '100%', radius = 2, style }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'block',
        height,
        width,
        borderRadius: radius,
        background:
          'linear-gradient(90deg, var(--surface-2) 0%, rgba(236,232,240,0.06) 50%, var(--surface-2) 100%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.4s ease-in-out infinite',
        ...style,
      }}
    />
  );
}

export function ThroneSkeleton() {
  return (
    <div className="stone" style={{ padding: '2rem 1.5rem', display: 'grid', gap: '1rem' }}>
      <Skeleton width={140} height={12} />
      <Skeleton height={42} />
      <Skeleton height={42} width="70%" />
      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <Skeleton width={90} height={48} />
        <Skeleton width={90} height={48} />
        <Skeleton width={90} height={48} />
      </div>
      <Skeleton height={48} width={220} style={{ marginTop: '0.5rem' }} />
    </div>
  );
}
