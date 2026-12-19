/** علامة الجسر — قنبرة + جسر، مرسومة كمسارات SVG (تعمل عند 16px) */
export function SiteMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      {/* القنبرة / الحاوية */}
      <path
        d="M6 30c0-6.6 5.4-12 12-12h12c6.6 0 12 5.4 12 12"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <path d="M4 30h40" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      {/* ركائز الجسر */}
      <path d="M15 30v9M33 30v9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      {/* الكابل */}
      <path d="M4 30C10 17 20 11 24 11s14 6 20 19" stroke="currentColor" strokeWidth="1.4" opacity=".55" />
      {/* ختم صغير */}
      <circle cx="24" cy="36.5" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M22.4 36.5l1.2 1.3 2.2-2.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
