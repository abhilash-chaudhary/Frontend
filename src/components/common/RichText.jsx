/**
 * Safely renders plain/light-markdown text from RAG scheme notes & chat answers
 * (paragraphs, bullet lists, numbered lists, **bold**, and clean spacing)
 * without using dangerouslySetInnerHTML.
 */
function renderInline(text) {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function cleanLine(line) {
  // Strip accidental trailing standalone separators or excessive spaces
  return String(line || '').replace(/\s+/g, ' ').trim();
}

export function RichText({ text, className = '' }) {
  if (!text) return null;

  const lines = String(text)
    .replace(/\r\n/g, '\n')
    .split('\n');

  const blocks = [];
  let currentList = null;

  const flushList = () => {
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) {
      flushList();
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)/);
    const numMatch = line.match(/^(\d+)[.)]\s+(.+)/);

    if (bulletMatch) {
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(bulletMatch[1]);
      continue;
    }

    if (numMatch) {
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(numMatch[2]);
      continue;
    }

    flushList();

    // Detect short sub-heading ending with ":" (e.g. "Key Benefits:")
    const isSubheading =
      line.endsWith(':') && line.length <= 56 && !line.includes('http');

    if (isSubheading) {
      blocks.push({ type: 'heading', text: line.slice(0, -1) });
    } else {
      blocks.push({ type: 'p', text: line });
    }
  }
  flushList();

  return (
    <div className={`space-y-3 break-words ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <h3
              key={idx}
              className="pt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted first:pt-0"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 pl-4 text-ink">
              {block.items.map((item, i) => (
                <li key={i} className="relative pl-1.5 leading-relaxed">
                  <span
                    className="absolute -left-3.5 top-[0.65em] h-1.5 w-1.5 rounded-full bg-accent/80"
                    aria-hidden="true"
                  />
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ol') {
          return (
            <ol key={idx} className="list-decimal space-y-1.5 pl-5 text-ink">
              {block.items.map((item, i) => (
                <li key={i} className="pl-1 leading-relaxed">
                  {renderInline(item)}
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx} className="leading-relaxed">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
