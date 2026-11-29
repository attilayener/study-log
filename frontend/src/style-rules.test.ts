import { describe, expect, test } from 'vitest';

import { css, ruleBody } from './test/style-rules';

describe('style rules', () => {
  // #394: the import buttons of the Coding screen are wider than a 390px phone when side by side.
  test('button rows wrap instead of widening the page', () => {
    expect(ruleBody('.actions')).toMatch(/flex-wrap/);
    expect(ruleBody('.log-actions')).toMatch(/flex-wrap/);
  });

  // #395: the check boxes of a schedule are 18px; the label around them is the 44px touch target.
  test('schedule day controls have a 44px touch target', () => {
    expect(ruleBody('.schedule-days .schedule-day-check')).toMatch(/min-h-11/);
    expect(ruleBody('.schedule-move .schedule-later')).toMatch(/min-h-11/);
  });

  // #535: Algorithms, Settings and the Week and 12 weeks views of the Dashboard share the page container.
  test('the page container and its card headings cover every page wrapper', () => {
    const rule = (body: RegExp) =>
      [...css.matchAll(/(^|\n)([^{}@/][^{}]*)\{([^{}]*)\}/g)].find((match) =>
        body.test(match[3] ?? ''),
      )?.[2] ?? '';
    const container = rule(/max-w-\[960px\]/);
    const headings = rule(/mt-0 mb-4 text-body/);
    for (const page of [
      '.study-logs',
      '.textbooks',
      '.stats',
      '.coding',
      '.settings',
      '.dashboard-view',
    ]) {
      expect(container).toContain(page);
      expect(headings).toContain(page);
    }
    expect(headings).toMatch(/\)\s*h2\s*$/);
    // An empty grid item still takes a gap; the empty status line on Algorithms leaves the grid.
    expect(ruleBody(".coding > [role='status']:empty")).toMatch(/absolute/);
  });

  // #396: below 16px iOS zooms the page when a field is focused; text under 13px is too small to read.
  test('text areas are 16px on a phone and no page text rule is under 13px', () => {
    expect(ruleBody(':where(.legacy) textarea')).toMatch(/text-body(?!-)/);
    expect(css).not.toMatch(/text-\[1[0-2]px\]/);
  });
});
