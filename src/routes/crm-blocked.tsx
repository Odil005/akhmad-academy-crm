import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CRM_LOCKED, CRM_LOCK_MESSAGE } from "@/lib/crm-lock";

const logoAsset = { url: "/logo-256.webp?v=akhmad-20261019" };

export const Route = createFileRoute("/crm-blocked")({
  head: () => ({
    meta: [
      { title: "CRM vaqtincha bloklangan | Akhmad Academy" },
      {
        name: "description",
        content:
          "Akhmad Academy CRM vaqtincha bloklangan. Tizim administratori ochgach avtomatik ishga tushadi.",
      },
      { property: "og:type", content: "website" },
      {
        property: "og:title",
        content: "CRM vaqtincha bloklangan | Akhmad Academy",
      },
      {
        property: "og:description",
        content:
          "Akhmad Academy CRM vaqtincha bloklangan. Tizim administratori ochgach avtomatik ishga tushadi.",
      },
      { name: "twitter:card", content: "summary" },
    ],
    links: [],
  }),
  beforeLoad: () => {
    if (!CRM_LOCKED) throw redirect({ to: "/dashboard" });
  },
  component: CrmBlocked,
});

function CrmBlocked() {
  async function signOut() {
    await supabase.auth.signOut();
    window.location.assign("/auth");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-primary/25 bg-card/60 p-8 text-center shadow-xl">
        <img
          src={logoAsset.url}
          alt="Akhmad Academy"
          className="mx-auto h-16 w-16 object-contain"
        />
        <div className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
          <Lock className="h-5 w-5 text-primary" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-foreground">
          CRM vaqtincha bloklangan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {CRM_LOCK_MESSAGE}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Bosh sahifa
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Chiqish
          </button>
        </div>
      </div>
    </div>
  );
}
