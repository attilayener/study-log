// Local fallback for the autosave-indicator pattern. Replace with the design-system version when sirloinbh/design-system#120 ships.

// Says whether the text typed on this page is kept. The region is always mounted so screen readers announce a change.
export function AutosaveIndicator({ unsaved }: { unsaved: boolean }) {
  return (
    <p role="status" className="m-0 min-h-5 text-caption text-muted-foreground">
      {unsaved ? 'Draft kept on this page. Not saved yet.' : ''}
    </p>
  );
}
