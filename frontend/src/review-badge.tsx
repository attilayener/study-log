import { BellRing } from 'lucide-react';
import { Link } from 'react-router';

import { Badge } from './components/ui/badge';
import { plural } from './lib/format';
import { useDueReviewCount } from './use-due-review-count';

// The top bar link to the reviews page, shown while reviews are due (#44). The phone shows the count on the Reviews tab instead.
export function ReviewBadge({ to, day }: { to: string; day?: string }) {
  const count = useDueReviewCount(day);
  if (count === 0) return null;
  return (
    <Link
      to={to}
      aria-label={`${plural(count, 'review')} today`}
      className="flex min-h-11 items-center gap-2 rounded-md px-2 outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <BellRing className="size-4 shrink-0" aria-hidden />
      <Badge variant="destructive">{count}</Badge>
    </Link>
  );
}
