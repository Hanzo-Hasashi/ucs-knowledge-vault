-- =============================================================================
-- UNZA COMPUTER SCIENCE SOCIETY (UCS) KNOWLEDGE VAULT
-- Production Supabase PostgreSQL Schema, RLS Policies & Storage Bucket
-- Department of Computing and Informatics — University of Zambia
-- =============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES TABLE (Extends Supabase auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  computer_number text unique,
  year_of_study smallint check (year_of_study in (1, 2, 3, 4, 5)),
  program_stream text not null default 'CS' check (program_stream in ('CS', 'SE', 'CSE', 'CNIS')),
  role text not null default 'student' check (role in ('student', 'class_rep', 'academics_coordinator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically create a profile when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, computer_number, year_of_study, program_stream, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data->>'computer_number', ''),
    coalesce((new.raw_user_meta_data->>'year_of_study')::smallint, 2),
    coalesce(new.raw_user_meta_data->>'program_stream', 'CS'),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function to check if current user is an Academics Coordinator or Admin
create or replace function public.is_coordinator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('academics_coordinator', 'admin')
  );
$$;

-- -----------------------------------------------------------------------------
-- 2. COURSES TABLE (Year 2, 3 & 4 Computing & Informatics Courses)
-- -----------------------------------------------------------------------------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  year_level smallint not null check (year_level in (2, 3, 4)),
  term text not null default 'Term 1' check (term in ('Term 1', 'Term 2', 'Full Year')),
  streams text[] not null default array['CS'],
  credits smallint not null default 15,
  difficulty text not null default 'Moderate' check (difficulty in ('Foundational', 'Moderate', 'Challenging', 'Capstone')),
  description text not null,
  prerequisites text[] not null default array[]::text[],
  exam_tips text[] not null default array[]::text[],
  lecturer_note text,
  library_shelf_code text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. MATERIALS TABLE (Past Papers, Notes, Labs, Marking Schemes, Cheat Sheets)
-- -----------------------------------------------------------------------------
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  course_code text not null references public.courses(code) on delete cascade,
  title text not null,
  year_level smallint not null check (year_level in (2, 3, 4)),
  academic_year text not null,
  term text not null default 'Term 1' check (term in ('Term 1', 'Term 2', 'Full Year')),
  category text not null check (
    category in (
      'Past Paper',
      'Lecture Notes',
      'Lab Manual',
      'Marking Scheme',
      'Cheat Sheet',
      'Project Report',
      'Video Lecture'
    )
  ),
  exam_type text check (
    exam_type in (
      'Final Examination',
      'Mid-Year Exam',
      'Test 1',
      'Test 2',
      'Supplementary Exam',
      'Deferred Exam',
      'Lab Assessment',
      'Coursework'
    )
  ),
  description text,
  study_preview text,
  file_url text,
  storage_path text,
  external_url text,
  file_name text,
  file_size text,
  file_type text,
  streams text[] not null default array['CS'],
  uploaded_by uuid references public.profiles(id) on delete set null,
  uploader_name text not null default 'UCS Academics Desk',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_verified boolean not null default false,
  downloads integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_materials_course_code on public.materials(course_code);
create index if not exists idx_materials_year_status on public.materials(year_level, status);
create index if not exists idx_materials_category on public.materials(category);

-- Safe RPC to increment downloads without exposing full update rights
create or replace function public.increment_material_downloads(material_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.materials
  set downloads = downloads + 1
  where id = material_id and status = 'approved';
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. BOOKMARKS TABLE (Student Personal Study Pack)
-- -----------------------------------------------------------------------------
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, material_id)
);

-- -----------------------------------------------------------------------------
-- 5. WEEKLY ACADEMIC PULSE (Coordinator Announcements, Challenges, Opportunities)
-- -----------------------------------------------------------------------------
create table if not exists public.academic_pulse (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Challenge', 'Opportunity', 'Clinic', 'Debate', 'Department Notice')),
  summary text not null,
  action_label text,
  action_url text,
  deadline text,
  published_by text not null default 'UCS Academics Coordinator',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. STUDY CLINICS & DEBATES SCHEDULE
-- -----------------------------------------------------------------------------
create table if not exists public.study_clinics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  course_code text,
  kind text not null check (kind in ('Study Clinic', 'Tech Debate', 'Coding Cup', 'Exam Bootcamp', 'Industry Seminar')),
  event_date text not null,
  time_slot text not null,
  venue text not null,
  host_name text not null,
  description text not null,
  rsvp_count integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.increment_clinic_rsvp(clinic_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.study_clinics
  set rsvp_count = rsvp_count + 1
  where id = clinic_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. MATERIAL REQUESTS & CLASS REP ESCALATIONS
-- -----------------------------------------------------------------------------
create table if not exists public.material_requests (
  id uuid primary key default gen_random_uuid(),
  requester_name text not null,
  computer_number text,
  year_level smallint not null check (year_level in (2, 3, 4)),
  course_code text not null,
  request_type text not null check (request_type in ('Missing Past Paper', 'Study Notes', 'Tutoring Clinic', 'Library Copy', 'Academic Issue')),
  details text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  upvotes integer not null default 1,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.materials enable row level security;
alter table public.bookmarks enable row level security;
alter table public.academic_pulse enable row level security;
alter table public.study_clinics enable row level security;
alter table public.material_requests enable row level security;

-- Profiles: users read/update own profile; coordinators read all
drop policy if exists "Profiles readable by owner or coordinator" on public.profiles;
create policy "Profiles readable by owner or coordinator"
  on public.profiles for select
  using (auth.uid() = id or public.is_coordinator());

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Courses: public read; coordinators write
drop policy if exists "Courses are publicly viewable" on public.courses;
create policy "Courses are publicly viewable"
  on public.courses for select
  using (true);

drop policy if exists "Coordinators manage courses" on public.courses;
create policy "Coordinators manage courses"
  on public.courses for all
  using (public.is_coordinator())
  with check (public.is_coordinator());

-- Materials: public reads approved; authenticated users can submit pending; coordinators manage all
drop policy if exists "Approved materials are publicly viewable" on public.materials;
create policy "Approved materials are publicly viewable"
  on public.materials for select
  using (status = 'approved' or auth.uid() = uploaded_by or public.is_coordinator());

drop policy if exists "Anyone can submit pending materials" on public.materials;
create policy "Anyone can submit pending materials"
  on public.materials for insert
  with check (
    (status = 'pending' and is_verified = false)
    or public.is_coordinator()
  );

drop policy if exists "Coordinators update or moderate materials" on public.materials;
create policy "Coordinators update or moderate materials"
  on public.materials for update
  using (public.is_coordinator())
  with check (public.is_coordinator());

drop policy if exists "Coordinators delete materials" on public.materials;
create policy "Coordinators delete materials"
  on public.materials for delete
  using (public.is_coordinator());

-- Bookmarks: owner only
drop policy if exists "Users manage own bookmarks" on public.bookmarks;
create policy "Users manage own bookmarks"
  on public.bookmarks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Academic Pulse: public read; coordinators write
drop policy if exists "Academic pulse is publicly viewable" on public.academic_pulse;
create policy "Academic pulse is publicly viewable"
  on public.academic_pulse for select
  using (true);

drop policy if exists "Coordinators manage academic pulse" on public.academic_pulse;
create policy "Coordinators manage academic pulse"
  on public.academic_pulse for all
  using (public.is_coordinator())
  with check (public.is_coordinator());

-- Study Clinics: public read; coordinators write
drop policy if exists "Study clinics are publicly viewable" on public.study_clinics;
create policy "Study clinics are publicly viewable"
  on public.study_clinics for select
  using (true);

drop policy if exists "Coordinators manage study clinics" on public.study_clinics;
create policy "Coordinators manage study clinics"
  on public.study_clinics for all
  using (public.is_coordinator())
  with check (public.is_coordinator());

-- Material Requests: public read & insert; coordinators update/delete
drop policy if exists "Material requests are publicly viewable" on public.material_requests;
create policy "Material requests are publicly viewable"
  on public.material_requests for select
  using (true);

drop policy if exists "Students can submit material requests" on public.material_requests;
create policy "Students can submit material requests"
  on public.material_requests for insert
  with check (status = 'open');

drop policy if exists "Coordinators manage material requests" on public.material_requests;
create policy "Coordinators manage material requests"
  on public.material_requests for update
  using (public.is_coordinator())
  with check (public.is_coordinator());

-- -----------------------------------------------------------------------------
-- 9. SUPABASE STORAGE BUCKET FOR VAULT FILES (PDF, DOCX, ZIP, PPTX, PNG)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vault-files',
  'vault-files',
  true,
  26214400, -- 25 MB per document
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
    'text/plain',
    'text/markdown',
    'image/png',
    'image/jpeg',
    'image/webp'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Public read access to vault files" on storage.objects;
create policy "Public read access to vault files"
  on storage.objects for select
  using (bucket_id = 'vault-files');

drop policy if exists "Authenticated users upload vault files" on storage.objects;
create policy "Authenticated users upload vault files"
  on storage.objects for insert
  with check (bucket_id = 'vault-files' and auth.role() = 'authenticated');

drop policy if exists "Coordinators delete vault files" on storage.objects;
create policy "Coordinators delete vault files"
  on storage.objects for delete
  using (bucket_id = 'vault-files' and public.is_coordinator());
