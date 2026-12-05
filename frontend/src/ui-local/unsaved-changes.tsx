// Local fallback for the unsaved-changes pattern. Replace with the design-system version when sirloinbh/design-system#127 ships.
import { useEffect, useRef, useState } from 'react';
import { useInRouterContext, useNavigate } from 'react-router';

import { ConfirmDialog } from '../components/ui/confirm-dialog';

// Asks before leaving while `dirty`: closing or reloading the tab (the browser's own prompt), following a link inside the
// app (a dialog) and the browser's Back button (a dialog). The app uses a plain BrowserRouter, which cannot block a
// navigation, so links are caught on click, and Back is caught by keeping one extra history entry (a sentinel) on top of
// the page while the form is dirty: Back removes the sentinel and lands on the same page, where the dialog opens.
export function UnsavedChangesGuard({ dirty }: { dirty: boolean }) {
  // Inside the app there is always a router; a screen rendered alone (a test, a story) has none and just follows the link.
  return useInRouterContext() ? (
    <RoutedGuard dirty={dirty} />
  ) : (
    <Guard dirty={dirty} go={(to) => window.location.assign(to)} />
  );
}

function RoutedGuard({ dirty }: { dirty: boolean }) {
  const navigate = useNavigate();
  return <Guard dirty={dirty} go={(to) => void navigate(to, { replace: true })} />;
}

function Guard({ dirty, go }: { dirty: boolean; go: (to: string) => void }) {
  // What the dialog is about: a link to follow, or the Back button that was pressed.
  const [target, setTarget] = useState<{ to: string } | 'back'>();
  const opener = useRef<HTMLElement | null>(null);
  // Whether the sentinel entry is on top of the history, and whether the page is being left on purpose.
  const sentinel = useRef(false);
  const leaving = useRef(false);
  const pushSentinel = () => {
    window.history.pushState(
      { ...(window.history.state as object | null), unsavedGuard: true },
      '',
    );
    sentinel.current = true;
  };

  useEffect(() => {
    if (!dirty) return;
    leaving.current = false;
    pushSentinel();
    const onPop = () => {
      // Still on a sentinel entry (an older one being removed): not a press of Back from this page.
      if (
        !sentinel.current ||
        (window.history.state as { unsavedGuard?: boolean } | null)?.unsavedGuard
      )
        return;
      sentinel.current = false;
      setTarget('back');
    };
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== '_self') return;
      if (link.origin !== window.location.origin || link.hasAttribute('download')) return;
      const to = link.pathname + link.search + link.hash;
      // A link to the page being edited (the skip link, the same address) leaves nothing behind.
      if (link.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      opener.current = link;
      setTarget({ to });
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', onClick, true);
      // The form is clean again (saved): take the sentinel off, so Back needs one press.
      if (sentinel.current && !leaving.current) {
        sentinel.current = false;
        window.history.back();
      }
    };
    // `pushSentinel` only touches refs and the history.
  }, [dirty]);

  return (
    <ConfirmDialog
      open={target !== undefined}
      onOpenChange={(open) => {
        if (open) return;
        // Stay after Back: put the sentinel back on top.
        if (target === 'back' && !leaving.current) pushSentinel();
        setTarget(undefined);
      }}
      title="Leave without saving?"
      description="What you typed on this page is not saved yet."
      confirmLabel="Leave"
      cancelLabel="Stay"
      returnFocusRef={opener}
      onConfirm={() => {
        leaving.current = true;
        // Back: the sentinel is already gone, so one more step goes to the page before. A link replaces the sentinel.
        if (target === 'back') window.history.back();
        else if (target) go(target.to);
        setTarget(undefined);
      }}
    />
  );
}
