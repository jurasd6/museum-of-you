/**
 * Architectural frame emblem for Museum of You (design-system.md §6).
 */
export function BrandMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="1" />
      <rect x="8" y="8" width="8" height="13" />
    </svg>
  )
}
