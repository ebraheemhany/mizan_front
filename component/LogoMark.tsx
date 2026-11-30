// The Mizan mark: a balance scale on an enamel plate, with the inner rule that Cairo's street
// signs carry. Same drawing as app/icon.svg. `light`: a white plate with a cobalt drawing,
// for dark or cobalt backgrounds.
export default function LogoMark({ className = 'size-10', light = false }: { className?: string; light?: boolean }) {
  const plate = light ? '#F7F9FC' : '#1E46A0';
  const ink = light ? '#1E46A0' : '#FFFFFF';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill={plate} />
      <rect x="5" y="5" width="54" height="54" rx="10.5" fill="none" stroke={ink} strokeWidth="2.2" />
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 19.5V45" strokeWidth="3.4" />
        <path d="M17.5 23h29" strokeWidth="3.4" />
        <path d="M24.5 46.5h15" strokeWidth="3.6" />
        <path d="M17.5 23l-5.2 11.2M17.5 23l5.2 11.2M46.5 23l-5.2 11.2M46.5 23l5.2 11.2" strokeWidth="1.9" />
      </g>
      <g fill={ink}>
        <circle cx="32" cy="17.6" r="2.8" />
        <path d="M10.6 34.2h13.8a6.9 4.6 0 0 1-13.8 0z" />
        <path d="M39.6 34.2h13.8a6.9 4.6 0 0 1-13.8 0z" />
      </g>
    </svg>
  );
}
