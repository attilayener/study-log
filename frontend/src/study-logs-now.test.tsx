import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { serviceClock } from './study-logs-data';
import { fakeApi } from './test/fake-api';
import { render } from './test/render';
import { StudyLogScreen } from './test/study-log-screen';

const today = '2026-10-31';

function server() {
  return fakeApi({
    'GET /api/textbooks': { body: { textbooks: [] } },
    'GET /api/study-logs': { body: { studyLogs: [] } },
    'GET /api/study-logs/calendar': { body: { month: today.slice(0, 7), days: [] } },
  });
}

afterEach(() => vi.useRealTimers());

test('serviceClock is the Asia/Seoul clock whatever the browser time zone is', () => {
  // 2026-10-31 23:30 UTC is 08:30 the next day in Seoul.
  expect(serviceClock(new Date('2026-10-31T23:30:00Z'))).toBe('08:30');
  expect(serviceClock(new Date('2026-10-31T15:00:00Z'))).toBe('00:00');
  expect(serviceClock(new Date('2026-10-31T14:59:00Z'))).toBe('23:59');
  // The same moment written in another zone's offset is the same Seoul time.
  expect(serviceClock(new Date('2026-10-31T09:05:00-08:00'))).toBe('02:05');
});

test('each Now button fills its own field and leaves the other alone', async () => {
  server();
  render(<StudyLogScreen today={today} />);
  const start = await screen.findByLabelText<HTMLInputElement>('Start');
  const end = screen.getByLabelText<HTMLInputElement>('End');
  fireEvent.change(end, { target: { value: '18:00' } });
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-31T00:07:00Z')); // 09:07 in Seoul
  fireEvent.click(screen.getByRole('button', { name: 'Set start to now' }));
  await waitFor(() => expect(start.value).toBe('09:07'));
  expect(end.value).toBe('18:00');
  vi.setSystemTime(new Date('2026-10-31T03:45:00Z')); // 12:45 in Seoul
  fireEvent.click(screen.getByRole('button', { name: 'Set end to now' }));
  await waitFor(() => expect(end.value).toBe('12:45'));
  expect(start.value).toBe('09:07');
});

test('the fields stay editable after Now fills them', async () => {
  server();
  render(<StudyLogScreen today={today} />);
  const start = await screen.findByLabelText<HTMLInputElement>('Start');
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-31T00:07:00Z'));
  fireEvent.click(screen.getByRole('button', { name: 'Set start to now' }));
  await waitFor(() => expect(start.value).toBe('09:07'));
  fireEvent.change(start, { target: { value: '08:00' } });
  await waitFor(() => expect(start.value).toBe('08:00'));
});
