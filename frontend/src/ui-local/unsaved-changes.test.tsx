import { fireEvent, render, screen } from '@testing-library/react';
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
