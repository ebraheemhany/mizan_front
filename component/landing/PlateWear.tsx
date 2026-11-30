// component/landing/PlateWear.tsx
// Age on the hero's enamel plate, kept in the border band so it never touches the text:
// - the outer top corner chipped down to dark steel, with a rust rim and the broken
//   enamel edge catching the light, and hairline cracks running from it along the top
//   border and down the outer side;
// - a small second chip on the other side edge;
// - a rust bloom round the bottom rivet.
// Drawn for an RTL page (outer corner = top-left) and mirrored for LTR.
export default function PlateWear() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 260 130"
        className="pointer-events-none absolute end-0 top-0 h-[130px] w-[260px] ltr:-scale-x-100"
        style={{ clipPath: 'inset(0 round 16px 0 0 0)' }}
      >
        <defs>
          <linearGradient id="wear-steel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#363c49" />
            <stop offset="1" stopColor="#141923" />
          </linearGradient>
        </defs>
        {/* Rust rim where the enamel lifted */}
        <path
          d="M0 0H100l-7 8.5-10-1-8 7.5-12 .4-8 7-12 .3-7.5 7.2-8.6 1.6-4.4 8.8-7.6 2.6-3.4 10.6L0 58z"
          fill="#a24f17"
          fillOpacity="0.62"
        />
        {/* Bare steel */}
        <path
          d="M0 0H92l-8 6-10-1-8 6-11 .2-8 6-11 .2-7 6-8 1-4 8-7 2-3 10L0 48z"
          fill="url(#wear-steel)"
        />
        {/* Scratches on the steel */}
        <path d="M6 8l22 9M14 4l30 6M4 20l14 4" stroke="#6b7382" strokeOpacity="0.5" strokeWidth="0.7" />
        {/* The broken enamel edge catching the light */}
        <path
          d="M92 0l-8 6-10-1-8 6-11 .2-8 6-11 .2-7 6-8 1-4 8-7 2-3 10L0 48"
          fill="none"
          stroke="#dbe5fb"
          strokeOpacity="0.75"
          strokeWidth="1.1"
        />
        {/* Rust specks */}
        <g fill="#b35c1f" fillOpacity="0.85">
          <circle cx="11" cy="11" r="3" />
          <circle cx="24" cy="6" r="1.8" />
          <circle cx="7" cy="28" r="2.2" />
          <circle cx="33" cy="14" r="1.3" />
          <circle cx="52" cy="5" r="1.6" />
        </g>
        {/* Hairline cracks: along the top border, and down the outer side */}
        <g fill="none" strokeLinecap="round">
          <path d="M66 11l9 4 12-2 9 5 13-2 10 5 14-1 9 4 15-1 11 3 16 0 10 3" stroke="#08102b" strokeOpacity="0.7" strokeWidth="1" />
          <path d="M66 12.2l9 4 12-2 9 5 13-2 10 5 14-1 9 4 15-1 11 3 16 0 10 3" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.7" />
          <path d="M138 16l6 -6 8 -2" stroke="#08102b" strokeOpacity="0.6" strokeWidth="0.8" />
          <path d="M10 44l3 9-2 10 4 9-3 11 3 10-2 12 3 9" stroke="#08102b" strokeOpacity="0.7" strokeWidth="1" />
          <path d="M11.2 44l3 9-2 10 4 9-3 11 3 10-2 12 3 9" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.7" />
        </g>
      </svg>

      {/* Small chip on the other side edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 34"
        className="pointer-events-none absolute start-0 top-[54%] h-[34px] w-4 ltr:-scale-x-100"
      >
        <path d="M16 0 9 4 5 11l3 7-5 7 3 6 10 3z" fill="#a24f17" fillOpacity="0.6" />
        <path d="M16 3l-5 3-3 6 3 6-4 6 2 5 7 2z" fill="#1c2230" />
        <path d="M16 3l-5 3-3 6 3 6-4 6 2 5 7 2" fill="none" stroke="#dbe5fb" strokeOpacity="0.7" strokeWidth="0.8" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 56 44"
        className="pointer-events-none absolute start-0 bottom-0 h-11 w-14 ltr:-scale-x-100"
        style={{ clipPath: 'inset(0 round 0 0 16px 0)' }}
      >
        <defs>
          <radialGradient id="wear-rust" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#8f4614" stopOpacity="0.75" />
            <stop offset="0.6" stopColor="#8f4614" stopOpacity="0.3" />
            <stop offset="1" stopColor="#8f4614" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Bloom around the rivet (which sits 12px from the corner) */}
        <ellipse cx="43" cy="31" rx="12" ry="10" fill="url(#wear-rust)" />
        <ellipse cx="35" cy="37" rx="8" ry="5.5" fill="url(#wear-rust)" />
        <ellipse cx="49" cy="21" rx="5.5" ry="7" fill="url(#wear-rust)" />
        <path d="M41 36c-1 3-3 5-6 7" stroke="#7d3c10" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </svg>
    </>
  );
}
