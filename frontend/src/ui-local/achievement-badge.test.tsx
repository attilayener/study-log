import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { AchievementBadge } from './achievement-badge';

test('shows the label as text and hides the star from screen readers', () => {
  const { container } = render(<AchievementBadge label="Daily goal reached" />);
  expect(screen.getByText(/Daily goal reached/)).toBeInTheDocument();
  expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('★');
});
