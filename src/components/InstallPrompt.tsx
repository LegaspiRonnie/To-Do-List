import { useEffect, useState } from "react";
import { Download, X, Share, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "tasker.install.dismissedAt";
const DISMISS_DAYS = 7;

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // @ts-expect-error iOS Safari
    window.navigator.standalone === true
  );
}

function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
}

function recentlyDismissed() {
  const v = localStorage.getItem(DISMISS_KEY);
  if (!v) return false;
  const t = Number(v);
  if (!t) return false;
  return Date.now() - t < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);

  useEffect(() => {
    if (isStandalone()) {
      setInstalled(true);
      return;
    }

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      if (!recentlyDismissed()) setOpen(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      setOpen(false);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onBIP);
    window.addEventListener("appinstalled", onInstalled);

    // iOS: no beforeinstallprompt — show instructions popup once
    if (isIOS() && !recentlyDismissed()) {
      const t = setTimeout(() => setIosOpen(true), 1500);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onBIP);
        window.removeEventListener("appinstalled", onInstalled);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setOpen(false);
    setIosOpen(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") {
      setInstalled(true);
    } else {
      dismiss();
    }
    setDeferred(null);
    setOpen(false);
  };

  const openManually = () => {
    if (deferred) setOpen(true);
    else if (isIOS()) setIosOpen(true);
  };

  // Floating "Install" pill button (only when installable & not installed)
  const showFab = !installed && (deferred || isIOS());

  return (
    <>
      {showFab && (
        <button
          onClick={openManually}
          className="fixed bottom-24 left-4 z-40 flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/30 transition hover:opacity-90"
          aria-label="Install app"
        >
          <Download className="h-4 w-4" />
          Install app
        </button>
      )}

      {/* Android / Chromium install dialog */}
      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : dismiss())}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Install Tasker</DialogTitle>
            <DialogDescription>
              Add Tasker to your home screen for a full-screen, offline experience —
              just like a native app.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Works completely offline</li>
            <li>• Launches from your home screen</li>
            <li>• Sends task reminders</li>
          </ul>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="ghost" onClick={dismiss}>
              <X className="mr-1 h-4 w-4" /> Not now
            </Button>
            <Button onClick={install}>
              <Download className="mr-1 h-4 w-4" /> Install
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* iOS instructions dialog */}
      <Dialog open={iosOpen} onOpenChange={(v) => (v ? setIosOpen(true) : dismiss())}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Install on iPhone</DialogTitle>
            <DialogDescription>
              iOS doesn't show an automatic install button. Add Tasker to your home
              screen in two quick steps:
            </DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
                1
              </span>
              <span className="flex-1">
                Tap the <Share className="mx-1 inline h-4 w-4" /> <b>Share</b> button
                in Safari's toolbar.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
                2
              </span>
              <span className="flex-1">
                Choose <Plus className="mx-1 inline h-4 w-4" />
                <b>Add to Home Screen</b>, then tap <b>Add</b>.
              </span>
            </li>
          </ol>
          <DialogFooter>
            <Button onClick={dismiss}>Got it</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
