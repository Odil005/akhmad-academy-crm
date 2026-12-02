import { useEffect, useState } from "react";
import { Download, X, Share, Plus } from "lucide-react";
import { getSiteTenant } from "@/lib/tenant.functions";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "aa-install-dismissed";

export function InstallAppPrompt() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosHint, setIosHint] = useState(false);
  const [brand, setBrand] = useState<{ name: string; logo: string } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;
    // Hamkor markaz domenida faqat o'sha markaz nomi va logosi ko'rinadi.
    const host = window.location.hostname.toLowerCase();
    const isFlagshipHost = host.endsWith("akhmadacademy.life") || host.endsWith(".lovable.app") || host === "localhost";
    if (!isFlagshipHost) {
      getSiteTenant()
        .then((t) => setBrand(t ? { name: t.name, logo: t.logo_url ?? "" } : { name: "Akhmad Academy", logo: "/logo-256.webp" }))
        .catch(() => setBrand({ name: "Akhmad Academy", logo: "/logo-256.webp" }));
    } else {
      setBrand({ name: "Akhmad Academy", logo: "/logo-256.webp" });
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|Android/.test(ua);
    if (isIos && isSafari) {
      setIosHint(true);
      setVisible(true);
    }

    const onInstalled = () => setVisible(false);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible || !brand) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-md rounded-2xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-xl md:left-auto md:right-4 md:mx-0">
      <button
        onClick={dismiss}
        aria-label="Yopish"
        className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground hover:bg-muted"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3">
        {brand.logo ? <img src={brand.logo} alt={`${brand.name} ilovasi`} className="h-11 w-11 rounded-xl bg-card object-contain" width={44} height={44} loading="lazy" decoding="async" /> : null}
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">{brand.name} ilovasi</p>
          {iosHint && !deferred ? (
            <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
              Safari’da <Share className="inline h-3.5 w-3.5" /> «Ulashish» →
              <Plus className="inline h-3.5 w-3.5" /> «Bosh ekranga qo‘shish» ni bosing.
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              Telefon yoki Windows’ga ilova sifatida o‘rnating — tezroq va qulayroq.
            </p>
          )}
          {deferred && (
            <button
              onClick={install}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
            >
              <Download className="h-4 w-4" />
              Ilovani o‘rnatish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
