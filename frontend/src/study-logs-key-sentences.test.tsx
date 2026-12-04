import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';

import { findAlert } from './test/alert';
import { fakeApi } from './test/fake-api';
import { render } from './test/render';
import { StudyLogScreen } from './test/study-log-screen';

// jsdom has no ResizeObserver; the Radix checkbox in the form measures itself with one.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const today = '2026-10-31';

function server() {
  return fakeApi((request) => {
    const { path } = request;
    if (path === '/api/textbooks')
      return { body: { textbooks: [{ id: 1, title: 'Linear Algebra', author: '', edition: '' }] } };
    if (path === '/api/textbooks/1/contents')
      return {
        body: {
          contents: [
            { id: 11, parentId: null, number: '2.1', title: 'Vector spaces', children: [] },
          ],
        },
      };
    if (path === '/api/textbooks/1/contents/11/key-sentences')
      return {
        body: {
          sentences: [
            { kind: 'definition', text: 'A vector space is a set $V$.' },
            { kind: 'theorem', text: 'Every basis has the same size.' },
          ],
          model: 'claude-sonnet-5-5',
        },
      };
    if (path.startsWith('/api/study-logs/calendar'))
      return { body: { month: '2026-10', days: [] } };
    if (path.startsWith('/api/study-logs')) return { body: { studyLogs: [] } };
    return undefined;
  });
}

const entry = () => within(document.querySelector<HTMLFormElement>('form.log-form')!);
const findForm = () =>
  screen
    .findByRole('button', { name: 'Save' })
    .then(() => document.querySelector<HTMLFormElement>('form.log-form')!);
const memo = () => screen.getByLabelText<HTMLTextAreaElement>('Memo');

test('the sentences are offered once a section is chosen and are appended to the memo being written', async () => {
  const api = server();
  render(<StudyLogScreen today={today} />);
  const find = 'Find important sentences in this section';
  expect(screen.queryByRole('button', { name: find })).not.toBeInTheDocument();

  fireEvent.change(await within(await findForm()).findByLabelText('Textbook'), {
    target: { value: '1' },
  });
  await screen.findByRole('option', { name: /Vector spaces/ });
  expect(screen.queryByRole('button', { name: find })).not.toBeInTheDocument();
  fireEvent.change(entry().getByLabelText('Chapter/section'), { target: { value: '11' } });

  // What is already in the memo stays; the sentences go after a blank line.
  fireEvent.change(memo(), { target: { value: 'My notes' } });
  fireEvent.click(await screen.findByRole('button', { name: find }));
  fireEvent.change(screen.getByLabelText('Section text'), { target: { value: 'Some text' } });
  fireEvent.click(screen.getByRole('button', { name: 'Find sentences' }));
  await screen.findByText('Found 2. Check them before adding');
  expect(api.sent.at(-1)?.path).toBe('/api/textbooks/1/contents/11/key-sentences');
  // Nothing was saved as a study log, and finding the sentences did not submit the form.
  expect(api.sent.filter((request) => request.path === '/api/study-logs')).toHaveLength(0);

  fireEvent.click(screen.getByRole('button', { name: 'Add 2 to the memo' }));
  await waitFor(() =>
    expect(memo().value).toBe(
      'My notes\n\nA vector space is a set $V$.\nEvery basis has the same size.',
    ),
  );
});

test('sentences that would pass the memo limit are refused and stay for another try', async () => {
  server();
  render(<StudyLogScreen today={today} />);
  fireEvent.change(await within(await findForm()).findByLabelText('Textbook'), {
    target: { value: '1' },
  });
  await screen.findByRole('option', { name: /Vector spaces/ });
  fireEvent.change(entry().getByLabelText('Chapter/section'), { target: { value: '11' } });
  fireEvent.change(memo(), { target: { value: 'x'.repeat(49990) } });
  fireEvent.click(await screen.findByRole('button', { name: /Find important sentences/ }));
  fireEvent.change(screen.getByLabelText('Section text'), { target: { value: 'Some text' } });
  fireEvent.click(screen.getByRole('button', { name: 'Find sentences' }));
  await screen.findByText('Found 2. Check them before adding');
  fireEvent.click(screen.getByRole('button', { name: 'Add 2 to the memo' }));
  expect(await findAlert()).toHaveTextContent('The memo can hold at most 50,000 characters');
  expect(memo().value).toBe('x'.repeat(49990));
  expect(screen.getByRole('button', { name: 'Add 2 to the memo' })).toBeEnabled();
});
