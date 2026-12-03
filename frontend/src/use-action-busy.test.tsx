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
  function Twice() {
    const { run } = useActionBusy();
    const task = () => {
      calls++;
      return new Promise<void>((resolve) => setTimeout(resolve, 20));
    };
    return (
      <button type="button" onClick={() => void Promise.all([run('a', task), run('b', task)])}>
        Go
      </button>
    );
  }
  render(<Twice />);
  fireEvent.click(screen.getByRole('button', { name: 'Go' }));
  await waitFor(() => expect(calls).toBe(1));
});
