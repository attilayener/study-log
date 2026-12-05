import { render } from '@testing-library/react';
import { expect, test } from 'vitest';

import { Sparkline } from './sparkline';

test('draws one path through the values and hides itself from screen readers', () => {
  const { container } = render(<Sparkline values={[0, 2, 4]} />);
  const svg = container.querySelector('svg')!;
  expect(svg).toHaveAttribute('aria-hidden', 'true');
  expect(svg.querySelector('path')).toHaveAttribute('d', 'M0,100 L50,50 L100,0');
});

test('draws nothing for fewer than two values', () => {
  const { container } = render(<Sparkline values={[3]} />);
  expect(container.querySelector('svg')).toBeNull();
});
