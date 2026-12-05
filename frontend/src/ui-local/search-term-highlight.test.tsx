import { render } from '@testing-library/react';
import { expect, test } from 'vitest';

import { highlightTerms } from './search-term-highlight';

const marks = (text: string, query: string) => {
  const { container } = render(<p>{highlightTerms(text, query)}</p>);
  return Array.from(container.querySelectorAll('mark')).map((m) => m.textContent);
};

test('every word is marked anywhere in the text, ignoring case', () => {
  expect(marks('Eigenvalue and eigenvector', 'EIGEN and')).toEqual(['Eigen', 'and', 'eigen']);
});

test('characters that mean something in a pattern are matched as they are', () => {
  expect(marks('cost (a+b) [x]', '(a+b) [x]')).toEqual(['(a+b)', '[x]']);
  expect(marks('a.b', '.')).toEqual(['.']);
});

test('without words the text comes back unmarked', () => {
  expect(marks('plain', '  ')).toEqual([]);
});
