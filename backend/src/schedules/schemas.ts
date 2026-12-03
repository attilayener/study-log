import { z } from 'zod/v4';

import { calendarDate, isCalendarDate } from '../dates.js';
import { bodyId } from '../textbook-contents.js';
import { missingOrInvalid } from '../validation.js';
import { daysInPeriod, maxScheduleDays } from './plan.js';

const title = z
  .string(missingOrInvalid('Enter the schedule name', 'The schedule name format is invalid'))
  .trim()
  .refine((value) => value.length >= 1, 'Enter the schedule name')
  .refine((value) => value.length <= 200, 'The schedule name must be at most 200 characters');

const dateField = (label: string) =>
  calendarDate(
    z.string(missingOrInvalid(`Enter the ${label}`, `The ${label} format is invalid`)),
    `The ${label} must be in YYYY-MM-DD format`,
  );

const minutes = (label: string) =>
  z
    .number(missingOrInvalid(`Enter the ${label} amount`, `The ${label} amount format is invalid`))
    .int(`The ${label} amount must be a whole number of minutes`)
    .min(0, `The ${label} amount must be at least 0 minutes`)
    .max(1440, `The ${label} amount must be at most 24 hours`);

export const scheduleCreateInput = z
  .object(
    {
      title,
      startDate: dateField('start date'),
      endDate: dateField('end date'),
      weekdayMinutes: minutes('weekday'),
      restDayMinutes: minutes('weekend and holiday'),
      // Without it the schedule holds only time. Without an end of the range, it runs to that end
      // of the book.
      chapters: z
        .object(
          {
            textbookId: bodyId('textbook'),
            fromContentId: bodyId('first chapter').nullable().default(null),
            toContentId: bodyId('last chapter').nullable().default(null),
          },
          { error: 'Send the chapter range as a JSON object' },
        )
        .optional(),
    },
    { error: 'Send the schedule as a JSON object' },
  )
  .superRefine((input, ctx) => {
    // A missing, mistyped or wrong date already stops this check (#159) and says so itself; the
    // guard keeps the period from being worked out on a wrong date if that ever changes.
    if (!isCalendarDate(input.startDate) || !isCalendarDate(input.endDate)) return;
    if (input.endDate < input.startDate)
      ctx.addIssue({ code: 'custom', message: 'The end date must be after the start date' });
    else if (daysInPeriod(input.startDate, input.endDate) > maxScheduleDays)
      ctx.addIssue({
        code: 'custom',
        message: `A schedule can span at most ${maxScheduleDays} days`,
      });
    // Refused here too, so no holidays are read for it.
    if (input.weekdayMinutes === 0 && input.restDayMinutes === 0)
      ctx.addIssue({ code: 'custom', message: 'Weekday and weekend/holiday amounts are both 0' });
  });

// The period and the amounts stay: changing them would need the holidays again, and they are read
// only when creating (rule sections 3, 6).
export const scheduleUpdateInput = z.object(
  { title },
  { error: 'Send the schedule as a JSON object' },
);

// Moving a day (rule section 4). `withLater` takes the open days from it onward along, keeping their gaps.
export const moveInput = z.object(
  {
    date: dateField('move date'),
    withLater: z.boolean({ error: 'The move-later flag is invalid' }).default(false),
  },
  { error: 'Send the date as a JSON object' },
);
