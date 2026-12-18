-- =============================================================================
-- Bodhiqo — Production PostgreSQL Schema & Strict Row-Level Security (RLS)
-- Compatible with Supabase (PostgreSQL 15+)
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Custom ENUM types (via CHECK constraints for clean portability/migrations)
-- -----------------------------------------------------------------------------

-- -----------------------------------------------------------------------------
-- 2. Tables
-- -----------------------------------------------------------------------------

-- 2.1 profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  course text not null default 'Class 10 CBSE — Science & Maths',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hinglish')),
  daily_study_hours numeric(3, 1) not null default 3.0 check (daily_study_hours >= 0.5 and daily_study_hours <= 16),
  target_exam_date date,
  is_under_18 boolean not null default false,
  guardian_email text,
  guardian_consent_verified boolean not null default false,
  teacher_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint guardian_email_format check (
    guardian_email is null or guardian_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  )
);

-- 2.2 syllabus_chapters
create table if not exists public.syllabus_chapters (
  id text primary key,
  subject text not null,
  chapter_number integer not null check (chapter_number > 0),
  title text not null,
  summary_en text not null,
  summary_hinglish text not null,
  key_formulas jsonb not null default '[]'::jsonb,
  pyq_weightage text not null default 'medium' check (pyq_weightage in ('high', 'medium', 'low')),
  source_reference text not null default '',
  unique (subject, chapter_number)
);

-- 2.3 student_notes (strictly private to student)
create table if not exists public.student_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id text not null references public.syllabus_chapters (id) on delete cascade,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, chapter_id)
);

-- 2.4 quiz_attempts (raw rows private to student; teachers read aggregated stats via RPC only)
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id text not null references public.syllabus_chapters (id) on delete cascade,
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  wrong_question_ids jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now(),
  constraint score_within_total check (score <= total_questions)
);

-- 2.5 mistake_vault (strictly private to student)
create table if not exists public.mistake_vault (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id text not null references public.syllabus_chapters (id) on delete cascade,
  question_text text not null,
  user_answer text not null,
  correct_answer text not null,
  explanation text not null default '',
  review_stage text not null default '3d' check (review_stage in ('3d', '7d', '15d', 'mastered')),
  next_review_at timestamptz not null default (now() + interval '3 days'),
  created_at timestamptz not null default now()
);

-- 2.6 ai_conversations (strictly private to student — NEVER exposed to teachers)
create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id text references public.syllabus_chapters (id) on delete set null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- 2.7 classes
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  class_name text not null,
  invite_code text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2.8 class_members
create table if not exists public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (class_id, student_id)
);

-- 2.9 assignments
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  chapter_id text not null references public.syllabus_chapters (id) on delete restrict,
  due_date date not null,
  created_at timestamptz not null default now()
);

-- 2.10 mistake_reports
create table if not exists public.mistake_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id text not null references public.syllabus_chapters (id) on delete cascade,
  message text not null check (char_length(trim(message)) > 0),
  status text not null default 'open' check (status in ('open', 'reviewed')),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. Helpful Indexes
-- -----------------------------------------------------------------------------

create index if not exists idx_student_notes_user_chapter on public.student_notes (user_id, chapter_id);
create index if not exists idx_quiz_attempts_user_chapter on public.quiz_attempts (user_id, chapter_id);
create index if not exists idx_mistake_vault_user_next_review on public.mistake_vault (user_id, next_review_at);
create index if not exists idx_ai_conversations_user_created on public.ai_conversations (user_id, created_at desc);
create index if not exists idx_classes_teacher_active on public.classes (teacher_id, is_active);
create index if not exists idx_class_members_student on public.class_members (student_id);
create index if not exists idx_class_members_class on public.class_members (class_id);
create index if not exists idx_assignments_class_due on public.assignments (class_id, due_date);
create index if not exists idx_mistake_reports_status on public.mistake_reports (status, created_at desc);

-- -----------------------------------------------------------------------------
-- 4. Security Helper Functions (SECURITY DEFINER, safe search_path)
-- -----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_approved_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'teacher'
      and teacher_approved = true
  );
$$;

create or replace function public.is_class_teacher(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.classes c
    join public.profiles p on p.id = c.teacher_id
    where c.id = p_class_id
      and c.teacher_id = auth.uid()
      and c.is_active = true
      and p.role = 'teacher'
      and p.teacher_approved = true
  );
$$;

create or replace function public.is_enrolled_in_class(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.class_members cm
    join public.classes c on c.id = cm.class_id
    where cm.class_id = p_class_id
      and cm.student_id = auth.uid()
      and c.is_active = true
  );
$$;

-- Trigger: Auto-create profile row with immutable default student role on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, teacher_approved, guardian_consent_verified)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'student',
    false,
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: Prevent self-promotion of role, teacher_approved, or guardian_consent_verified
create or replace function public.prevent_profile_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow server/service_role and existing admins to manage privileged flags
  if auth.role() <> 'service_role' and not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Users cannot modify their own role.';
    end if;
    if new.teacher_approved is distinct from old.teacher_approved then
      raise exception 'Users cannot self-approve teacher status.';
    end if;
    if new.guardian_consent_verified is distinct from old.guardian_consent_verified then
      raise exception 'Guardian consent verification must be completed server-side.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_privilege_escalation on public.profiles;
create trigger trg_prevent_profile_privilege_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();

-- Trigger: Auto-maintain updated_at on student_notes
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_student_notes_updated_at on public.student_notes;
create trigger trg_student_notes_updated_at
  before update on public.student_notes
  for each row execute function public.touch_updated_at();

-- Teacher-facing RPC: returns STRICTLY AGGREGATED quiz metrics per student
-- in the teacher's own active class (NEVER ai_conversations, student_notes,
-- raw wrong_question_ids, or guardian_email).
create or replace function public.get_teacher_class_progress(p_class_id uuid)
returns table (
  student_id uuid,
  student_name text,
  completed_chapters bigint,
  total_attempts bigint,
  avg_accuracy_pct numeric(5, 2),
  last_quiz_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_class_teacher(p_class_id) then
    raise exception 'Unauthorized: caller is not the approved teacher for this active class.';
  end if;

  return query
  select
    cm.student_id,
    p.full_name as student_name,
    count(distinct qa.chapter_id) as completed_chapters,
    count(qa.id) as total_attempts,
    coalesce(
      round(avg((qa.score::numeric / nullif(qa.total_questions, 0)) * 100), 2),
      0
    )::numeric(5, 2) as avg_accuracy_pct,
    max(qa.completed_at) as last_quiz_at
  from public.class_members cm
  join public.profiles p on p.id = cm.student_id
  left join public.quiz_attempts qa on qa.user_id = cm.student_id
  where cm.class_id = p_class_id
  group by cm.student_id, p.full_name
  order by p.full_name asc;
end;
$$;

revoke all on function public.get_teacher_class_progress(uuid) from public;
grant execute on function public.get_teacher_class_progress(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Enable Row-Level Security (RLS) on EVERY table (Default Deny)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.syllabus_chapters enable row level security;
alter table public.student_notes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.mistake_vault enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.assignments enable row level security;
alter table public.mistake_reports enable row level security;

-- Lock down anonymous access explicitly
revoke all on all tables in schema public from anon;

-- 5.1 profiles policies
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self on public.profiles
  for insert to authenticated
  with check (
    auth.uid() = id
    and role = 'student'
    and teacher_approved = false
    and guardian_consent_verified = false
  );

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and teacher_approved = (select p.teacher_approved from public.profiles p where p.id = auth.uid())
    and guardian_consent_verified = (select p.guardian_consent_verified from public.profiles p where p.id = auth.uid())
  );

-- 5.2 syllabus_chapters policies (read-only for authenticated users)
drop policy if exists syllabus_select_authenticated on public.syllabus_chapters;
create policy syllabus_select_authenticated on public.syllabus_chapters
  for select to authenticated
  using (true);

drop policy if exists syllabus_admin_all on public.syllabus_chapters;
create policy syllabus_admin_all on public.syllabus_chapters
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5.3 student_notes policies (strictly owner-only)
drop policy if exists student_notes_owner_all on public.student_notes;
create policy student_notes_owner_all on public.student_notes
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5.4 quiz_attempts policies (strictly owner-only; teachers use aggregated RPC)
drop policy if exists quiz_attempts_owner_select on public.quiz_attempts;
create policy quiz_attempts_owner_select on public.quiz_attempts
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists quiz_attempts_owner_insert on public.quiz_attempts;
create policy quiz_attempts_owner_insert on public.quiz_attempts
  for insert to authenticated
  with check (auth.uid() = user_id);

-- 5.5 mistake_vault policies (strictly owner-only)
drop policy if exists mistake_vault_owner_all on public.mistake_vault;
create policy mistake_vault_owner_all on public.mistake_vault
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5.6 ai_conversations policies (strictly owner-only — ZERO teacher access)
drop policy if exists ai_conversations_owner_all on public.ai_conversations;
create policy ai_conversations_owner_all on public.ai_conversations
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5.7 classes policies
drop policy if exists classes_teacher_manage on public.classes;
create policy classes_teacher_manage on public.classes
  for all to authenticated
  using (auth.uid() = teacher_id and public.is_approved_teacher())
  with check (auth.uid() = teacher_id and public.is_approved_teacher());

drop policy if exists classes_student_select_enrolled on public.classes;
create policy classes_student_select_enrolled on public.classes
  for select to authenticated
  using (is_active = true and public.is_enrolled_in_class(id));

-- 5.8 class_members policies
drop policy if exists class_members_student_select_own on public.class_members;
create policy class_members_student_select_own on public.class_members
  for select to authenticated
  using (auth.uid() = student_id);

drop policy if exists class_members_student_join on public.class_members;
create policy class_members_student_join on public.class_members
  for insert to authenticated
  with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.classes c
      where c.id = class_id and c.is_active = true
    )
  );

drop policy if exists class_members_teacher_select on public.class_members;
create policy class_members_teacher_select on public.class_members
  for select to authenticated
  using (public.is_class_teacher(class_id));

drop policy if exists class_members_teacher_remove on public.class_members;
create policy class_members_teacher_remove on public.class_members
  for delete to authenticated
  using (public.is_class_teacher(class_id));

-- 5.9 assignments policies
drop policy if exists assignments_teacher_manage on public.assignments;
create policy assignments_teacher_manage on public.assignments
  for all to authenticated
  using (public.is_class_teacher(class_id))
  with check (public.is_class_teacher(class_id));

drop policy if exists assignments_student_select on public.assignments;
create policy assignments_student_select on public.assignments
  for select to authenticated
  using (public.is_enrolled_in_class(class_id));

-- 5.10 mistake_reports policies
drop policy if exists mistake_reports_owner_select on public.mistake_reports;
create policy mistake_reports_owner_select on public.mistake_reports
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists mistake_reports_owner_insert on public.mistake_reports;
create policy mistake_reports_owner_insert on public.mistake_reports
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'open');

drop policy if exists mistake_reports_admin_update on public.mistake_reports;
create policy mistake_reports_admin_update on public.mistake_reports
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. Seed Core Class 10 CBSE Syllabus Chapters (matches Step 1 UI IDs)
-- -----------------------------------------------------------------------------

insert into public.syllabus_chapters (
  id, subject, chapter_number, title, summary_en, summary_hinglish, key_formulas, pyq_weightage, source_reference
)
values
  (
    'sci-10',
    'Science',
    10,
    'Light — Reflection and Refraction',
    'Covers spherical mirrors, convex and concave lenses, ray diagrams, New Cartesian sign conventions (u always negative), Snell''s law of refraction, refractive index, mirror/lens formulas, and lens power in dioptres.',
    'Spherical mirrors, convex aur concave lenses, ray diagrams, New Cartesian sign convention (u hamesha negative), Snell''s law, refractive index, mirror/lens formulas, aur lens power (dioptre mein) cover karta hai.',
    '[{"label":"Mirror Formula","expression":"1/f = 1/v + 1/u"},{"label":"Lens Formula","expression":"1/f = 1/v - 1/u"},{"label":"Lens Power","expression":"P = 1/f (m) [D]"},{"label":"Snell''s Law","expression":"n = sin(i)/sin(r) = c/v"}]'::jsonb,
    'high',
    'NCERT Class 10 Science, Chapter 10 (Light — Reflection and Refraction)'
  ),
  (
    'sci-11',
    'Science',
    11,
    'Electricity',
    'Covers electric current, potential difference, Ohm''s law, resistivity, series and parallel resistor networks, electric power, commercial energy unit (kWh), and Joule''s law of heating.',
    'Electric current, voltage, Ohm''s law, resistivity, series aur parallel resistors, electric power, kWh unit, aur Joule''s heating effect cover karta hai.',
    '[{"label":"Ohm''s Law","expression":"V = I * R"},{"label":"Resistivity","expression":"R = rho * (L / A)"},{"label":"Series Equivalent","expression":"Rs = R1 + R2 + R3"},{"label":"Power & Heat","expression":"P = VI = I^2R = V^2/R | H = I^2Rt"}]'::jsonb,
    'high',
    'NCERT Class 10 Science, Chapter 11 (Electricity)'
  ),
  (
    'sci-1',
    'Science',
    1,
    'Chemical Reactions and Equations',
    'Covers balancing chemical equations by conservation of mass and classifying combination, decomposition, displacement, double displacement, and redox reactions with state symbols.',
    'Mass conservation se chemical equations balance karna aur combination, decomposition, displacement, double displacement aur redox reactions identify karna cover karta hai.',
    '[{"label":"Thermal Decomposition","expression":"CaCO3(s) -> CaO(s) + CO2(g)"},{"label":"Slaking of Lime","expression":"CaO(s) + H2O(l) -> Ca(OH)2(aq) + Heat"},{"label":"Redox Example","expression":"CuO + H2 -> Cu + H2O"}]'::jsonb,
    'medium',
    'NCERT Class 10 Science, Chapter 1 (Chemical Reactions and Equations)'
  ),
  (
    'math-4',
    'Mathematics',
    4,
    'Quadratic Equations',
    'Standard form ax^2 + bx + c = 0 (a != 0). Covers solving by factorisation and quadratic formula, plus classifying real roots using discriminant D = b^2 - 4ac.',
    'Standard form ax^2 + bx + c = 0 (a != 0). Factorisation aur quadratic formula se solve karna, aur discriminant D = b^2 - 4ac se roots ka nature check karna cover karta hai.',
    '[{"label":"Quadratic Formula","expression":"x = (-b +/- sqrt(b^2 - 4ac)) / (2a)"},{"label":"Discriminant","expression":"D = b^2 - 4ac"}]'::jsonb,
    'high',
    'NCERT Class 10 Mathematics, Chapter 4 (Quadratic Equations)'
  ),
  (
    'math-8',
    'Mathematics',
    8,
    'Introduction to Trigonometry',
    'Connects acute angles in right triangles with side ratios (sin, cos, tan, cosec, sec, cot), standard angle values (0 to 90 deg), and the three Pythagorean trigonometric identities.',
    'Right triangle ke acute angles aur side ratios (sin, cos, tan), standard angles table, aur teeno Pythagorean identities cover karta hai.',
    '[{"label":"Identity 1","expression":"sin^2(theta) + cos^2(theta) = 1"},{"label":"Identity 2","expression":"1 + tan^2(theta) = sec^2(theta)"},{"label":"Identity 3","expression":"1 + cot^2(theta) = cosec^2(theta)"}]'::jsonb,
    'high',
    'NCERT Class 10 Mathematics, Chapter 8 (Introduction to Trigonometry)'
  ),
  (
    'math-5',
    'Mathematics',
    5,
    'Arithmetic Progressions',
    'Sequences with constant common difference d. Covers nth term formula and both sum formulas for the first n terms.',
    'Constant common difference d wali sequences ke liye nth term aur first n terms ka sum nikaalna cover karta hai.',
    '[{"label":"nth Term","expression":"an = a + (n - 1)d"},{"label":"Sum (General)","expression":"Sn = (n/2)[2a + (n - 1)d]"},{"label":"Sum (Last Term)","expression":"Sn = (n/2)(a + l)"}]'::jsonb,
    'medium',
    'NCERT Class 10 Mathematics, Chapter 5 (Arithmetic Progressions)'
  )
on conflict (id) do nothing;
