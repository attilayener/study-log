import { render, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';

import { StackedBarChart } from './stacked-bar-chart';

const data = [
  { label: '10/19', first: 1, second: 3 },
  { label: '10/20', first: 0, second: 0 },
];

test('is a captioned figure whose table has one column per part', () => {
  render(
    <StackedBarChart title="Finished" firstLabel="Chapters" secondLabel="Sections" data={data} />,
  );
  const table = within(screen.getByRole('figure', { name: 'Finished' })).getByRole('table', {
    name: 'Finished',
  });
  expect(within(table).getByRole('columnheader', { name: 'Chapters' })).toBeInTheDocument();
  expect(within(table).getByRole('columnheader', { name: 'Sections' })).toBeInTheDocument();
  const row = within(table).getByRole('row', { name: /10\/19/ });
  expect(
    within(row)
      .getAllByRole('cell')
      .map((c) => c.textContent),
  ).toEqual(['1', '3']);
});

test('stacks both parts in one bar, with a legend, hidden from screen readers', () => {
  const { container } = render(
    <StackedBarChart title="Finished" firstLabel="Chapters" secondLabel="Sections" data={data} />,
  );
  expect(container.querySelectorAll('[data-part="first"]')).toHaveLength(2);
  expect(container.querySelectorAll('[data-part="second"]')).toHaveLength(2);
  // The top is 5, so 3 sections fill 3/5 of the 85% drawing height.
  expect(container.querySelector('[data-part="second"]')).toHaveStyle({ height: '51%' });
  expect(screen.getAllByText('Chapters').length).toBeGreaterThan(1);
  expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
});
