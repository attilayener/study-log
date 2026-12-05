import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { Streak } from './streak';

test('shows the current streak and the best one', () => {
  render(<Streak days={4} best={9} />);
  expect(screen.getByText('4 days')).toBeInTheDocument();
  expect(screen.getByText(/Best: 9 days/)).toBeInTheDocument();
});

test('leaves the best streak out when it is not known', () => {
  render(<Streak days={1} />);
  expect(screen.getByText('1 day')).toBeInTheDocument();
  expect(screen.queryByText(/Best/)).toBeNull();
});
