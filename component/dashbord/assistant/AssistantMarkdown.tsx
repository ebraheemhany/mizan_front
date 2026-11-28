// component/dashbord/assistant/AssistantMarkdown.tsx
// The assistant's answers are Markdown: paragraphs, lists, tables and links to records
// in the app (/invoices/1044). Raw HTML isn't rendered, and unsafe link schemes are dropped.
'use client';

import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from '@/i18n/navigation';

export default function AssistantMarkdown({ text, onNavigate }: { text: string; onNavigate?: () => void }) {
  const components: Components = {
    a: ({ href, children }) =>
      href?.startsWith('/') ? (
        <Link href={href} onClick={onNavigate} className="text-brand font-bold underline-offset-2 hover:underline">
          {children}
        </Link>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand font-bold underline-offset-2 hover:underline">
          {children}
        </a>
      ),
    p: ({ children }) => <p className="my-1.5 leading-7 first:mt-0 last:mb-0">{children}</p>,
    ul: ({ children }) => <ul className="my-1.5 list-disc space-y-1 ps-5">{children}</ul>,
    ol: ({ children }) => <ol className="my-1.5 list-decimal space-y-1 ps-5">{children}</ol>,
    li: ({ children }) => <li className="leading-6">{children}</li>,
    strong: ({ children }) => <strong className="text-ink font-bold">{children}</strong>,
    h1: ({ children }) => <p className="text-ink mt-3 mb-1 font-extrabold">{children}</p>,
    h2: ({ children }) => <p className="text-ink mt-3 mb-1 font-extrabold">{children}</p>,
    h3: ({ children }) => <p className="text-ink mt-2 mb-1 font-bold">{children}</p>,
    code: ({ children }) => <code className="bg-canvas rounded px-1 py-0.5 text-[12px]">{children}</code>,
    hr: () => <hr className="border-line my-3" />,
    table: ({ children }) => (
      <div className="border-line my-2 overflow-x-auto rounded-lg border">
        <table className="w-full text-xs">{children}</table>
      </div>
    ),
    th: ({ children }) => <th className="bg-canvas text-ink-2 px-2.5 py-2 text-start font-bold whitespace-nowrap">{children}</th>,
    td: ({ children }) => <td className="border-line border-t px-2.5 py-2 align-top tabular-nums">{children}</td>,
  };
  return (
    <div className="text-ink-2 text-sm break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
