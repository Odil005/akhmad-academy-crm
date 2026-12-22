import { createFileRoute, Link } from "@tanstack/react-router";
import { useDataEvent } from "@/lib/data-events";
import { supabase } from "@/integrations/supabase/client";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Plus, Undo2, Trash2, Pencil, History, Printer } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { getMyCenterProfile } from "@/lib/tenant.functions";
import { printReceipt58, receiptNextDue } from "@/lib/receipt-58";
import { centerSiteFromLocation, loadReceiptExtras } from "@/lib/receipt-extras";
const PaymentModal = lazy(() => import("@/components/PaymentModal").then(module => ({ default: module.PaymentModal })));
import { refundPayment, voidPayment, getPaymentAuditHistory, getCashierContext } from "@/lib/payments.functions";

type AuditRow = { id: string; action: string; old_data: unknown; new_data: unknown; created_at: string; user_name: string };
const ACTION_LABEL: Record<string, string> = {
  refunded: "Qaytarildi",
  voided: "Bekor qilindi",
  created: "Yaratildi",
  edited: "Tahrirlandi",
};

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({ meta: [
    { title: 'To‘lovlar | Akhmad CRM' },
    { name: "description", content: 'Akhmad CRM — to‘lovlar va o‘quv markazini boshqarish.' },
    { property: "og:title", content: 'To‘lovlar | Akhmad CRM' },
    { property: "og:description", content: 'Akhmad CRM — to‘lovlar va o‘quv markazini boshqarish.' },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PaymentsPage,
});

type Row = {
  id: string;
  amount: number;
  note: string | null;
  subtotal: number | null;
  discount_amount: number | null;
  total_amount: number | null;
  period_month: string;
  status: string;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string;
  cashier_id: string | null;
  course_id: string | null;
  student: { id: string; first_name: string | null; last_name: string | null; profile: { full_name: string | null } | null } | null;
  course: { id: string; name: string } | null;
};

const METHOD_LABEL: Record<string, string> = { cash: "Naqd", card: "Karta", qr: "QR", transfer: "O'tkazma" };
const fmt = (n: number) => Number(n || 0).toLocaleString("uz-UZ");

function PaymentsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [notifs, setNotifs] = useState<Record<string, string>>({});
  const [cashiers, setCashiers] = useState<Record<string, string>>({});
  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isDirector, setIsDirector] = useState(false);
  const [history, setHistory] = useState<{ paymentId: string; rows: AuditRow[] } | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [editAmount, setEditAmount] = useState(0);
  const [editMethod, setEditMethod] = useState("cash");
  const [editNote, setEditNote] = useState("");
  const [canManage, setCanManage] = useState(false);
  const loadVersion = useRef(0);
  const [brand, setBrand] = useState<{ name: string; phone: string | null; site: string | null; logo: string | null } | null>(null);

  const [f, setF] = useState({ from: "", to: "", course: "", method: "", cashier: "" });

  const load = async () => {
    setLoading(true);
    const version = ++loadVersion.current;
    try {
    const [{ data: p, error }, { data: c }, { data: pr }] = await Promise.all([
      supabase.from("payments")
        .select("id, note, amount, subtotal, discount_amount, total_amount, period_month, status, payment_method, paid_at, created_at, cashier_id, course_id, student:students(id, first_name, last_name, profile:profiles(full_name)), course:groups!payments_course_id_fkey(id, name)")
        .order("created_at", { ascending: false }).limit(500),
      supabase.from("groups").select("id, name"),
      supabase.from("profiles").select("id, full_name"),
    ]);
    if (error) throw error;
    if (version !== loadVersion.current) return;
    setRows((p as never) ?? []);
    setNotifs({});
    setCourses((c ?? []) as { id: string; name: string }[]);
    const cm: Record<string, string> = {};
    for (const x of (pr ?? []) as any[]) cm[x.id] = x.full_name ?? "—";
    setCashiers(cm);
    // Notification history must never delay the payment list or read unrelated payments.
    const ids = (p ?? []).map(x => x.id);
    if (ids.length) void supabase.from("notification_queue")
      .select("payment_id, status, created_at").in("payment_id", ids)
      .order("created_at", { ascending: false }).then(({ data: n }) => {
        if (version !== loadVersion.current) return;
        const nm: Record<string, string> = {};
        for (const x of n ?? []) if (x.payment_id && !nm[x.payment_id]) nm[x.payment_id] = x.status;
        setNotifs(nm);
      });
    } catch (e) {
      if (version === loadVersion.current) setToast((e as Error)?.message || "To‘lovlarni yuklab bo‘lmadi");
    } finally {
      if (version === loadVersion.current) setLoading(false);
    }
  };

  useDataEvent("groups", () => {
    void load();
  });

  useEffect(() => {
    load();
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const roles = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
      setCanManage((roles.data ?? []).some(r => r.role === "admin" || r.role === "director"));
    });
    getCashierContext().then((x) => setIsDirector(!!x.isDirector)).catch(() => setIsDirector(false));
    getMyCenterProfile().then((b) => b && setBrand({ name: b.name, phone: b.phone, site: b.custom_domain, logo: b.is_flagship ? null : b.logo_url })).catch(() => undefined);
    return () => { loadVersion.current++; };
  }, []);

  const filtered = useMemo(() => rows.filter((r) => {
    const d = (r.paid_at ?? r.created_at).slice(0, 10);
    if (f.from && d < f.from) return false;
    if (f.to && d > f.to) return false;
    if (f.course && r.course_id !== f.course) return false;
    if (f.method && r.payment_method !== f.method) return false;
    if (f.cashier && r.cashier_id !== f.cashier) return false;
    return true;
  }), [rows, f]);

  const total = filtered.filter((r) => r.status === "paid").reduce((s, r) => s + Number(r.total_amount || r.amount), 0);

  const act = async (id: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(id); setToast(null);
    try { await fn(); setToast(ok); await load(); }
    catch (e) { setToast((e as Error)?.message || "Amal bajarilmadi"); }
    finally { setBusy(null); }
  };

  return (
    <div className="space-y-6">
      <Dialog open={!!editing} onOpenChange={(open) => { if (!open && !busy) setEditing(null); }}>
        <DialogContent><DialogTitle>To'lovni tahrirlash</DialogTitle>
          <label>Summa (so'm)<input className="w-full rounded-lg border bg-background p-2" type="number" min={1} disabled={editing?.status !== "pending"} value={editAmount} onChange={e => setEditAmount(Number(e.target.value))} /></label>
          <p className="text-xs text-muted-foreground">To‘langan yoki qisman yopilgan hisob summasi o‘zgartirilmaydi. Fiskal chek mavjud bo‘lsa avval qaytarish kerak.</p>
          <FSelect label="To'lov turi" value={editMethod} onChange={setEditMethod} options={Object.entries(METHOD_LABEL).map(([v,l]) => ({v,l}))} />
          <label>Izoh<textarea className="w-full rounded-lg border bg-background p-2" maxLength={1000} value={editNote} onChange={e => setEditNote(e.target.value)} /></label>
          <button className="rounded-lg bg-primary p-2 text-primary-foreground" disabled={!!busy || editAmount <= 0} onClick={() => { if (editing) void act(editing.id, async () => {
            const { error } = await supabase.rpc("edit_payment_details", { p_id: editing.id, p_amount: editAmount, p_method: editMethod, p_note: editNote });
            if (error) throw error;
            setEditing(null);
          }, "To‘lov tahrirlandi"); }}>Saqlash</button>
        </DialogContent>
      </Dialog>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">To'lovlar</h1>
          <p className="text-sm text-muted-foreground">Kassa va ota-onaga xabarlar</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            disabled={busy === "invoices"}
            onClick={() => act("invoices", async () => {
              const { data, error } = await supabase.rpc("generate_monthly_invoices", {});
              if (error) throw error;
              const r = (data as { created_count: number; total_amount: number }[] | null)?.[0];
              setTimeout(() => setToast(`${r?.created_count ?? 0} ta hisob yozildi · ${fmt(Number(r?.total_amount ?? 0))} so'm`), 0);
            }, "Oylik hisoblar yozildi")}
            className="inline-flex items-center gap-2 rounded-lg border border-primary/50 px-4 py-2.5 text-sm font-semibold text-primary disabled:opacity-60"
          >
            Shu oy hisoblarini yozish
          </button>
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
            <Plus className="h-4 w-4" /> To'lov qabul qilish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Stat label="Jami tushum" value={`${fmt(total)} so'm`} />
        <Stat label="To'lovlar soni" value={`${filtered.length}`} />
      </div>

      {/* filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <FInput label="Sanadan" type="date" value={f.from} onChange={(v) => setF({ ...f, from: v })} />
        <FInput label="Sanagacha" type="date" value={f.to} onChange={(v) => setF({ ...f, to: v })} />
        <FSelect label="Kurs" value={f.course} onChange={(v) => setF({ ...f, course: v })} options={courses.map((c) => ({ v: c.id, l: c.name }))} />
        <FSelect label="To'lov turi" value={f.method} onChange={(v) => setF({ ...f, method: v })} options={Object.entries(METHOD_LABEL).map(([v, l]) => ({ v, l }))} />
        <FSelect label="Kassir" value={f.cashier} onChange={(v) => setF({ ...f, cashier: v })} options={Object.entries(cashiers).map(([v, l]) => ({ v, l }))} />
      </div>

      {toast && <p className="rounded-lg border border-border bg-secondary/40 p-3 text-xs">{toast}</p>}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-border bg-secondary/30 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">O'quvchi</th>
                <th className="px-4 py-3">Kurs</th>
                <th className="px-4 py-3">Davr</th>
                <th className="px-4 py-3">Summa</th>
                <th className="px-4 py-3">Turi</th>
                <th className="px-4 py-3">Telegram</th>
                <th className="px-4 py-3">Kassir</th>
                <th className="px-4 py-3">Sana</th>
                <th className="px-4 py-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading && <tr><td colSpan={9} className="px-4 py-6 text-center text-muted-foreground">Yuklanmoqda...</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-6 text-center text-muted-foreground">Yozuv yo'q</td></tr>}
              {filtered.map((r) => {
                const name = r.student?.profile?.full_name || [r.student?.last_name, r.student?.first_name].filter(Boolean).join(" ") || "—";
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium">{r.student?.id ? <Link to="/students/$id" params={{ id: r.student.id }} className="hover:text-primary hover:underline">{name}</Link> : name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.course?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(r.period_month).toLocaleDateString("uz-UZ", { year: "numeric", month: "short" })}</td>
                    <td className="px-4 py-3 font-semibold">{fmt(Number(r.total_amount || r.amount))}</td>
                    <td className="px-4 py-3 text-muted-foreground">{METHOD_LABEL[r.payment_method ?? ""] ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge tone={notifs[r.id] === "sent" ? "ok" : notifs[r.id] ? "warn" : "muted"}>
                        {notifs[r.id] === "sent" ? "Yuborildi" : notifs[r.id] === "pending" ? "Navbatda" : notifs[r.id] ?? "—"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.cashier_id ? cashiers[r.cashier_id] ?? "—" : "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(r.paid_at ?? r.created_at).toLocaleDateString("uz-UZ")}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {r.status !== "voided" && r.status !== "pending" && (
                          <IconBtn title="Chekni chop etish" disabled={false}
                            onClick={async () => {
                              const extras = r.student?.id ? await loadReceiptExtras(r.student.id, r.course_id).catch(() => null) : null;
                              await printReceipt58({
                              centerName: brand?.name || "Akhmad Academy",
                              centerPhone: brand?.phone,
                              centerSite: centerSiteFromLocation(brand?.site),
                              logoUrl: brand?.logo ?? `${window.location.origin}/receipt-logo.png`,
                              parentPhone: extras?.parentPhone ?? null,
                              teacherName: extras?.teacherName ?? null,
                              debtLeft: extras?.debtLeft ?? null,
                              nextDue: receiptNextDue(r.period_month),
                              receiptNo: r.id.slice(0, 8).toUpperCase(),
                              date: new Date(r.paid_at ?? r.created_at),
                              studentName: name,
                              courseName: r.course?.name ?? null,
                              periodMonth: r.period_month,
                              subtotal: Number(r.subtotal || r.total_amount || r.amount),
                              discount: Number(r.discount_amount || 0),
                              method: r.payment_method,
                              cashierName: r.cashier_id ? cashiers[r.cashier_id] ?? null : null,
                              });
                            }}>
                            <Printer className="h-3.5 w-3.5" />
                          </IconBtn>
                        )}
                        {isDirector && r.status !== "refunded" && r.status !== "voided" && (
                          <IconBtn title="Qaytarish (director)" disabled={busy === r.id}
                            onClick={() => {
                              const reason = window.prompt("Qaytarish sababi:");
                              if (reason && reason.length >= 3) act(r.id, () => refundPayment({ data: { payment_id: r.id, reason } }), "Qaytarildi");
                            }}>
                            <Undo2 className="h-3.5 w-3.5" />
                          </IconBtn>
                        )}
                        {canManage && (r.status === "paid" || r.status === "pending") && <IconBtn title="Tahrirlash" disabled={busy === r.id} onClick={() => { setEditing(r); setEditAmount(Number(r.total_amount ?? r.amount)); setEditMethod(r.payment_method ?? "cash"); setEditNote(r.note ?? ""); }}><Pencil className="h-3.5 w-3.5" /></IconBtn>}
                        {canManage && (r.status === "paid" || r.status === "pending") && (
                          <IconBtn title="O‘chirish" disabled={busy === r.id}
                            onClick={() => {
                              const reason = window.prompt("To‘lov bekor qilinadi, tarix saqlanadi. O‘chirish sababi:");
                              if (reason && reason.length >= 3) act(r.id, () => voidPayment({ data: { payment_id: r.id, reason } }), "Bekor qilindi");
                            }}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </IconBtn>
                        )}
                        {canManage && (
                          <IconBtn title="Amallar tarixi" disabled={busy === r.id}
                            onClick={async () => {
                              setBusy(r.id);
                              try {
                                const rows = await getPaymentAuditHistory({ data: { payment_id: r.id } });
                                setHistory({ paymentId: r.id, rows: rows as AuditRow[] });
                              } catch { setToast("Tarixni yuklab bo'lmadi"); }
                              finally { setBusy(null); }
                            }}>
                            <History className="h-3.5 w-3.5" />
                          </IconBtn>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {open && <Suspense fallback={<p className="text-sm text-muted-foreground">Yuklanmoqda…</p>}><PaymentModal onClose={() => setOpen(false)} onDone={load} /></Suspense>}

      {history && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setHistory(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">To'lov tarixi</h2>
              <button onClick={() => setHistory(null)} className="rounded-lg border border-border px-3 py-1 text-sm">Yopish</button>
            </div>
            {history.rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">Bu to'lov bo'yicha amallar hali yozilmagan.</p>
            ) : (
              <ul className="max-h-80 space-y-2 overflow-y-auto">
                {history.rows.map((a) => (
                  <li key={a.id} className="rounded-lg border border-border bg-secondary/30 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{ACTION_LABEL[a.action] ?? a.action}</span>
                      <span className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString("uz-UZ")}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {a.user_name}
                      {(a.new_data as { reason?: string } | null)?.reason ? ` · Sabab: ${(a.new_data as { reason?: string }).reason}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-2 text-xl font-extrabold">{value}</div>
    </div>
  );
}

function Badge({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: React.ReactNode }) {
  const cls = tone === "ok" ? "bg-emerald-500/15 text-emerald-700"
    : tone === "warn" ? "bg-amber-500/15 text-amber-700"
    : tone === "bad" ? "bg-destructive/15 text-destructive"
    : "bg-secondary text-muted-foreground";
  return <span className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${cls}`}>{children}</span>;
}

function IconBtn({ title, children, onClick, href, disabled }: { title: string; children: React.ReactNode; onClick?: () => void; href?: string; disabled?: boolean }) {
  const cls = "inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border hover:bg-secondary disabled:opacity-50";
  if (href) return <a title={title} href={href} target="_blank" rel="noreferrer" className={cls}>{children}</a>;
  return <button title={title} onClick={onClick} disabled={disabled} className={cls}>{children}</button>;
}

function FInput({ label, value, onChange, type }: { label: string; value: string; onChange: (v: string) => void; type: string }) {
  return (
    <label className="block">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
    </label>
  );
}

function FSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { v: string; l: string }[] }) {
  return (
    <label className="block">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
        <option value="">Hammasi</option>
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  );
}
