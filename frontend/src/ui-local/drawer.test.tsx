import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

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

function phone(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  // @ts-expect-error -- jsdom has no matchMedia; remove the test double again.
  delete window.matchMedia;
});

test('on a phone the detail is a bottom sheet, and Escape still closes it', () => {
  phone(true);
  const onOpenChange = vi.fn();
  render(
    <DetailDrawer open onOpenChange={onOpenChange} title="Problem 1">
      <p>Attempts go here</p>
    </DetailDrawer>,
  );
  const dialog = screen.getByRole('dialog', { name: 'Problem 1' });
  expect(dialog.className).toContain('inset-x-0');
  expect(dialog.className).not.toContain('right-0');
  expect(screen.getByText('Attempts go here')).toBeInTheDocument();
  fireEvent.keyDown(dialog, { key: 'Escape' });
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test('from md up the detail is the right-hand drawer', () => {
  phone(false);
  render(
    <DetailDrawer open onOpenChange={() => {}} title="Problem 1">
      <p>Attempts go here</p>
    </DetailDrawer>,
  );
  expect(screen.getByRole('dialog', { name: 'Problem 1' }).className).toContain('right-0');
});
