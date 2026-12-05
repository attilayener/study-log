import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { StickyActionBar } from './sticky-action-bar';

test('keeps its buttons in a sticky bar', () => {
  render(
    <StickyActionBar>
      <button type="button">Save</button>
    </StickyActionBar>,
  );
  expect(screen.getByRole('button', { name: 'Save' }).parentElement).toHaveClass('sticky');
});
