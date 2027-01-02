\set ON_ERROR_STOP on
BEGIN;

-- Reproduce the restrictive Preview state instead of relying on local defaults.
REVOKE ALL ON public.reach_ai_generations FROM service_role;
CREATE TEMP TABLE client_privileges AS
SELECT role_name, privilege,
       has_table_privilege(role_name, 'public.reach_ai_generations', privilege) AS allowed
FROM unnest(ARRAY['anon', 'authenticated']) AS role_name
CROSS JOIN unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE']) AS privilege;

DO $$ BEGIN
  IF has_table_privilege('service_role', 'public.reach_ai_generations', 'SELECT')
     OR has_table_privilege('service_role', 'public.reach_ai_generations', 'INSERT')
     OR has_table_privilege('service_role', 'public.reach_ai_generations', 'UPDATE') THEN
    RAISE EXCEPTION 'Preview permissions were not reproduced';
  END IF;
END $$;

\ir ../supabase/migrations/030_reach_service_role_generations.sql

DO $$ BEGIN
  IF NOT has_table_privilege('service_role', 'public.reach_ai_generations', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.reach_ai_generations', 'INSERT')
     OR NOT has_table_privilege('service_role', 'public.reach_ai_generations', 'UPDATE')
     OR has_table_privilege('service_role', 'public.reach_ai_generations', 'DELETE') THEN
    RAISE EXCEPTION 'Unexpected service_role permissions';
  END IF;
  IF EXISTS (SELECT 1 FROM client_privileges WHERE allowed IS DISTINCT FROM
      has_table_privilege(role_name, 'public.reach_ai_generations', privilege)) THEN
    RAISE EXCEPTION 'Client permissions changed';
  END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.reach_ai_generations'::regclass) THEN
    RAISE EXCEPTION 'RLS is disabled';
  END IF;
END $$;

SAVEPOINT service_write_test;
SET LOCAL ROLE service_role;
INSERT INTO public.reach_ai_generations(id, task_type, status, input_summary)
VALUES ('00000000-0000-0000-0000-000000000030', 'content', 'draft', 'CI permission test');
UPDATE public.reach_ai_generations SET input_summary = 'CI permission test updated'
WHERE id = '00000000-0000-0000-0000-000000000030';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.reach_ai_generations
                 WHERE id = '00000000-0000-0000-0000-000000000030'
                   AND input_summary = 'CI permission test updated') THEN
    RAISE EXCEPTION 'Service role could not read back the draft';
  END IF;
END $$;
RESET ROLE;
ROLLBACK TO SAVEPOINT service_write_test;
COMMIT;
