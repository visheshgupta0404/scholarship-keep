let until = 0;
const listeners = new Set<() => void>();
export const retryMilliseconds = () => Math.max(0, until - Date.now());
export function respectRetryAfter(value: string | null, now = Date.now()) {
  const seconds = value && /^\d+$/.test(value) ? Number(value) : NaN;
  const target = Number.isFinite(seconds)
    ? now + seconds * 1000
    : value
      ? Date.parse(value)
      : NaN;
  until = Math.max(
    until,
    Number.isFinite(target) && target > now ? target : now + 60000,
  );
  listeners.forEach((fn) => fn());
}
export function subscribeRetry(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
