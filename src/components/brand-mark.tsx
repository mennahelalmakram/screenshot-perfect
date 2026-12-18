export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M32 9 13 16.500v14c0 12.300 8.100 21 19 24.100 10.900-3.100 19-11.800 19-24.100v-14Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.500"
        strokeLinejoin="round"
      />
      <g className="stroke-safe" strokeWidth="3.500" strokeLinecap="round">
        <path d="M24 28v7" />
        <path d="M32 22.500v18" />
        <path d="M40 28v7" />
      </g>
    </svg>
  );
}
