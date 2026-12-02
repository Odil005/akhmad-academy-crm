import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { normalizeHost } from "@/lib/tenant-host";
import { z } from "zod";

/** Public: a visitor on a partner center's own website leaves an application; saved to that center's leads only. */
export const submitPartnerLead = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        name: z.string().trim().min(2, "Ismingizni kiriting").max(100),
        phone: z.string().trim().regex(/^[+\d\s()-]{9,20}$/, "Telefon raqamini to'g'ri kiriting"),
        course: z.string().trim().max(60).optional(),
        note: z.string().trim().max(500).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const host = normalizeHost(getRequestHeader("x-forwarded-host") ?? getRequestHeader("host"));
    if (!host) throw new Error("Markaz aniqlanmadi");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: center } = await supabaseAdmin
      .from("centers")
      .select("id, is_flagship, status")
      .ilike("custom_domain", host)
      .maybeSingle();
    if (!center || center.is_flagship || center.status !== "active") throw new Error("Ariza qabul qilinmadi");
    const { error } = await supabaseAdmin.from("leads").insert({
      name: data.name,
      phone: data.phone,
      course: data.course || null,
      note: data.note || null,
      source: "website",
      status: "new",
      center_id: center.id,
    });
    if (error) {
      console.error("partner lead insert failed", error.message);
      throw new Error("Arizani saqlab bo'lmadi, qayta urinib ko'ring");
    }
    return { ok: true };
  });
