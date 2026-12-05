import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { expect, test } from 'vitest';

import { UnsavedChangesGuard } from './unsaved-changes';

const app = (dirty: boolean) => (
  <MemoryRouter>
    <UnsavedChangesGuard dirty={dirty} />
    <Link to="/other">Elsewhere</Link>
    <Routes>
      <Route path="/other" element={<p>Other page</p>} />
      <Route path="*" element={<p>Form page</p>} />
    </Routes>
  </MemoryRouter>
);

test('a clean form lets a link through', () => {
  render(app(false));
  fireEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));
  expect(screen.getByText('Other page')).toBeInTheDocument();
});

test('typed text opens the confirmation; Stay keeps the page, Leave goes on', async () => {
  render(app(true));
  fireEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));
  expect(await screen.findByRole('dialog', { name: 'Leave without saving?' })).toBeInTheDocument();
  expect(screen.getByText('Form page')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Stay' }));
  expect(screen.getByText('Form page')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Elsewhere' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Leave' }));
  expect(await screen.findByText('Other page')).toBeInTheDocument();
});

// jsdom has a real history, so Back can be pressed with `history.back()`.
const guardState = () =>
  (window.history.state as { unsavedGuard?: boolean } | null)?.unsavedGuard === true;

test('Back with typed text opens the confirmation; Stay keeps the page and the guard (#660)', async () => {
  window.history.pushState(null, '', '/form');
  const view = render(app(true));
  expect(guardState()).toBe(true);
  const before = window.history.length;
  window.history.back();
  expect(await screen.findByRole('dialog', { name: 'Leave without saving?' })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/form');
  fireEvent.click(screen.getByRole('button', { name: 'Stay' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  // The guard is back on top, so a second Back asks again.
  expect(guardState()).toBe(true);
  expect(window.history.length).toBe(before);
  view.unmount();
});

test('Back with typed text and Leave goes to the page before (#660)', async () => {
  window.history.pushState(null, '', '/earlier');
  window.history.pushState(null, '', '/form');
  render(app(true));
  window.history.back();
  fireEvent.click(await screen.findByRole('button', { name: 'Leave' }));
  await waitFor(() => expect(window.location.pathname).toBe('/earlier'));
});

test('a form that turns clean takes the guard off, so Back needs one press (#660)', async () => {
  window.history.pushState(null, '', '/earlier');
  window.history.pushState(null, '', '/form');
  const view = render(app(true));
  expect(guardState()).toBe(true);
  view.rerender(app(false));
  await waitFor(() => expect(guardState()).toBe(false));
  window.history.back();
  await waitFor(() => expect(window.location.pathname).toBe('/earlier'));
  expect(screen.queryByRole('dialog')).toBeNull();
});
