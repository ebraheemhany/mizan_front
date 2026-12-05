// component/landing/HeroTitle.tsx
// The hero headline, the biggest thing on the first screen. It breaks only at its comma when
// it can (each half stays together), and reads from the start edge like the text under it.

/** "first half, second half" → the halves, the comma kept on the first. */
function splitAtComma(text: string): [string, string] | null {
  const i = text.search(/[،,]/);
  if (i < 0 || i === text.length - 1) return null;
  return [text.slice(0, i + 1).trim(), text.slice(i + 1).trim()];
}

export default function HeroTitle({ text, className = '' }: { text: string; className?: string }) {
  const halves = splitAtComma(text);
  return (
    <h1 id="hero-title" className={className}>
      {halves ? (
        <>
          <span className="inline-block max-w-full">{halves[0]}</span>{' '}
          <span className="inline-block max-w-full">{halves[1]}</span>
        </>
      ) : (
        text
      )}
    </h1>
  );
}
