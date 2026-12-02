import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canManageAccount, isDirector, isStaff, type AppRole } from "@/lib/authz";
import { emailToUsername, usernameToEmail } from "@/lib/credentials";
import { managedLoginError } from "@/lib/managed-login-errors";
import { z } from "zod";
import { assertSameCenterUser, assertVisibleToCaller, linkUserToCallerCenter } from "@/lib/center-scope.server";

const CreateUserSchema = z.object({
  username: z.string().min(3).max(64),
  access_code: z.string().min(4).max(64),
  full_name: z.string().min(1),
  phone: z.string().optional().nullable(),
  role: z.enum(["student", "teacher", "admin", "director"]),
  avatar_url: z.string().max(3_000_000).optional().nullable(),
  // student-only linkage
  student_id: z.string().uuid().optional().nullable(),
  group_id: z.string().uuid().optional().nullable(),
  status_enum: z.enum(["trial", "active", "frozen", "archived", "left"]).optional().nullable(),
  parent_full_name: z.string().optional().nullable(),
  parent_phone: z.string().optional().nullable(),
  parent_telegram_chat_id: z.string().optional().nullable(),
});

/** Serverda SUPABASE_* kalitlari yo'q bo'lsa ko'rsatiladigan tushunarli xabar. */
const SERVER_CONFIG_ERROR =
  "Server sozlamasi to'liq emas: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY va SUPABASE_SERVICE_ROLE_KEY qo'shilishi kerak. /api/public/health/config sahifasi qaysi kalit yo'qligini ko'rsatadi.";

async function rolesOf(supabase: any, userId: string): Promise<AppRole[]> {

  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return ((data ?? []) as Array<{ role: string }>)
    .map((row) => row.role)
    .filter((role): role is AppRole => ["student", "teacher", "admin", "director"].includes(role));
}

async function targetRolesOf(supabaseAdmin: any, userId: string): Promise<AppRole[]> {
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  const roles = ((data ?? []) as Array<{ role: string }>)
    .map((row) => row.role)
    .filter((role): role is AppRole => ["student", "teacher", "admin", "director"].includes(role));
  if (!roles.length) throw new Error("Foydalanuvchi roli topilmadi.");
  return roles;
}

/**
 * Director/Admin only. Creates an auth user with email = usernameToEmail(username),
 * password = access_code, assigns role, writes profile + credentials row.
 * Admin may create only student/teacher accounts; director manages privileged roles.
 */
export const createManagedUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => CreateUserSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const username = data.username.trim().toLowerCase();
    const duplicateMessage = `"${username}" foydalanuvchi nomi allaqachon band. Boshqa nom tanlang.`;

    // Role check via has_role
    const callerRoles = await rolesOf(supabase, userId);
    if (!isStaff(callerRoles)) {
      return { ok: false, error: "Bu amal uchun ruxsat yo'q." };
    }
    if (!canManageAccount(callerRoles, data.role)) {
      return { ok: false, error: "Admin faqat o'quvchi va o'qituvchi loginlarini yarata oladi." };
    }

    let supabaseAdmin: Awaited<
      typeof import("@/integrations/supabase/client.server")
    >["supabaseAdmin"];
    try {
      ({ supabaseAdmin } = await import("@/integrations/supabase/client.server"));
      // Kalitlar yo'q bo'lsa mijoz yaratilganda xato beradi.
      void supabaseAdmin.auth;
    } catch {
      return { ok: false, error: SERVER_CONFIG_ERROR };
    }


    const email = usernameToEmail(username);

    const [studentCredential, teacherCredential, adminCredential, directorCredential] =
      await Promise.all([
        supabaseAdmin
          .from("student_credentials")
          .select("id")
          .eq("username", username)
          .maybeSingle(),
        supabaseAdmin
          .from("teacher_credentials")
          .select("id")
          .eq("username", username)
          .maybeSingle(),
        supabaseAdmin.from("admin_credentials").select("id").eq("username", username).maybeSingle(),
        supabaseAdmin
          .from("director_credentials")
          .select("id")
          .eq("email", usernameToEmail(username))
          .maybeSingle(),
      ]);

    if (
      studentCredential.data ||
      teacherCredential.data ||
      adminCredential.data ||
      directorCredential.data
    ) {
      return { ok: false, error: duplicateMessage };
    }

    // 1. Create auth user
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: data.access_code,
      email_confirm: true,
      user_metadata: { full_name: data.full_name, phone: data.phone ?? "" },
    });
    if (createErr || !created?.user) {
      const msg = createErr?.message ?? "Auth user creation failed";
      if (/already been registered|already exists|duplicate/i.test(msg)) {
        return { ok: false, error: duplicateMessage };
      }
      return { ok: false, error: managedLoginError(createErr) };
    }

    if (data.group_id) await assertVisibleToCaller(supabase, "groups", data.group_id, "Guruh topilmadi");
    const newUserId = created.user.id;
    // The account must belong to the creator's center, never fall back to another one.
    const centerId = await linkUserToCallerCenter(supabaseAdmin, userId, newUserId);

    // 2. Profile (upsert – handle_new_user trigger may or may not have run)
    await supabaseAdmin.from("profiles").upsert({
      id: newUserId,
      full_name: data.full_name,
      phone: data.phone ?? null,
      avatar_url: data.avatar_url || null,
    });

    // 3. Roles: replace default 'student' assignment if needed
    await supabaseAdmin.from("user_roles").delete().eq("user_id", newUserId);
    await supabaseAdmin.from("user_roles").insert({ user_id: newUserId, role: data.role });

    // 4. Credentials row
    if (data.role === "student") {
      let studentId = data.student_id;
      if (!studentId) {
        const { data: st, error: stErr } = await supabaseAdmin
          .from("students")
          .insert({
            profile_id: newUserId,
            center_id: centerId,
            group_id: data.group_id ?? null,
            first_name: data.full_name.split(" ")[0] ?? data.full_name,
            last_name: data.full_name.split(" ").slice(1).join(" ") || null,
            status_enum: data.status_enum ?? "trial",
            parent_full_name: data.parent_full_name || null,
            parent_phone: data.parent_phone || null,
            parent_telegram_chat_id: data.parent_telegram_chat_id || null,
          })
          .select("id")
          .single();
        if (stErr) return { ok: false, error: stErr.message };
        studentId = st.id;
      } else {
        await assertVisibleToCaller(supabase, "students", studentId, "O'quvchi topilmadi");
        const { error: updateStudentErr } = await supabaseAdmin
          .from("students")
          .update({ profile_id: newUserId })
          .eq("id", studentId);
        if (updateStudentErr) return { ok: false, error: updateStudentErr.message };
      }
      const { error: credentialErr } = await supabaseAdmin.from("student_credentials").insert({
        student_id: studentId,
        username,
        access_code: "***",
        auth_user_id: newUserId,
        created_by: userId,
      });
      if (credentialErr) return { ok: false, error: credentialErr.message };
    } else if (data.role === "teacher") {
      const { error: credentialErr } = await supabaseAdmin.from("teacher_credentials").insert({
        teacher_user_id: newUserId,
        username,
        access_code: "***",
        created_by: userId,
      });
      if (credentialErr) return { ok: false, error: credentialErr.message };
    } else if (data.role === "admin") {
      const { error: credentialErr } = await supabaseAdmin.from("admin_credentials").insert({
        admin_user_id: newUserId,
        username,
        access_code: "***",
        created_by: userId,
      });
      if (credentialErr) return { ok: false, error: credentialErr.message };
    } else if (data.role === "director") {
      const { error: credentialErr } = await supabaseAdmin.from("director_credentials").insert({
        director_user_id: newUserId,
        email,
        access_code: "***",
      });
      if (credentialErr) return { ok: false, error: credentialErr.message };
    }

    // Return access_code ONCE for the caller to display; it is not persisted in plaintext.
    return { ok: true, user_id: newUserId, username, access_code: data.access_code };
  });

// Reset access code (director/admin)
export const resetAccessCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        user_id: z.string().uuid(),
        new_code: z.string().min(4).max(64),
        role: z.enum(["student", "teacher", "admin", "director"]),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const callerRoles = await rolesOf(supabase, userId);
    if (!isStaff(callerRoles)) throw new Error("Forbidden");
    await assertSameCenterUser(supabase, data.user_id);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Never trust role sent by the browser: resolve the target's real role first.
    const targetRoles = await targetRolesOf(supabaseAdmin, data.user_id);
    if (targetRoles.some((role) => !canManageAccount(callerRoles, role))) {
      throw new Error("Siz administrator yoki direktor loginini yangilay olmaysiz.");
    }
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.user_id, {
      password: data.new_code,
    });
    if (error) throw new Error(error.message);

    const updated_at = new Date().toISOString();
    if (targetRoles.includes("student")) {
      await supabaseAdmin
        .from("student_credentials")
        .update({ access_code: "***", updated_at })
        .eq("auth_user_id", data.user_id);
    }
    if (targetRoles.includes("teacher")) {
      await supabaseAdmin
        .from("teacher_credentials")
        .update({ access_code: "***", updated_at })
        .eq("teacher_user_id", data.user_id);
    }
    if (targetRoles.includes("director")) {
      await supabaseAdmin
        .from("director_credentials")
        .update({ access_code: "***", updated_at })
        .eq("director_user_id", data.user_id);
    }
    if (targetRoles.includes("admin")) {
      await supabaseAdmin
        .from("admin_credentials")
        .update({ access_code: "***", updated_at })
        .eq("admin_user_id", data.user_id);
    }

    // Return new code ONCE; not persisted in plaintext.
    return { ok: true, access_code: data.new_code };
  });

// Delete a managed user. Director/admin (o'z ruxsat doirasida) o'chira oladi.
export const deleteManagedUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        user_id: z.string().uuid(),
        role: z.enum(["student", "teacher", "admin", "director"]),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.user_id === userId) {
      return { ok: false, error: "O'zingizni o'chira olmaysiz." };
    }
    const callerRoles = await rolesOf(supabase, userId);
    if (!isStaff(callerRoles)) {
      return { ok: false, error: "Bu amal uchun ruxsat yo'q." };
    }
    try {
      await assertSameCenterUser(supabase, data.user_id);
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "Ruxsat yo'q." };
    }

    let supabaseAdmin: Awaited<
      typeof import("@/integrations/supabase/client.server")
    >["supabaseAdmin"];
    try {
      ({ supabaseAdmin } = await import("@/integrations/supabase/client.server"));
      void supabaseAdmin.auth;
    } catch {
      return { ok: false, error: SERVER_CONFIG_ERROR };
    }

    let targetRoles: AppRole[];
    try {
      targetRoles = await targetRolesOf(supabaseAdmin, data.user_id);
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "Rol topilmadi." };
    }
    // Prevent deleting another director; it protects the highest role from accidents.
    if (targetRoles.includes("director")) {
      return { ok: false, error: "Direktorni o'chirib bo'lmaydi." };
    }
    if (targetRoles.some((role) => !canManageAccount(callerRoles, role))) {
      return { ok: false, error: "Admin faqat o'quvchi va o'qituvchi loginlarini o'chira oladi." };
    }

    // Delete every credential record that matches the target's actual roles.
    if (targetRoles.includes("student")) {
      await supabaseAdmin.from("student_credentials").delete().eq("auth_user_id", data.user_id);
      await supabaseAdmin.from("students").delete().eq("profile_id", data.user_id);
    }
    if (targetRoles.includes("teacher")) {
      await supabaseAdmin.from("teacher_credentials").delete().eq("teacher_user_id", data.user_id);
      // Guruh/dars/ro'yxatlar tarixi saqlanadi, faqat bog'lanish bo'shatiladi.
      await supabaseAdmin
        .from("groups")
        .update({ teacher_id: null })
        .eq("teacher_id", data.user_id);
      await supabaseAdmin
        .from("lessons")
        .update({ teacher_user_id: null })
        .eq("teacher_user_id", data.user_id);
      await supabaseAdmin
        .from("student_enrollments")
        .update({ teacher_user_id: null })
        .eq("teacher_user_id", data.user_id);
    }
    if (targetRoles.includes("admin")) {
      await supabaseAdmin.from("admin_credentials").delete().eq("admin_user_id", data.user_id);
    }

    // "created_by / updated_by" bog'lanishlari NO ACTION — ular bo'shatilmasa
    // auth foydalanuvchisini o'chirish FK xatosi bilan to'xtaydi.
    const authorLinks: Array<[string, string]> = [
      ["teacher_credentials", "created_by"],
      ["student_credentials", "created_by"],
      ["admin_credentials", "created_by"],
      ["teacher_salary_payments", "created_by"],
      ["news", "created_by"],
      ["calls", "created_by"],
      ["settings", "updated_by"],
    ];
    for (const [table, column] of authorLinks) {
      await supabaseAdmin
        .from(table as never)
        .update({ [column]: null } as never)
        .eq(column, data.user_id);
    }

    const { error: rolesError } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", data.user_id);
    if (rolesError) return { ok: false, error: `Rollarni o'chirib bo'lmadi: ${rolesError.message}` };

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .delete()
      .eq("id", data.user_id);
    if (profileError) {
      return { ok: false, error: `Profilni o'chirib bo'lmadi: ${profileError.message}` };
    }

    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.user_id);
    if (error) {
      return {
        ok: false,
        error: `Loginni o'chirib bo'lmadi: ${error.message}. Bu foydalanuvchi boshqa yozuvlarga bog'langan bo'lishi mumkin.`,
      };
    }

    return { ok: true };
  });


/**
 * Director loginlari ro'yxati. `director_credentials` faqat egasi uchun o'qiladigan
 * jadval, shuning uchun ro'yxat server tomonda (direktor/admin tekshirgandan keyin) olinadi.
 */
export const listDirectorLogins = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const callerRoles = await rolesOf(supabase, userId);
    if (!isDirector(callerRoles)) {
      throw new Error("Forbidden");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("director_credentials")
      .select("id, email, director_user_id")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const allIds = (data ?? []).map((r) => r.director_user_id).filter(Boolean);
    // Only directors of the caller's own center (RLS on user_roles is center-scoped).
    const { data: visible } = allIds.length
      ? await supabase.from("user_roles").select("user_id").in("user_id", allIds)
      : { data: [] as Array<{ user_id: string }> };
    const visibleIds = new Set((visible ?? []).map((r: { user_id: string }) => r.user_id));
    const ids = allIds.filter((id) => visibleIds.has(id));
    const { data: profs } = ids.length
      ? await supabaseAdmin.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] as Array<{ id: string; full_name: string | null }> };
    const nameMap = new Map((profs ?? []).map((p) => [p.id, p.full_name]));

    return (data ?? []).filter((r) => visibleIds.has(r.director_user_id)).map((r) => ({
      id: r.id,
      username: emailToUsername(r.email),
      user_id: r.director_user_id,
      label: nameMap.get(r.director_user_id) ?? "Director",
    }));
  });

/**
 * Change a managed user's login (username -> email) and optionally the password.
 * Director/admin only, with the same role-escalation guard as resetAccessCode.
 */
export const updateManagedLogin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        user_id: z.string().uuid(),
        username: z.string().min(3).max(64).optional(),
        new_code: z.string().min(4).max(64).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const callerRoles = await rolesOf(supabase, userId);
    if (!isStaff(callerRoles)) throw new Error("Forbidden");
    if (!data.username && !data.new_code) throw new Error("O'zgartirish uchun ma'lumot yo'q.");
    await assertSameCenterUser(supabase, data.user_id);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const targetRoles = await targetRolesOf(supabaseAdmin, data.user_id);
    if (targetRoles.some((role) => !canManageAccount(callerRoles, role))) {
      throw new Error("Siz bu foydalanuvchi loginini o'zgartira olmaysiz.");
    }

    const username = data.username?.trim().toLowerCase();
    const email = username ? usernameToEmail(username) : undefined;
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.user_id, {
      ...(email ? { email, email_confirm: true } : {}),
      ...(data.new_code ? { password: data.new_code } : {}),
    });
    if (error) {
      throw new Error(
        /already|exists|registered/i.test(error.message)
          ? `"${username}" foydalanuvchi nomi band. Boshqa nom tanlang.`
          : error.message,
      );
    }

    const updated_at = new Date().toISOString();
    // Each credentials table stores the login differently: director keeps the
    // full email, the others keep the bare username.
    const tables: Array<[string, string, "username" | "email"]> = [
      ["student_credentials", "auth_user_id", "username"],
      ["teacher_credentials", "teacher_user_id", "username"],
      ["admin_credentials", "admin_user_id", "username"],
      ["director_credentials", "director_user_id", "email"],
    ];
    // Dynamic table names lose the generated row types, so go through a narrow shim.
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        update: (values: Record<string, unknown>) => {
          eq: (column: string, value: string) => Promise<unknown>;
        };
      };
    };
    for (const [table, column, loginColumn] of tables) {
      await db
        .from(table)
        .update({
          ...(username ? { [loginColumn]: loginColumn === "email" ? email : username } : {}),
          ...(data.new_code ? { access_code: "***" } : {}),
          updated_at,
        })
        .eq(column, data.user_id);
    }


    return { ok: true, username: username ?? null, access_code: data.new_code ?? null };
  });
