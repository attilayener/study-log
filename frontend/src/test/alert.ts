import { screen, waitFor } from '@testing-library/react';

// #1460: the shared Notice keeps an empty role="alert" in the page, so a screen can have several alerts. These
// helpers see only the ones that have a message: `getAlert` expects one, `queryAlert` is null when there is none.
// Pass `within(region)` to look in one region only.
type Scope = Pick<typeof screen, 'queryAllByRole'>;

const shown = (scope: Scope) =>
  scope.queryAllByRole('alert').filter((node) => (node.textContent ?? '').trim() !== '');

export function queryAlert(scope: Scope = screen) {
  const alerts = shown(scope);
  if (alerts.length > 1)
    throw new Error(`Expected at most one message alert, found ${alerts.length}`);
  return alerts[0] ?? null;
}

export function getAlert(scope: Scope = screen) {
  const alert = queryAlert(scope);
  if (!alert) throw new Error('Expected a message alert, found none');
  return alert;
}

export const findAlert = (scope: Scope = screen) => waitFor(() => getAlert(scope));
