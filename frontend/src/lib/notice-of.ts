import type { NoticeValue } from './use-notice';

/** A screen's own message state (`status` or `alert`) as the value the shared `Notice` shows (#1460). */
export function noticeOf(
  message: { kind: 'status' | 'alert'; text: string } | undefined,
): NoticeValue | undefined {
  return message && { kind: message.kind === 'alert' ? 'error' : 'status', text: message.text };
}
