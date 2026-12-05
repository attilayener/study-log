import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { BulletChart } from './bullet-chart';

test('is a named meter whose text says the value and the target', () => {
  render(<BulletChart label="Review completion rate" value={60} target={80} />);
  const meter = screen.getByRole('meter', { name: 'Review completion rate' });
  expect(meter).toHaveAttribute('aria-valuenow', '60');
  expect(meter).toHaveAttribute('aria-valuetext', '60%, target 80%');
  expect(screen.getByTestId('bullet-target')).toHaveStyle({ left: '80%' });
});

test('keeps the value inside the scale', () => {
  render(<BulletChart label="Rate" value={140} target={80} />);
  expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');
});
