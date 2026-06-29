/**
 * RNF-02: Persistent retry queue with backoff.
 * Failed writes are queued in localStorage and retried silently.
 */

const QUEUE_KEY = "hv_retry_queue";
const MAX_RETRIES = 5;
const RETRY_INTERVAL = 30_000; // 30 seconds

export interface RetryEntry<T = unknown> {
  id: string;
  type: "create" | "update" | "update-full" | "delete";
  table: string;
  payload: T;
  retryCount: number;
  lastAttempt: number | null;
}

function getQueue<T = unknown>(): RetryEntry<T>[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveQueue<T = unknown>(queue: RetryEntry<T>[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // silently ignore
  }
}

export function enqueueRetry<T>(
  entry: Omit<RetryEntry<T>, "retryCount" | "lastAttempt">,
): void {
  const queue = getQueue<T>();
  queue.push({ ...entry, retryCount: 0, lastAttempt: null });
  saveQueue(queue);
}

export function dequeueRetry(id: string): void {
  const queue = getQueue();
  const filtered = queue.filter((e) => e.id !== id);
  saveQueue(filtered);
}

export function getPendingCount(): number {
  return getQueue().length;
}

export function processQueue(
  processor: (entry: RetryEntry) => Promise<boolean>,
): void {
  const queue = getQueue();
  const now = Date.now();

  const due = queue.filter(
    (e) =>
      e.retryCount < MAX_RETRIES &&
      (!e.lastAttempt || now - e.lastAttempt >= RETRY_INTERVAL),
  );

  if (due.length === 0) return;

  Promise.allSettled(
    due.map(async (entry) => {
      try {
        const success = await processor(entry);
        if (success) {
          dequeueRetry(entry.id);
        } else {
          markAttempt(entry.id);
        }
      } catch {
        markAttempt(entry.id);
      }
    }),
  );
}

function markAttempt(id: string): void {
  const queue = getQueue();
  const entry = queue.find((e) => e.id === id);
  if (!entry) return;
  entry.retryCount++;
  entry.lastAttempt = Date.now();
  saveQueue(queue);
}

export function getFailedEntries<T = unknown>(): RetryEntry<T>[] {
  return (getQueue() as RetryEntry<T>[]).filter(
    (e) => e.retryCount >= MAX_RETRIES,
  );
}
