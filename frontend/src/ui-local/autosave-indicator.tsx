// Local fallback for the autosave-indicator pattern. Replace with the design-system version when sirloinbh/design-system#120 ships.

// Says whether the text typed on this page is kept. `stored` means it is also kept in this browser, so a reload keeps it.
// The region is always mounted so screen readers announce a change.
export function AutosaveIndicator({
  unsaved,
  stored = true,
}: {
  unsaved: boolean;
  stored?: boolean;
}) {
  return (
    <p role="status" className="m-0 min-h-5 text-caption text-muted-foreground">
      {unsaved
        ? stored
          ? 'Draft saved on this device. Not in your log yet.'
          : 'Changes not saved yet.'
        : ''}
    </p>
  );
}
