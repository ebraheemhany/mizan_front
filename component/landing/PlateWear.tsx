// component/landing/PlateWear.tsx
// Age on the hero's enamel plate: one outer corner chipped down to dark steel with a rust
// edge and a hairline crack running along the top border, and a rust bloom around the
// bottom rivet on the other side. Both stay in the corners, clear of the text. Drawn for
// the top-left / bottom-right corners of an RTL page and mirrored for LTR.
export default function PlateWear() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 56"
        className="pointer-events-none absolute end-0 top-0 h-14 w-[100px] ltr:-scale-x-100"
        style={{ clipPath: 'inset(0 round 16px 0 0 0)' }}
      >
        <defs>
          <linearGradient id="wear-steel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2f3542" />
            <stop offset="1" stopColor="#171c27" />
          </linearGradient>
        </defs>
        {/* Rust halo where the enamel lifted */}
        <path
          d="M0 0H62l-5 6.5-6.2-1-5.6 6.6-6.8 1.8-4 6.4-7.5 3-4.2 7.2-7 3.2L11 40 0 44.5z"
          fill="#9a4a17"
          fillOpacity="0.42"
        />
        {/* Bare steel */}
        <path
          d="M0 0H56.5l-5.2 5-5.8-.6-5.2 6-6.5 1.7-3.9 6-7 2.8-4 6.7-6.6 3L8.6 36.4 0 39.8z"
          fill="url(#wear-steel)"
        />
        {/* The broken enamel edge catches the light */}
        <path
          d="M56.5 0l-5.2 5-5.8-.6-5.2 6-6.5 1.7-3.9 6-7 2.8-4 6.7-6.6 3L8.6 36.4 0 39.8"
          fill="none"
          stroke="#c9d6f3"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        {/* Rust specks on the steel */}
        <g fill="#a2531c" fillOpacity="0.7">
          <circle cx="9" cy="9" r="2.2" />
          <circle cx="18" cy="5" r="1.3" />
          <circle cx="6" cy="22" r="1.6" />
          <circle cx="24" cy="13" r="1" />
        </g>
        {/* Hairline crack along the top border, above the headline */}
        <path d="M48.5 6.2l7 3.6 8.4-1.4 6.6 3.8 9.3-1.6 7.2 4 8 -.8" fill="none" stroke="#0a1230" strokeOpacity="0.6" strokeWidth="0.8" />
        <path d="M48.5 7.1l7 3.6 8.4-1.4 6.6 3.8 9.3-1.6 7.2 4 8 -.8" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.6" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 56 44"
        className="pointer-events-none absolute start-0 bottom-0 h-11 w-14 ltr:-scale-x-100"
        style={{ clipPath: 'inset(0 round 0 0 16px 0)' }}
      >
        <defs>
          <radialGradient id="wear-rust" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#8f4614" stopOpacity="0.7" />
            <stop offset="0.6" stopColor="#8f4614" stopOpacity="0.28" />
            <stop offset="1" stopColor="#8f4614" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Bloom around the rivet (which sits 12px from the corner) */}
        <ellipse cx="43" cy="31" rx="11" ry="9" fill="url(#wear-rust)" />
        <ellipse cx="36" cy="37" rx="7" ry="5" fill="url(#wear-rust)" />
        <ellipse cx="49" cy="22" rx="5" ry="6" fill="url(#wear-rust)" />
        <path d="M41 36c-1 3-3 5-6 7" stroke="#7d3c10" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </svg>
    </>
  );
}
