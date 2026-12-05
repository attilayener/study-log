// Local fallback for the recent-searches pattern. Replace with the design-system version when sirloinbh/design-system#126 ships.
import { Button } from '../components/ui/button';

export function RecentSearches({
  items,
  onPick,
  onClear,
}: {
  items: string[];
  onPick: (term: string) => void;
  onClear: () => void;
}) {
  if (items.length === 0) return null;
  return (
    <section className="recent-searches" aria-label="Recent searches">
      <h3 className="recent-searches-head">Recent searches</h3>
      <ul className="log-actions">
        {items.map((item) => (
          <li key={item}>
            <Button type="button" variant="outline" size="sm" onClick={() => onPick(item)}>
              {item}
            </Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="ghost" size="sm" onClick={onClear}>
        Clear recent searches
      </Button>
    </section>
  );
}
