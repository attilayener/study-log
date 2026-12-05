// Unsaved drafts kept in this browser (#659), so a reload or a closed tab does not lose typed text. Every call is
// wrapped: storage can be blocked, full or missing (a private window), and the screen must work without it.
const prefix = 'study-log:draft:';

export function readDraft(name: string): unknown {
  try {
    const text = window.localStorage.getItem(prefix + name);
    return text === null ? undefined : (JSON.parse(text) as unknown);
  } catch {
    return undefined;
  }
}

export function writeDraft(name: string, value: unknown): void {
  try {
    window.localStorage.setItem(prefix + name, JSON.stringify(value));
  } catch {
    // Not kept; the page still holds the text.
  }
}

export function clearDraft(name: string): void {
  try {
    window.localStorage.removeItem(prefix + name);
  } catch {
    // Nothing to remove.
  }
}
