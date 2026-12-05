// Local fallback for the streak pattern. Replace with the design-system version when sirloinbh/design-system#123 ships.
import { plural } from '../lib/format';

// The current run of study days and, when known, the best run so far.
export function Streak({ days, best }: { days: number; best?: number }) {
  return (
    <p className="m-0" data-streak>
      Study streak: <strong>{plural(days, 'day')}</strong>
      {best !== undefined && best > 0 && (
        <span className="text-muted-foreground" data-best-streak>
          {' '}
          · Best: {plural(best, 'day')}
        </span>
      )}
    </p>
  );
}
