import { useEffect, useRef, useState } from 'react';

import { useBusy } from './components/busy-button/use-busy';

// One request at a time on a screen with several buttons (#581). It is the shared `useBusy`
// (single flight, focus returned to the pressed control) plus the name of the running action, so
// only the button that was pressed shows its spinner: `<BusyButton busy={action === 'save'}>`.
// `busy` disables the fields while any action runs.
//
// Focus: the controls are disabled while an action runs, and a disabled element that has focus makes
// focus fall to the page. The shared hook gives focus back in its `finally`, before React has enabled
// the control again, so that call does nothing. This hook remembers the focused element and, in an
// effect after the re-render, gives focus back if it fell to the page and the element can take it (#610).
// A screen that moves focus itself (its effect runs after this one) still wins.
export function useActionBusy() {
  const { busy, run } = useBusy();
  const [action, setAction] = useState<string>();
  const focused = useRef<Element | null>(null);
  useEffect(() => {
    if (busy) return;
    const element = focused.current;
    focused.current = null;
    if (!(element instanceof HTMLElement) || !element.isConnected) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    if (element.matches(':disabled')) return;
    element.focus();
  }, [busy]);
  const runAction = <T>(name: string, task: () => Promise<T> | T) =>
    run(async () => {
      focused.current = document.activeElement;
      setAction(name);
      try {
        return await task();
      } finally {
        setAction(undefined);
      }
    });
  return { busy, action, run: runAction };
}
