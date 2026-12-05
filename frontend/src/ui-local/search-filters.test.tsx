import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test } from 'vitest';

import { useQueryParam } from './search-filters';

function Probe() {
  const [value, setValue] = useQueryParam('status', 'all');
  return (
    <>
      <output>{value}</output>
      <button onClick={() => setValue('solved')}>set</button>
      <button onClick={() => setValue('all')}>reset</button>
    </>
  );
}

beforeEach(() => window.history.replaceState(null, '', '/coding'));

test('the value comes from the address, is written back and the default leaves the address clean', () => {
  window.history.replaceState(null, '', '/coding?tab=x&status=failed');
  render(<Probe />);
  expect(screen.getByRole('status')).toHaveTextContent('failed');
  fireEvent.click(screen.getByText('set'));
  expect(screen.getByRole('status')).toHaveTextContent('solved');
  expect(window.location.search).toBe('?tab=x&status=solved');
  fireEvent.click(screen.getByText('reset'));
  expect(window.location.search).toBe('?tab=x');
  expect(screen.getByRole('status')).toHaveTextContent('all');
});

test('the back button re-reads the address', () => {
  render(<Probe />);
  act(() => {
    window.history.replaceState(null, '', '/coding?status=partial');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(screen.getByRole('status')).toHaveTextContent('partial');
});
