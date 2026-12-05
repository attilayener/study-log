import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { CompletionStamp } from './completion-stamp';

afterEach(() => vi.unstubAllGlobals());

const stubMedia = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

test('is a named image and animates by default', () => {
  stubMedia(false);
  render(<CompletionStamp label="Goal reached" />);
  const stamp = screen.getByRole('img', { name: 'Goal reached' });
  expect(stamp).toHaveAttribute('data-animated', 'true');
  expect(stamp.className).toContain('transition-transform');
});

test('plays no animation when reduced motion is set', () => {
  stubMedia(true);
  render(<CompletionStamp label="Goal reached" />);
  const stamp = screen.getByRole('img', { name: 'Goal reached' });
  expect(stamp).toHaveAttribute('data-animated', 'false');
  expect(stamp.className).not.toContain('transition');
  expect(stamp.className).toContain('scale-100');
});

test('without a label it is decorative and hidden from assistive technology', () => {
  stubMedia(false);
  const { container } = render(<CompletionStamp />);
  expect(screen.queryByRole('img')).toBeNull();
  expect(container.querySelector('[data-slot="completion-stamp"]')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
});
