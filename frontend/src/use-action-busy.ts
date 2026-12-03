import { useState } from 'react';

import { useBusy } from './components/busy-button/use-busy';

// One request at a time on a screen with several buttons (#581). It is the shared `useBusy`
// (single flight, focus returned to the pressed control) plus the name of the running action, so
// only the button that was pressed shows its spinner: `<BusyButton busy={action === 'save'}>`.
// `busy` disables the fields while any action runs.
export function useActionBusy() {
  const { busy, run } = useBusy();
  const [action, setAction] = useState<string>();
  const runAction = <T>(name: string, task: () => Promise<T> | T) =>
    run(async () => {
      setAction(name);
      try {
        return await task();
      } finally {
        setAction(undefined);
      }
    });
  return { busy, action, run: runAction };
}
