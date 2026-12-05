// Local fallback for the drawer pattern. Replace with the design-system version when sirloinbh/design-system#118 ships.
import type { ReactNode } from 'react';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../components/ui/sheet';

// A detail panel from the right edge that leaves the list in view and usable behind it (not modal: no overlay,
// and the page's status messages stay readable). Escape, the close button and a tap outside close it. The phone bottom sheet is added once lane-1's
// bottom-sheet is on main.
export function DetailDrawer({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription className={description ? undefined : 'sr-only'}>
            {description ?? `Details of ${title}`}
          </SheetDescription>
        </SheetHeader>
        <div className="coding-drawer-body px-4 pb-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
