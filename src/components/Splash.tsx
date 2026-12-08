import { useEffect, useState } from "react";
import { Ruler } from "lucide-react";

/** Branded launch screen — greets Shakil, then fades into the app. */
export function Splash() {
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 500 : 1600;
    const t1 = window.setTimeout(() => setFading(true), hold);
    const t2 = window.setTimeout(() => setGone(true), hold + 550);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (gone) return null;
  return (
    <div className={`splash ${fading ? "splash-out" : ""}`} role="status" aria-label="Loading PWD Estimator">
      <div className="splash-inner flex flex-col items-center">
        <span className="grid h-20 w-20 place-items-center rounded-3xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
          <Ruler size={40} className="text-white" />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-white">Hello Shakil</h1>
        <p className="mt-1 text-sm text-teal-100/80">PWD Estimator · Schedule of Rates 2026</p>
        <div className="mt-7 h-1 w-40 overflow-hidden rounded-full bg-white/20">
          <span className="splash-bar block h-full w-full rounded-full bg-white/80" />
        </div>
      </div>
    </div>
  );
}
