// Server-only helpers that keep partner centers from reading flagship-only data
// through service-role queries (RLS does not apply to the admin client).

type AdminLike = { from: (table: string) => any };
type UserClientLike = { from: (table: string) => any };

/** The caller's center; users with no explicit link belong to the flagship center. */
export async function callerCenterId(admin: AdminLike, userId: string): Promise<string | null> {
  const { data: link } = await admin
    .from("user_centers")
    .select("center_id")
    .eq("user_id", userId)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (link?.center_id) return link.center_id as string;
  const { data: flagship } = await admin.from("centers").select("id").eq("is_flagship", true).limit(1).maybeSingle();
  return (flagship?.id as string | undefined) ?? null;
}

/** True when the center is the flagship (or unknown legacy rows, which all belong to the flagship). */
export async function isFlagshipCenter(admin: AdminLike, centerId: string | null | undefined): Promise<boolean> {
  if (!centerId) return true;
  const { data } = await admin.from("centers").select("is_flagship").eq("id", centerId).maybeSingle();
  return Boolean(data?.is_flagship);
}

/** Cash register settings are the flagship's; partner centers get none instead of the flagship's company details. */
export async function cashRegisterSettingsFor(admin: AdminLike, centerId: string | null | undefined, columns = "*") {
  if (!(await isFlagshipCenter(admin, centerId))) return { data: null as any };
  return admin.from("cash_register_settings").select(columns).order("created_at").limit(1).maybeSingle();
}

/** Throws unless the caller can see the row through their own RLS (i.e. it belongs to their center). */
export async function assertVisibleToCaller(supabase: UserClientLike, table: string, id: string, message: string) {
  const { data } = await supabase.from(table).select("id").eq("id", id).maybeSingle();
  if (!data) throw new Error(message);
}

/** Throws unless the target account belongs to the caller's center (checked through the caller's own RLS). */
export async function assertSameCenterUser(supabase: UserClientLike, targetUserId: string) {
  const { data } = await supabase.from("user_roles").select("user_id").eq("user_id", targetUserId).limit(1);
  if (!data?.length) throw new Error("Bu foydalanuvchi sizning markazingizga tegishli emas.");
}

/** Links a newly created account to the caller's center so it never defaults to another center. */
export async function linkUserToCallerCenter(admin: AdminLike, callerId: string, newUserId: string): Promise<string | null> {
  const centerId = await callerCenterId(admin, callerId);
  if (centerId) {
    await admin
      .from("user_centers")
      .upsert({ user_id: newUserId, center_id: centerId }, { onConflict: "user_id,center_id", ignoreDuplicates: true });
  }
  return centerId;
}
