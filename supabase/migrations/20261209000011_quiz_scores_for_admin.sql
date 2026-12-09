-- Quick-check scores on the admin Students pages.
--
-- The admin pages read learners' progress with the server secret key, after checking that the
-- signed-in user is an admin. Live projects have automatic API grants off, so the secret key
-- (service_role) needs an explicit grant to read quiz attempts. Parents already read their own
-- children's attempts through Row Level Security ("quiz_attempts: read accessible").
grant select on public.quiz_attempts to service_role;
