// Local fallback for the undo pattern. Replace with the design-system version when sirloinbh/design-system#119 ships.
import { Button } from '../components/ui/button';

// A message with an Undo button. It stays until the caller removes it, and is announced politely.
export function UndoToast({ message, onUndo }: { message: string; onUndo: () => void }) {
  return (
    <div className="undo-toast" role="status">
      <span>{message}</span>
      <Button type="button" variant="outline" size="sm" onClick={onUndo}>
        Undo
      </Button>
    </div>
  );
}
