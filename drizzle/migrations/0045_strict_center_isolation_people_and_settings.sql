CREATE OR REPLACE FUNCTION private.same_center_user(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _uid IS NULL
    OR _uid = auth.uid()
    OR private.is_platform_owner()
    OR private.current_center(_uid) = private.current_center();
$$;

CREATE OR REPLACE FUNCTION private.student_in_my_center(_sid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _sid IS NULL
    OR private.is_platform_owner()
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = _sid
               AND (s.center_id IS NULL OR s.center_id = private.current_center()));
$$;

CREATE OR REPLACE FUNCTION private.payment_in_my_center(_pid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _pid IS NULL
    OR private.is_platform_owner()
    OR EXISTS (SELECT 1 FROM public.payments p WHERE p.id = _pid
               AND (p.center_id IS NULL OR p.center_id = private.current_center()));
$$;

CREATE OR REPLACE FUNCTION private.in_flagship_center()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT private.is_platform_owner()
    OR EXISTS (SELECT 1 FROM public.centers c WHERE c.id = private.current_center() AND c.is_flagship);
$$;

REVOKE ALL ON FUNCTION private.same_center_user(uuid) FROM anon;
REVOKE ALL ON FUNCTION private.student_in_my_center(uuid) FROM anon;
REVOKE ALL ON FUNCTION private.payment_in_my_center(uuid) FROM anon;
REVOKE ALL ON FUNCTION private.in_flagship_center() FROM anon;
GRANT EXECUTE ON FUNCTION private.same_center_user(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.student_in_my_center(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.payment_in_my_center(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.in_flagship_center() TO authenticated;

DO $$
DECLARE
  r record;
BEGIN
  -- people keyed by auth user id
  FOR r IN SELECT * FROM (VALUES
    ('profiles','id'),
    ('user_roles','user_id'),
    ('staff_telegram_links','user_id'),
    ('teacher_credentials','teacher_user_id'),
    ('admin_credentials','admin_user_id'),
    ('director_credentials','director_user_id'),
    ('sip_extensions','user_id'),
    ('teacher_face_enrollments','user_id')
  ) AS v(t, c) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.t || '_center_isolation', r.t);
    EXECUTE format('CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (private.same_center_user(%I)) WITH CHECK (private.same_center_user(%I))',
      r.t || '_center_isolation', r.t, r.c, r.c);
  END LOOP;

  -- rows keyed by student
  FOR r IN SELECT * FROM (VALUES
    ('student_credentials'),('student_face_enrollments'),('student_status_history'),
    ('parent_notifications'),('parent_teacher_messages'),('payment_notifications'),('quiz_attempts')
  ) AS v(t) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.t || '_center_isolation', r.t);
    EXECUTE format('CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (private.student_in_my_center(student_id)) WITH CHECK (private.student_in_my_center(student_id))',
      r.t || '_center_isolation', r.t);
  END LOOP;

  -- rows keyed by payment
  FOR r IN SELECT * FROM (VALUES ('fiscal_receipts'),('notification_queue'),('payment_audit_log')) AS v(t) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.t || '_center_isolation', r.t);
    EXECUTE format('CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (private.payment_in_my_center(payment_id)) WITH CHECK (private.payment_in_my_center(payment_id))',
      r.t || '_center_isolation', r.t);
  END LOOP;

  -- flagship-only global tables (no center column; all rows belong to the flagship)
  FOR r IN SELECT * FROM (VALUES
    ('settings'),('director_daily_reports'),('calls'),('cash_register_settings'),('sip_config'),
    ('telegram_audit_log'),('jarvis_github_requests'),('teacher_ui_settings')
  ) AS v(t) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.t || '_center_isolation', r.t);
    EXECUTE format('CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING ((SELECT private.in_flagship_center())) WITH CHECK ((SELECT private.in_flagship_center()))',
      r.t || '_center_isolation', r.t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS telegram_link_tokens_center_isolation ON public.telegram_link_tokens;
CREATE POLICY telegram_link_tokens_center_isolation ON public.telegram_link_tokens AS RESTRICTIVE FOR ALL TO authenticated
  USING (private.student_in_my_center(student_id) AND private.same_center_user(user_id))
  WITH CHECK (private.student_in_my_center(student_id) AND private.same_center_user(user_id));

DROP POLICY IF EXISTS payment_plan_installments_center_isolation ON public.payment_plan_installments;
CREATE POLICY payment_plan_installments_center_isolation ON public.payment_plan_installments AS RESTRICTIVE FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.payment_plans pp WHERE pp.id = plan_id))
  WITH CHECK (EXISTS (SELECT 1 FROM public.payment_plans pp WHERE pp.id = plan_id));