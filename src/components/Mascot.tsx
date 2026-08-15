export default function Mascot({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ellipse cx="50" cy="58" rx="34" ry="28" fill="var(--color-tentacle)" />
      <path
        d="M20 58 Q10 75 16 90 Q22 80 28 70 Z M32 72 Q26 88 32 98 Q38 86 40 76 Z M68 72 Q74 88 68 98 Q62 86 60 76 Z M80 58 Q90 75 84 90 Q78 80 72 70 Z"
        fill="var(--color-tentacle)"
      />
      <path d="M28 36 Q34 14 44 30 Q40 18 50 12 Q60 18 56 30 Q66 14 72 36 Z" fill="var(--color-eldritch)" />
      <circle cx="38" cy="54" r="11" fill="white" />
      <circle cx="62" cy="54" r="11" fill="white" />
      <circle cx="39" cy="55" r="5" fill="var(--color-ink)" />
      <circle cx="63" cy="53" r="5" fill="var(--color-ink)" />
      <path d="M38 70 Q50 78 62 70" stroke="var(--color-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="64" r="4" fill="var(--color-tentacle-pink)" opacity="0.7" />
      <circle cx="70" cy="64" r="4" fill="var(--color-tentacle-pink)" opacity="0.7" />
    </svg>
  );
}
