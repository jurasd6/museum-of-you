/** Statyczny rysunek Atrium — fallback gdy brak WebGL / reduced-motion bez sceny / błąd Canvas. */
export function LandingAtriumDiagram({ title }: { readonly title: string }) {
  return (
    <>
      <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.08em] text-[var(--color-text-muted)] uppercase">
        <span>{title}</span>
        <span className="font-mono-data">01</span>
      </div>

      <svg
        viewBox="0 0 480 220"
        fill="none"
        aria-hidden="true"
        data-testid="landing-preview-diagram"
        className="h-auto w-full text-[var(--color-text-primary)]"
      >
        <rect x="24" y="16" width="432" height="188" stroke="#9E9B93" strokeWidth="1" />
        <rect x="112" y="52" width="256" height="116" stroke="#9E9B93" strokeWidth="1" />
        <line x1="24" y1="16" x2="112" y2="52" stroke="#DCD9D0" strokeWidth="1" />
        <line x1="456" y1="16" x2="368" y2="52" stroke="#DCD9D0" strokeWidth="1" />
        <line x1="24" y1="204" x2="112" y2="168" stroke="#DCD9D0" strokeWidth="1" />
        <line x1="456" y1="204" x2="368" y2="168" stroke="#DCD9D0" strokeWidth="1" />
        <rect x="176" y="24" width="128" height="14" stroke="#7A4E1D" strokeWidth="1" />
        <rect x="208" y="88" width="64" height="80" stroke="#161615" strokeWidth="1.2" />
        <line x1="168" y1="186" x2="312" y2="186" stroke="#7A4E1D" strokeWidth="1.5" />
        <rect
          x="224"
          y="142"
          width="32"
          height="26"
          fill="#F7F6F2"
          stroke="#161615"
          strokeWidth="1.2"
        />
        <rect x="46" y="72" width="38" height="58" stroke="#9E9B93" strokeWidth="1" />
        <rect x="396" y="72" width="38" height="58" stroke="#9E9B93" strokeWidth="1" />
      </svg>
    </>
  )
}
