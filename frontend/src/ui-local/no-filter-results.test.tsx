import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { NoFilterResults } from './no-filter-results';

test('it names the empty result and clears the filters on one tap', () => {
  const onClear = vi.fn();
  render(<NoFilterResults title="No problem matches" onClear={onClear} />);
  expect(screen.getByRole('heading', { name: 'No problem matches' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(onClear).toHaveBeenCalledTimes(1);
});
