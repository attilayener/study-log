// Local fallback for the search-term-highlight pattern. Replace with the design-system version when sirloinbh/design-system#126 ships.
import { Fragment, type ReactNode } from 'react';

const escapeRegExp = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The text with every word of `query` wrapped in <mark>, ignoring case. Words match anywhere in the text,
// as the search itself does. Without words the text comes back as it is.
export function highlightTerms(text: string, query: string): ReactNode {
  const words = query.split(/\s+/).filter(Boolean);
  if (words.length === 0) return text;
  const pattern = new RegExp(`(${words.map(escapeRegExp).join('|')})`, 'gi');
  // With one capture group, the odd parts are the matches.
  return text
    .split(pattern)
    .map((part, index) =>
      index % 2 === 1 ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>,
    );
}
