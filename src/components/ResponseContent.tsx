import React from 'react';
import { AssistantBlock } from '../types';

interface ResponseContentProps {
  text: string;
  blocks?: AssistantBlock[];
  isStreaming?: boolean;
}

function renderInlineFormatting(raw: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match **bold**, `code`, or inline math like (ΣF = 0)
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<React.Fragment key={key++}>{raw.slice(lastIndex, match.index)}</React.Fragment>);
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-light-on-surface dark:text-dark-on-surface">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          dir="ltr"
          className="inline-block font-mono text-mono-md text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container px-1.5 py-0.5 rounded-sm"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    nodes.push(<React.Fragment key={key++}>{raw.slice(lastIndex)}</React.Fragment>);
  }
  return nodes;
}

function parseMarkdownToBlocks(text: string): AssistantBlock[] {
  const cleaned = text.replace(/<!--META:[\s\S]*?(?:-->|$)/g, '').trim();
  if (!cleaned) return [];

  const lines = cleaned.split(/\r?\n/);
  const blocks: AssistantBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    // Display equation $$...$$
    if (line.startsWith('$$')) {
      let eq = line.slice(2);
      if (eq.endsWith('$$') && eq.length >= 2) {
        eq = eq.slice(0, -2);
      } else {
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          eq += ' ' + lines[i].trim();
          i++;
        }
        if (i < lines.length) {
          eq += ' ' + lines[i].trim().replace(/\$\$$/, '');
        }
      }
      blocks.push({ type: 'equation', text: eq.trim() });
      i++;
      continue;
    }

    // Heading
    if (/^#{1,3}\s+/.test(line)) {
      blocks.push({ type: 'heading', text: line.replace(/^#{1,3}\s+/, '').trim() });
      i++;
      continue;
    }

    // Markdown Table
    if (line.includes('|') && i + 1 < lines.length && /^\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1].trim())) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', table: { headers, rows } });
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(line)) {
      const items: { title?: string; body: string }[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^\d+[.)]\s+/, '').trim();
        const boldMatch = content.match(/^\*\*([^*]+)\*\*\s*:?\s*([\s\S]*)$/);
        if (boldMatch) {
          items.push({ title: boldMatch[1], body: boldMatch[2] });
        } else {
          items.push({ body: content });
        }
        i++;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    // Unordered bullet
    if (/^[-•*]\s+/.test(line)) {
      const items: { title?: string; body: string }[] = [];
      while (i < lines.length && /^[-•*]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^[-•*]\s+/, '').trim();
        const boldMatch = content.match(/^\*\*([^*]+)\*\*\s*:?\s*([\s\S]*)$/);
        if (boldMatch) {
          items.push({ title: boldMatch[1], body: boldMatch[2] });
        } else {
          items.push({ body: content });
        }
        i++;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    // Paragraph (collect contiguous lines)
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('$$') &&
      !/^\d+[.)]\s+/.test(lines[i].trim()) &&
      !/^[-•*]\s+/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && /^\|?[\s:|-]+\|/.test(lines[i + 1].trim()))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

export function ResponseContent({ text, blocks, isStreaming = false }: ResponseContentProps) {
  const effectiveBlocks = blocks && blocks.length > 0 ? blocks : parseMarkdownToBlocks(text);

  if (effectiveBlocks.length === 0 && isStreaming) {
    return (
      <span className="inline-block w-1.5 h-4 bg-light-primary dark:bg-dark-primary align-middle animate-cursor" />
    );
  }

  return (
    <div className="flex flex-col gap-gutter-md max-w-prose">
      {effectiveBlocks.map((block, idx) => {
        const isLast = idx === effectiveBlocks.length - 1;
        const cursor =
          isStreaming && isLast ? (
            <span className="inline-block w-1.5 h-4 bg-light-primary dark:bg-dark-primary align-middle mr-1 animate-cursor" />
          ) : null;

        if (block.type === 'heading') {
          return (
            <h2
              key={idx}
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              {block.text}
              {cursor}
            </h2>
          );
        }

        if (block.type === 'equation') {
          return (
            <div
              key={idx}
              dir="ltr"
              className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm text-center font-mono text-mono-md text-light-primary dark:text-dark-primary shadow-sm"
            >
              {block.text?.replace(/\\Sigma/g, 'Σ').replace(/\\cdot/g, '·').replace(/\\Delta/g, 'Δ')}
              {cursor}
            </div>
          );
        }

        if (block.type === 'ordered-list' && block.items) {
          return (
            <ol key={idx} className="flex flex-col gap-gutter-md list-decimal pr-gutter-md">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                >
                  {item.title && <strong className="font-semibold">{item.title} </strong>}
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {renderInlineFormatting(item.body)}
                  </span>
                  {item.equation && (
                    <div
                      dir="ltr"
                      className="my-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm text-center font-mono text-mono-md text-light-primary dark:text-dark-primary shadow-sm"
                    >
                      {item.equation}
                    </div>
                  )}
                  {isLast && itemIdx === block.items!.length - 1 ? cursor : null}
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === 'table' && block.table) {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface shadow-sm"
            >
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container">
                  <tr>
                    {block.table.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant">
                  {block.table.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => {
                        const isSymbol = /^[A-Za-zΔΣ0-9\s/²·,=<>+-]+$/.test(cell.trim()) && cell.trim().length <= 18;
                        return (
                          <td
                            key={cIdx}
                            dir={isSymbol ? 'ltr' : 'rtl'}
                            className={`px-gutter-sm py-gutter-sm ${
                              isSymbol
                                ? 'font-mono text-mono-md text-light-primary dark:text-dark-primary text-right tabular-nums'
                                : cIdx === row.length - 1
                                ? 'font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                : 'font-body text-body-sm text-light-on-surface dark:text-dark-on-surface'
                            }`}
                          >
                            {renderInlineFormatting(cell)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p
            key={idx}
            className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty"
          >
            {renderInlineFormatting(block.text || '')}
            {cursor}
          </p>
        );
      })}
    </div>
  );
}
