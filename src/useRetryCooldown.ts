import { useEffect, useState } from "react";
import { retryMilliseconds, subscribeRetry } from "./retry-window";
export function useRetryCooldown() {
  const [seconds, setSeconds] = useState(() =>
    Math.ceil(retryMilliseconds() / 1000),
  );
  useEffect(() => {
    const update = () => setSeconds(Math.ceil(retryMilliseconds() / 1000));
    const unsubscribe = subscribeRetry(update);
    const timer = setInterval(update, 1000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);
  return seconds;
}
