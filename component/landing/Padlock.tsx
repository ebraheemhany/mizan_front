// The brass padlock on the shutter's bottom rail. `open` lifts and swings the shackle.
export default function Padlock({ open, className = '' }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 40 52" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lock-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4d27a" />
          <stop offset="0.45" stopColor="#c99a2e" />
          <stop offset="1" stopColor="#7f5d14" />
        </linearGradient>
        <linearGradient id="lock-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b7480" />
          <stop offset="0.5" stopColor="#e3e7eb" />
          <stop offset="1" stopColor="#5d6672" />
        </linearGradient>
      </defs>
      <g
        style={{
          transformOrigin: '29px 22px',
          transform: open ? 'translateY(-7px) rotate(-28deg)' : 'none',
          transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <path
          d="M11 23V15a9 9 0 0 1 18 0v8"
          fill="none"
          stroke="url(#lock-steel)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </g>
      <rect x="4" y="21" width="32" height="27" rx="5" fill="url(#lock-brass)" />
      <rect x="4" y="21" width="32" height="27" rx="5" fill="none" stroke="#6d4f0f" strokeOpacity="0.5" />
      <path d="M7 24.5h26" stroke="#fff3c4" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="20" cy="33" r="3.2" fill="#3c2c08" />
      <path d="M18.8 34.5h2.4l.7 6h-3.8z" fill="#3c2c08" />
    </svg>
  );
}
