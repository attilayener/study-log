import { fireEvent, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';

import { MobileNav } from './mobile-nav';
import { fakeApi } from './test/fake-api';
import { render } from './test/render';

const nav = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <MobileNav day="2026-12-05" />
    </MemoryRouter>,
  );

test('shows five tabs, and the Reviews tab carries the due count', async () => {
  fakeApi({ 'GET /api/reviews/today/count': { body: { count: 4 } } });
  nav('/dashboard');
  const bar = screen.getByRole('navigation', { name: 'Main tabs' });
  expect(within(bar).getAllByRole('listitem')).toHaveLength(5);
  expect(await within(bar).findByRole('link', { name: 'Reviews, 4 due' })).toBeInTheDocument();
  expect(within(bar).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(within(bar).getByRole('button', { name: 'More' })).toBeInTheDocument();
});

test('More opens a sheet with the other pages and marks the current one', async () => {
  fakeApi({ 'GET /api/reviews/today/count': { body: { count: 0 } } });
  nav('/history');
  fireEvent.click(screen.getByRole('button', { name: 'More' }));
  const sheet = await screen.findByRole('dialog', { name: 'More' });
  for (const name of [
    'History',
    'Textbooks',
    'Algorithms',
    'Retrospectives',
    'Level',
    'Settings',
  ]) {
    expect(within(sheet).getByRole('link', { name })).toBeInTheDocument();
  }
  expect(within(sheet).queryByRole('link', { name: 'Dashboard' })).toBeNull();
  expect(within(sheet).getByRole('link', { name: 'History' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});
