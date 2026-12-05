/** LemonAid mark: a plain lemon on an ink tile. Decorative. */
export default function LemonMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={className}>
      <rect width="64" height="64" rx="14" fill="#14213d" />
      <path
        d="M12 33c0-10 9-18 20-18 6 0 11 2 15 6l5-2-1 5c2 3 3 6 3 9 0 10-9 18-20 18-6 0-11-2-15-6l-5 2 1-5c-2-3-3-6-3-9z"
        fill="#f2c230"
      />
      <path d="M22 26c3-3 7-4 11-4" fill="none" stroke="#fff5c7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
