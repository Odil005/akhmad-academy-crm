import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { InstallAppPrompt } from "@/components/InstallAppPrompt";
import { clearAuthenticatedRouteCache } from "@/lib/authenticated-route-cache";
import { Toaster } from "@/components/ui/sonner";
import { getSiteTenant } from "@/lib/tenant.functions";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error }: ErrorComponentProps) {
  console.error(error);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              const url = new URL(window.location.href);
              url.searchParams.set("refresh", Date.now().toString());
              window.location.replace(url.toString());
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#FFFFFF" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Akhmad Academy" },
      { title: "Akhmad Academy — Bilimingizni rivojlantiring" },
      {
        name: "description",
        content:
          "Akhmad Academy — zamonaviy o'quv markazi. Ingliz tili, matematika, mental arifmetika va boshqa yo'nalishlar bo'yicha malakali o'qituvchilar bilan sifatli ta'lim.",
      },
      { name: "author", content: "Akhmad Academy" },
      { property: "og:title", content: "Akhmad Academy — Bilimingizni rivojlantiring" },
      {
        property: "og:description",
        content:
          "Akhmad Academy — zamonaviy o'quv markazi. Ingliz tili, matematika, mental arifmetika va boshqa yo'nalishlar bo'yicha malakali o'qituvchilar bilan sifatli ta'lim.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Akhmad Academy — Bilimingizni rivojlantiring" },
      {
        name: "twitter:description",
        content:
          "Akhmad Academy — zamonaviy o'quv markazi. Ingliz tili, matematika, mental arifmetika va boshqa yo'nalishlar bo'yicha malakali o'qituvchilar bilan sifatli ta'lim.",
      },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/png", href: "/favicon.png?v=akhmad-20261019" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=akhmad-20261019" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png?v=akhmad-20261019" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/icon-512.png?v=akhmad-20261019" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener("vite:preloadError", function (event) {
                event.preventDefault();
                var key = "aa-stale-assets-reload";
                var previous = Number(sessionStorage.getItem(key) || 0);
                var now = Date.now();
                if (now - previous < 10000) return;
                sessionStorage.setItem(key, String(now));
                var url = new URL(window.location.href);
                url.searchParams.set("refresh", String(now));
                window.location.replace(url.toString());
              });
            `,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;
    (async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data: sub } = supabase.auth.onAuthStateChange((event) => {
        if (!mounted) return;
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        clearAuthenticatedRouteCache();
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      });
      unsubscribe = () => sub.subscription.unsubscribe();
      if (!mounted) unsubscribe();
    })();
    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [router, queryClient]);

  useEffect(() => {
    const host = window.location.hostname.replace(/^www\./, "");
    if (!host.includes(".") || host.endsWith("akhmadacademy.life") || host.endsWith("lovable.app") || host === "localhost") return;
    let cancelled = false;
    getSiteTenant().then((t) => {
      if (cancelled || !t) return;
      document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach((el) => {
        if ((el as HTMLLinkElement).href.includes("akhmad-")) el.remove();
      });
      if (t.logo_url) {
        for (const rel of ["icon", "apple-touch-icon"]) {
          const l = document.createElement("link");
          l.rel = rel; l.href = t.logo_url;
          document.head.appendChild(l);
        }
      }
      document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", t.name);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster />
      <InstallAppPrompt />
    </QueryClientProvider>
  );
}
