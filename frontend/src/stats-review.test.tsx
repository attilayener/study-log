import { fireEvent, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';

import { finishedPath } from './finished-stats';
import { Stats } from './stats';
import { reviewBars } from './study-stats';
import { fakeApi } from './test/fake-api';
import { finishedDays, finishedStats } from './test/finished';
import { render } from './test/render';

const reviews = {
  period: 'week',
  from: '2026-10-25',
  to: '2026-10-31',
  scheduled: 4,
  completed: 3,
  delayed: 2,
  completionRate: 75,
};

function server(answers: { reviews?: unknown; reviewsStatus?: number } = {}) {
  return fakeApi({
    'GET /api/textbooks': { body: { textbooks: [] } },
    'GET /api/stats/reviews': answers.reviewsStatus
      ? { status: answers.reviewsStatus, body: { error: 'Server error' } }
      : { body: answers.reviews ?? reviews },
    'GET /api/stats/finished-days': { body: finishedDays() },
    'GET /api/stats/textbooks': {
      body: {
        textbooks: [],
        schedule: {
          plannedMinutes: 0,
          achievedMinutes: 0,
          achievementRate: null,
          dueDays: 0,
          onTimeDays: 0,
          adherenceRate: null,
        },
      },
    },
    'GET /api/stats/finished-contents': { body: finishedStats({ chapters: 2, sections: 3 }) },
  });
}

const reviewCard = () =>
  within(document.querySelector<HTMLElement>('section[aria-labelledby="review-chart-heading"]')!);

test('the completion rate and its counts are shown for the period', async () => {
  server();
  render(<Stats />);
  expect(await reviewCard().findByText('75%')).toBeTruthy();
  expect(reviewCard().getByRole('heading', { name: 'Review completion rate' })).toBeTruthy();
  expect(
    reviewCard().getByText(/This week: 3 of 4 scheduled reviews completed, 2 delayed/),
  ).toBeTruthy();
  // The rate is also drawn against its target of 80%.
  const meter = reviewCard().getByRole('meter', { name: 'Completion against target' });
  expect(meter).toHaveAttribute('aria-valuenow', '75');
  expect(meter).toHaveAttribute('aria-valuetext', '75%, target 80%');
  // The counts are a captioned figure whose values are also a table.
  const table = reviewCard().getByRole('table', { name: 'Reviews by state' });
  expect(within(table).getByRole('cell', { name: '4' })).toBeInTheDocument();
  expect(within(table).getByRole('rowheader', { name: 'Delayed 2' })).toBeInTheDocument();
});

test('the page holds the card of textbooks and schedules', async () => {
  server();
  render(<Stats />);
  expect(
    await screen.findByRole('region', { name: 'Textbooks and schedules' }),
  ).toBeInTheDocument();
});

test('picking a period asks for its reviews too', async () => {
  const api = server();
  render(<Stats />);
  await reviewCard().findByText('75%');
  fireEvent.click(
    within(screen.getByRole('group', { name: 'Period' })).getByRole('button', {
      name: 'This month',
    }),
  );
  await api.requested((r) => r.path === '/api/stats/reviews?period=month');
});

test('a period without scheduled reviews says so instead of a rate', async () => {
  server({ reviews: { ...reviews, scheduled: 0, completed: 0, delayed: 0, completionRate: null } });
  render(<Stats />);
  expect(await reviewCard().findByText('No reviews were scheduled for this week')).toBeTruthy();
  expect(reviewCard().queryByText(/%$/)).toBeNull();
});

test('a failed review load stays inside its card', async () => {
  server({ reviewsStatus: 500 });
  render(<Stats />);
  expect(await reviewCard().findByRole('alert')).toBeTruthy();
  expect(await screen.findByRole('region', { name: 'Finished metrics' })).toBeTruthy();
});

test('the request asks for the period and leaves out the textbook when all are wanted', () => {
  expect(finishedPath('week')).toBe('/api/stats/finished-contents?period=week');
  expect(finishedPath('all', '7')).toBe('/api/stats/finished-contents?period=all&textbookId=7');
});

test('the bars are the three counts, in order', () => {
  expect(
    reviewBars({ ...reviews, delayed: 0 } as never).map((bar) => `${bar.label}:${bar.count}`),
  ).toEqual(['Scheduled 4:4', 'Done 3:3', 'Delayed 0:0']);
});
