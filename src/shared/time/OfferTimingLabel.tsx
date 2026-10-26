import { useEffect, useState } from "react";
import { remainingOfferTime } from "./offerTiming";
export function OfferTiming({ endsAt }: { endsAt: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  return <span>{remainingOfferTime(endsAt, now)}</span>;
}
