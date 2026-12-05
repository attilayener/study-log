import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { SortableHead } from './data-table';
import { formatSort, nextSort, parseSort, sortRows } from './data-table-sort';

test('a sort is written to a string and read back, and an unknown field is ignored', () => {
  const fields = ['no', 'title'];
  expect(parseSort('-title', fields)).toEqual({ field: 'title', dir: 'desc' });
  expect(parseSort('no', fields)).toEqual({ field: 'no', dir: 'asc' });
  expect(parseSort('other', fields)).toBeUndefined();
  expect(parseSort('', fields)).toBeUndefined();
  expect(formatSort({ field: 'title', dir: 'desc' })).toBe('-title');
  expect(formatSort(undefined)).toBe('');
});

test('clicking a column cycles ascending, descending, then the source order', () => {
  const asc = nextSort(undefined, 'title');
  expect(asc).toEqual({ field: 'title', dir: 'asc' });
  const desc = nextSort(asc, 'title');
  expect(desc).toEqual({ field: 'title', dir: 'desc' });
  expect(nextSort(desc, 'title')).toBeUndefined();
  expect(nextSort(desc, 'no')).toEqual({ field: 'no', dir: 'asc' });
});

test('rows sort by number-aware text, keep source order for ties and put empty values last', () => {
  const rows = [
    { id: 'a', n: 'x10' },
    { id: 'b', n: 'x9' },
    { id: 'c', n: null },
    { id: 'd', n: 'x9' },
  ];
  const keyOf = (row: (typeof rows)[number]) => row.n;
  expect(sortRows(rows, { field: 'n', dir: 'asc' }, keyOf).map((r) => r.id)).toEqual([
    'b',
    'd',
    'a',
    'c',
  ]);
  expect(sortRows(rows, { field: 'n', dir: 'desc' }, keyOf).map((r) => r.id)).toEqual([
    'a',
    'b',
    'd',
    'c',
  ]);
  expect(sortRows(rows, undefined, keyOf)).toBe(rows);
});

test('a sortable header says its direction and asks for the next sort when clicked', () => {
  const onSort = vi.fn();
  render(
    <table>
      <thead>
        <tr>
          <SortableHead
            field="title"
            label="Title"
            sort={{ field: 'title', dir: 'asc' }}
            onSort={onSort}
          />
          <SortableHead
            field="no"
            label="No."
            sort={{ field: 'title', dir: 'asc' }}
            onSort={onSort}
          />
        </tr>
      </thead>
    </table>,
  );
  expect(screen.getByRole('columnheader', { name: /Title/ })).toHaveAttribute(
    'aria-sort',
    'ascending',
  );
  expect(screen.getByRole('columnheader', { name: /No\./ })).toHaveAttribute('aria-sort', 'none');
  fireEvent.click(screen.getByRole('button', { name: /Title/ }));
  expect(onSort).toHaveBeenCalledWith({ field: 'title', dir: 'desc' });
});
