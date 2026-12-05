import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { QuickDateChips } from './quick-date-chips';

const setup = (value: string) => {
  const onChange = vi.fn();
  const onPick = vi.fn();
  render(
    <QuickDateChips
      value={value}
      today="2026-12-05"
      yesterday="2026-12-04"
      onChange={onChange}
      onPick={onPick}
    />,
  );
  return { onChange, onPick };
};

test('Today and Yesterday set the date; the pressed chip follows the value', () => {
  const { onChange } = setup('2026-12-05');
  expect(screen.getByRole('button', { name: 'Today' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Yesterday' }));
  expect(onChange).toHaveBeenCalledWith('2026-12-04');
});

test('Pick date is pressed for any other day and hands over to the date field', () => {
  const { onPick } = setup('2026-11-01');
  expect(screen.getByRole('button', { name: 'Pick date' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Pick date' }));
  expect(onPick).toHaveBeenCalled();
});
