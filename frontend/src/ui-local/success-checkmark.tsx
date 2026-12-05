// Local fallback for the success-checkmark pattern. Replace with the design-system version when sirloinbh/design-system#123 ships.

// A drawn check mark. The animation is switched off for people who ask for less motion (see style.css).
export function SuccessCheckmark() {
  return (
    <svg
      className="success-checkmark"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        className="success-checkmark-tick"
        d="M7 12.5l3.2 3.2L17 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
