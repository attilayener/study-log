import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { KpiCard } from './kpi-card';

test('shows the label, the value, the details and a sparkline when there is a trend', () => {
  const { container } = render(
    <KpiCard label="Today" value="3 chapters" details={['1 section']} trend={[1, 2, 3]} />,
  );
  expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
  expect(screen.getByText('3 chapters')).toBeInTheDocument();
  expect(screen.getByText('1 section')).toBeInTheDocument();
  expect(container.querySelector('[data-slot="sparkline"]')).not.toBeNull();
});

test('has no sparkline without a trend', () => {
  const { container } = render(<KpiCard label="Today" value="0" />);
  expect(container.querySelector('[data-slot="sparkline"]')).toBeNull();
});
