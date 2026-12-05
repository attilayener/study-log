// Local fallback for the completed-strikethrough pattern. Replace with the design-system version when sirloinbh/design-system#123 ships.
import type { ReactNode } from 'react';

// Strikes the text through once its task is done. The words stay readable, and `done` is also said in text.
export function CompletedStrikethrough({ done, children }: { done: boolean; children: ReactNode }) {
  return <span className={done ? 'completed-strikethrough' : undefined}>{children}</span>;
}
