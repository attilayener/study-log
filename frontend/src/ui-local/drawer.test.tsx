import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { DetailDrawer } from './drawer';

test('an open drawer is a named dialog with its content, and Escape asks to close it', () => {
  const onOpenChange = vi.fn();
  render(
    <DetailDrawer open onOpenChange={onOpenChange} title="Problem 1">
      <p>Attempts go here</p>
    </DetailDrawer>,
  );
  expect(screen.getByRole('dialog', { name: 'Problem 1' })).toBeInTheDocument();
  expect(screen.getByText('Attempts go here')).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test('a closed drawer renders nothing', () => {
  render(
    <DetailDrawer open={false} onOpenChange={() => {}} title="Problem 1">
      <p>Attempts go here</p>
    </DetailDrawer>,
  );
  expect(screen.queryByRole('dialog')).toBeNull();
});
