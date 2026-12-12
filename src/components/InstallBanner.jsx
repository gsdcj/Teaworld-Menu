// InstallBanner.jsx
import { useEffect, useState } from "react";

const AUTO_HIDE_MS = 60000;

// Catch the event even if it fires before the component mounts
let earlyPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  earlyPrompt = e;
});

export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    function handleBeforeInstallPrompt(e) {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    }

    function handleAppInstalled() {
      setDeferredPrompt(null);
      setVisible(false);
    }

    if (earlyPrompt) handleBeforeInstallPrompt(earlyPrompt);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, AUTO_HIDE_MS);

    return () => window.clearTimeout(timer);
  }, [visible]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    earlyPrompt = null;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  if (!visible || !deferredPrompt) return null;

  return (
    <div
      role="region"
      aria-label="Install Tea World app"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#2A1914] border border-[#F59E0B]/50 px-3.5 py-2.5 shadow-2xl flex items-center justify-between gap-3 animate-bounce"
      style={{ animationIterationCount: 1, animationDuration: "0.45s" }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src="/tea-world-logo.png"
          alt="Tea World"
          className="h-9 w-9 shrink-0 rounded-lg bg-[#FAF5F0] p-0.5 object-contain"
        />
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#FAF5F0] truncate">
            Install Tea World App
          </p>
          <p className="text-[11px] text-[#C4A99B] truncate">
            Quick access &amp; faster menu loading
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleInstallClick}
          className="rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] px-3 py-1.5 text-xs font-bold text-[#FAF5F0] border border-[#FBBF24]/40 transition"
        >
          Install
        </button>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Dismiss install banner"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D110D] text-xs text-[#C4A99B] hover:text-[#FAF5F0]"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

