import { useEffect, useState } from "react";
import { X, Share, SquarePlus, Download } from "lucide-react";

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }>; }
const DISMISS_KEY = "pwa-install-dismissed-at";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000; // re-show after a week

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
}
function isIOS() {
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); // iPadOS reports as Mac
}

export function InstallPrompt() {
  const [mode, setMode] = useState<"ios" | "android" | null>(null);
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);

  useEffect(() => {
    if (isStandalone()) return; // already installed
    const last = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (Date.now() - last < SNOOZE_MS) return; // snoozed

    const onBIP = (e: Event) => { e.preventDefault(); setDeferred(e as BIPEvent); setMode("android"); };
    window.addEventListener("beforeinstallprompt", onBIP);

    let t: number | undefined;
    if (isIOS()) t = window.setTimeout(() => setMode((m) => m ?? "ios"), 900); // let the app paint first

    return () => { window.removeEventListener("beforeinstallprompt", onBIP); if (t) clearTimeout(t); };
  }, []);

  const dismiss = () => { localStorage.setItem(DISMISS_KEY, String(Date.now())); setMode(null); };
  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    dismiss();
  };

  if (!mode) return null;

  return (
    <div className="install-pop fixed inset-x-0 bottom-0 z-50 p-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto w-full max-w-md rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <img src="/icons/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold text-stone-800">Install PWD Estimator</p>
            <p className="mt-0.5 text-sm text-stone-500">Add it to your home screen to open it like an app and use it offline.</p>
          </div>
          <button onClick={dismiss} aria-label="Dismiss" className="press -mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-stone-400 hover:bg-stone-100">
            <X size={16} />
          </button>
        </div>

        {mode === "ios" ? (
          <div className="mt-3 rounded-xl bg-stone-50 p-3 text-sm text-stone-600">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-600 text-xs font-bold text-white">1</span>
              <span className="flex items-center gap-1">Tap the <Share size={16} className="inline text-teal-700" /> <b>Share</b> button in Safari</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-600 text-xs font-bold text-white">2</span>
              <span className="flex items-center gap-1">Choose <SquarePlus size={16} className="inline text-teal-700" /> <b>Add to Home Screen</b></span>
            </div>
          </div>
        ) : (
          <button onClick={install} className="press mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
            <Download size={16} /> Install app
          </button>
        )}
      </div>
    </div>
  );
}
