// Local fallback for the no-filter-results pattern. Replace with the design-system version when sirloinbh/design-system#126 ships.
import { Button } from '../components/ui/button';
import { EmptyState } from '../components/ui/empty-state';

// Shown when filters hide every row: it says so and offers one tap to clear them.
export function NoFilterResults({ title, onClear }: { title: string; onClear: () => void }) {
  return (
    <EmptyState
      title={title}
      headingLevel="h3"
      description="Try removing a filter or changing the search."
      action={
        <Button type="button" variant="outline" onClick={onClear}>
          Clear filters
        </Button>
      }
    />
  );
}
