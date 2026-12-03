import React from 'react';

import { CalendarSync } from './calendar-sync';
import { DataExport } from './data-export';

// The Settings page body: the calendar sync and the data export.
export function SettingsPage() {
  return (
    <div className="settings">
      <CalendarSync />
      <DataExport />
    </div>
  );
}
