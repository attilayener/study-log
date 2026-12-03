import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';

import { BusyButton } from './components/busy-button/busy-button';
import { useActionBusy } from './use-action-busy';

function Screen({ finish }: { finish: Promise<void> }) {
  const { busy, action, run } = useActionBusy();
  return (
    <>
      <BusyButton busy={action === 'save'} onClick={() => void run('save', () => finish)}>
        Save
      </BusyButton>
      <button type="button" disabled={busy}>
        Other
      </button>
    </>
  );
}

test('only the pressed button shows its spinner, and every other control waits', async () => {
  let release = () => {};
  const finish = new Promise<void>((resolve) => (release = resolve));
  render(<Screen finish={finish} />);
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByRole('button', { name: 'Other' })).toBeDisabled();
  expect(screen.getAllByRole('status', { name: 'Working' })).toHaveLength(1);
  release();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Other' })).toBeEnabled());
  expect(screen.queryByRole('status', { name: 'Working' })).toBeNull();
});

test('a second press while one action runs does nothing', async () => {
  let calls = 0;
  let release = () => {};
  const finish = new Promise<void>((resolve) => (release = resolve));
  function Twice() {
    const { busy, run } = useActionBusy();
    const task = () => {
      calls++;
      return finish;
    };
    return (
      <button
        type="button"
        aria-busy={busy}
        onClick={() => void Promise.all([run('a', task), run('b', task)])}
      >
        Go
      </button>
    );
  }
  render(<Twice />);
  const go = screen.getByRole('button', { name: 'Go' });
  fireEvent.click(go);
  await waitFor(() => expect(go).toHaveAttribute('aria-busy', 'true'));
  release();
  await waitFor(() => expect(go).toHaveAttribute('aria-busy', 'false'));
  expect(calls).toBe(1);
});
