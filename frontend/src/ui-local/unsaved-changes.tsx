// Local fallback for the unsaved-changes pattern. Replace with the design-system version when sirloinbh/design-system#127 ships.
import { useEffect, useRef, useState } from 'react';
import { useInRouterContext, useNavigate } from 'react-router';

import { ConfirmDialog } from '../components/ui/confirm-dialog';

// Asks before leaving while `dirty`: closing or reloading the tab (the browser's own prompt) and following a link inside
// the app (a dialog). The app uses a plain BrowserRouter, which cannot block a navigation, so links are caught on click.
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
  return <Guard dirty={dirty} go={(to) => void navigate(to)} />;
}

function Guard({ dirty, go }: { dirty: boolean; go: (to: string) => void }) {
  const [target, setTarget] = useState<string>();
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!dirty) return;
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
      setTarget(to);
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);

  return (
    <ConfirmDialog
      open={target !== undefined}
      onOpenChange={(open) => !open && setTarget(undefined)}
      title="Leave without saving?"
      description="What you typed on this page is not saved yet."
      confirmLabel="Leave"
      cancelLabel="Stay"
      returnFocusRef={opener}
      onConfirm={() => {
        if (target !== undefined) go(target);
        setTarget(undefined);
      }}
    />
  );
}
