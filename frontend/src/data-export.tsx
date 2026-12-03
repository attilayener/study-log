import { useState } from 'react';

import { buttonVariants } from './components/ui/button';
import { exportPath } from './export-path';
import { DateInput } from './picker-fields';

const downloads = [
  { path: '/api/export/study-logs.csv', label: 'Download study logs (CSV)' },
  { path: '/api/export/exercises.md', label: 'Download exercises (Markdown)' },
  { path: '/api/export/retrospectives.md', label: 'Download retrospectives (Markdown)' },
] as const;

// The whole database as one JSON file (#584). It ignores the date range: a full copy is the point.
const allDataPath = '/api/export/all.json';

// Data export (#364): a copy of the study logs (CSV, opens in a spreadsheet), the exercises with their
// answers and the retrospectives (Markdown), optionally for one date range. The browser downloads
// the answer as a file, so nothing is held in the page.
export function DataExport() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const invalid = from !== '' && to !== '' && from > to;
  return (
    <section className="card" aria-label="Data export">
      <h2>Export your data</h2>
      <div className="log-form">
        <DateInput
          text="From"
          className="half"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <DateInput
          text="To"
          className="half"
          value={to}
          onChange={(event) => setTo(event.target.value)}
        />
        {invalid && (
          <p role="alert" className="error wide">
            The start date cannot be after the end date
          </p>
        )}
        <div className="actions wide flex-wrap">
          {downloads.map(({ path, label }) =>
            invalid ? (
              <span
                key={path}
                aria-disabled="true"
                className={`${buttonVariants({ variant: 'outline' })} opacity-50`}
              >
                {label}
              </span>
            ) : (
              <a
                key={path}
                href={exportPath(path, from, to)}
                download
                className={buttonVariants({ variant: 'outline' })}
              >
                {label}
              </a>
            ),
          )}
        </div>
        <p className="muted wide">
          The full copy has every table (textbooks, schedules, reviews, coding problems, goals and
          more) in one JSON file. The date range above does not apply to it. Uploaded problem and
          answer files (PDFs and photos) are listed by name but their contents are not included.
        </p>
        <div className="actions wide flex-wrap">
          <a href={allDataPath} download className={buttonVariants({ variant: 'outline' })}>
            Download all data (JSON)
          </a>
        </div>
      </div>
    </section>
  );
}
