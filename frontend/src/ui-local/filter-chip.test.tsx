import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { FilterChip, FilterChipGroup } from './filter-chip';

test('a chip shows its count, says whether it is on and toggles when clicked', () => {
  const onToggle = vi.fn();
  render(
    <FilterChipGroup label="Tier">
      <FilterChip label="Gold" count={3} pressed onToggle={onToggle} />
      <FilterChip label="Ruby" pressed={false} onToggle={onToggle} />
    </FilterChipGroup>,
  );
  const group = screen.getByRole('group', { name: 'Tier' });
  expect(group).toBeInTheDocument();
  const gold = screen.getByRole('button', { name: 'Gold 3' });
  expect(gold).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Ruby' })).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(gold);
  expect(onToggle).toHaveBeenCalledTimes(1);
});
