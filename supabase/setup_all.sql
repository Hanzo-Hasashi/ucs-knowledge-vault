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


-- =============================================================================
-- UNZA COMPUTER SCIENCE SOCIETY (UCS) KNOWLEDGE VAULT — COMPLETE SEED DATA
-- Run AFTER supabase/schema.sql (or just run supabase/setup_all.sql once!)
-- =============================================================================

-- 1. SEED AUTHENTIC UNZA COMPUTING & INFORMATICS COURSES (YEAR 2, 3 & 4)
insert into public.courses (code, title, year_level, term, streams, credits, difficulty, description, prerequisites, exam_tips, lecturer_note, library_shelf_code)
values
  ('CSC 2000', 'Computer Programming & Problem Solving', 2, 'Full Year', array['CS','SE','CSE','CNIS'], 30, 'Foundational',
   'Core imperative and object-oriented programming in Java/Python/C++, modular decomposition, recursion, exception handling, and introductory software design.',
   array['MAT 1100 (1st Year Natural Sciences)'],
   array['Trace loops and recursion by hand—dry-run trace tables are guaranteed marks.', 'Know pass-by-value vs object reference behaviour cleanly before Test 2.', 'Practice writing clean syntax on paper without IDE autocomplete.'],
   'Heavy lab emphasis; complete every Moodle practical before CA cut-off.', 'CS-LIB-Y2-A1'),

  ('CSC 2111', 'Computer Organisation & Architecture', 2, 'Term 1', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Number systems, two''s complement arithmetic, Boolean algebra, combinational & sequential logic, CPU fetch-decode-execute cycle, memory hierarchy, and assembly language.',
   array['MAT 1100'],
   array['Master binary/hex fractional conversions and two''s complement overflow rules early.', 'Draw clear register-transfer tables (PC, MAR, MBR, IR, AC) when simulating fetch-execute.', 'Cache mapping bit-breakdown appears almost every year.'],
   'Work through the 16-bit machine execution simulation labs thoroughly.', 'CS-LIB-Y2-A2'),

  ('CSC 2202', 'Discrete Structures & Mathematical Logic', 2, 'Term 1', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Propositional and predicate logic, proof techniques (induction, contradiction), sets, relations, functions, combinatorics, recurrence relations, and introductory graph theory.',
   array['MAT 1100'],
   array['Always state Base Case, Inductive Hypothesis, and Inductive Step explicitly.', 'Memorize equivalence laws (De Morgan, Absorption, Contrapositive).', 'Practice Pigeonhole Principle and Master Theorem recurrence questions.'],
   'Foundation for Year 3 Algorithms & Complexity—keep these notes!', 'CS-LIB-Y2-A3'),

  ('CSC 2702', 'Database Management Systems', 2, 'Term 2', array['CS','SE','CNIS'], 15, 'Moderate',
   'Relational data model, ER/EER diagramming, relational algebra, SQL DDL/DML queries, functional dependencies, normalization (1NF through BCNF), and introductory transactions.',
   array['CSC 2000'],
   array['Normalization proofs carry heavy weight in final exams.', 'Practice comparing SQLite, PostgreSQL, and MySQL syntax differences from Lab 1.', 'Be fluent in GROUP BY + HAVING vs WHERE and correlated subqueries.'],
   'Directly feeds into CSC 3712 Advanced Databases in 3rd year.', 'CS-LIB-Y2-B1'),

  ('CSC 2912', 'Data Structures & Algorithms', 2, 'Term 2', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Asymptotic analysis (Big-O, Omega, Theta), linked lists, stacks, queues, trees (BST, AVL, Heaps), hash tables, sorting algorithms, and BFS/DFS graph traversal.',
   array['CSC 2000', 'CSC 2202'],
   array['Know time AND space complexity of every sorting algorithm cold.', 'Practice step-by-step AVL tree rotations (LL, RR, LR, RL) and heapify diagrams.', 'Always trace edge cases when writing pseudocode.'],
   'Top bottleneck course in Year 2—attend Wednesday UCS Code Clinics early.', 'CS-LIB-Y2-B2'),

  ('CSC 2401', 'Data Communications & Computer Networks I', 2, 'Term 2', array['CS','CSE','CNIS'], 15, 'Moderate',
   'OSI & TCP/IP protocol stacks, physical transmission media, framing, error detection (CRC, Hamming), MAC protocols, Ethernet switching, and IPv4 subnetting.',
   array['CSC 2111'],
   array['Practice VLSM subnetting until you can compute ranges in 90 seconds.', 'Understand CRC polynomial division and CSMA/CD vs CSMA/CA.'],
   'Pairs well with UNZA Barbara Munyati Cisco Academy CCNA 1 labs.', 'CS-LIB-Y2-B3'),

  ('CSC 3301', 'Programming Languages & Paradigms', 3, 'Term 1', array['CS','SE'], 15, 'Challenging',
   'Language design criteria, syntax & semantics (BNF, EBNF, parse trees), names, bindings & static vs dynamic scoping, type systems, memory management, functional and logic paradigms.',
   array['CSC 2000', 'CSC 2912'],
   array['Distinguish clearly between scope (visibility) and lifetime (storage allocation).', 'Practice lexical vs dynamic scoping trace questions side-by-side.', 'Know mark-and-sweep, reference counting, and generational GC trade-offs.'],
   'Module 1 (Names, Scope, Memory) and BNF derivations are high-yield exam traps.', 'CS-LIB-Y3-A1'),

  ('CSC 3402', 'Operating Systems & Concurrency', 3, 'Term 1', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Process & thread management, CPU scheduling algorithms, synchronization (mutexes, semaphores, monitors), deadlock handling (Banker''s Algorithm), virtual memory, paging, and file systems.',
   array['CSC 2111', 'CSC 2912'],
   array['Draw Gantt charts cleanly for FCFS, SJF, SRTF, and Round Robin.', 'Practice Banker''s Algorithm safety sequence tables and Producer-Consumer semaphores.', 'Page replacement (FIFO, LRU, Optimal) questions show up frequently.'],
   'Lab work in Linux/C POSIX threads makes theory click fast.', 'CS-LIB-Y3-A2'),

  ('CSC 3612', 'Software Engineering & System Design', 3, 'Term 2', array['CS','SE'], 15, 'Moderate',
   'SDLC methodologies (Agile, Scrum, Waterfall), requirements engineering, UML modeling, software architecture & design patterns, verification & validation, testing strategies, and project management.',
   array['CSC 2000', 'CSC 2702'],
   array['Use clean UML notation—distinguish <<include>> vs <<extend>> in Use Case diagrams.', 'Know GoF design patterns with real code examples.', 'Practice equivalence partitioning and boundary value analysis.'],
   'Group SRS document & prototype directly prepare you for 4th-year FYP.', 'CS-LIB-Y3-A3'),

  ('CSC 3712', 'Advanced Database Systems', 3, 'Term 2', array['CS','SE','CNIS'], 15, 'Challenging',
   'Storage internals, B+ trees & hash indexing, query processing & join algorithms, cost-based query optimization (EXPLAIN ANALYZE), concurrency control (2PL, MVCC), crash recovery (ARIES), and NoSQL stores.',
   array['CSC 2702', 'CSC 2912'],
   array['Master B+ tree leftmost-prefix indexing rules and clustering vs secondary index costs.', 'Compare Nested-Loop, Sort-Merge, and Hash Joins with I/O page cost formulas.', 'Know EXPLAIN vs EXPLAIN ANALYZE in PostgreSQL.'],
   'PostgreSQL labs and Quiz 2 optimization banks are essential preparation.', 'CS-LIB-Y3-B1'),

  ('CSC 3742', 'Computer Networks & Information Security', 3, 'Term 2', array['CS','CSE','CNIS'], 15, 'Moderate',
   'Routing algorithms (OSPF, BGP, Distance Vector), TCP congestion control, symmetric & asymmetric cryptography (AES, RSA), PKI, TLS/SSL, firewalls, IDS/IPS, and network vulnerability analysis.',
   array['CSC 2401'],
   array['Walk through RSA key generation and modular exponentiation cleanly.', 'Understand TCP slow start, AIMD, fast retransmit, and 3-way handshake transitions.'],
   'Great preparation for UCS CTF challenges and Cisco CyberOps.', 'CS-LIB-Y3-B2'),

  ('CSC 3202', 'Design & Analysis of Algorithms', 3, 'Term 1', array['CS','SE','CSE'], 15, 'Challenging',
   'Divide-and-conquer, greedy algorithms, dynamic programming, shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall), MST (Kruskal, Prim), backtracking, and NP-completeness reductions.',
   array['CSC 2202', 'CSC 2912'],
   array['Always state the DP recurrence relation, base cases, and table fill order.', 'Know when Dijkstra fails (negative edge weights) and how Bellman-Ford handles cycles.'],
   'Directly overlaps with UCS ICPC / Coding Cup problem sets.', 'CS-LIB-Y3-B3'),

  ('CSC 4004', 'Final Year Research Project (Capstone)', 4, 'Full Year', array['CS','SE','CSE','CNIS'], 30, 'Capstone',
   'Supervised independent research and software/systems engineering capstone: problem formulation, literature review, methodology, prototype implementation, empirical evaluation, dissertation, and viva defense.',
   array['All Year 3 Core Courses'],
   array['Lock in your supervisor and narrow research problem before Week 4 of Term 1.', 'Keep a weekly Git commit log and reproducible evaluation benchmark.', 'Join the July UCS 4th-Year Capstone Defense Rehearsal.'],
   'Exemplary past UNZA dissertations and LaTeX templates are stored in this Vault.', 'CS-LIB-Y4-CAP'),

  ('CSC 4792', 'Data Mining & Warehousing', 4, 'Term 2', array['CS','SE'], 15, 'Challenging',
   'KDD & CRISP-DM workflows, data preprocessing, dimensional modeling (star/snowflake schemas), OLAP, association rules (Apriori, FP-Growth), classification, clustering (K-Means, DBSCAN), and data ethics.',
   array['CSC 3712'],
   array['Practice computing Support, Confidence, and Lift for Apriori itemsets cleanly.', 'Know Confusion Matrix metrics (Precision, Recall, F1, ROC-AUC).', 'Review recorded module walkthroughs and Jupyter notebooks.'],
   'Hands-on Python/Pandas/scikit-learn labs + real Zambian dataset case studies.', 'CS-LIB-Y4-A1'),

  ('CSC 4505', 'Distributed Systems & Cloud Computing', 4, 'Term 2', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Inter-process communication, RPC/gRPC, logical clocks (Lamport, Vector), consensus (Raft, Paxos), CAP theorem, replication, fault tolerance, containers, and cloud-native architectures.',
   array['CSC 3402', 'CSC 3742'],
   array['Trace Lamport and Vector clock timestamps accurately across timelines.', 'Justify CP vs AP architecture choices with concrete systems.'],
   'Strong synergy with modern backend engineering interviews.', 'CS-LIB-Y4-A2'),

  ('CSC 4130', 'Artificial Intelligence & Machine Learning', 4, 'Term 1', array['CS','SE','CSE'], 15, 'Challenging',
   'Informed & uninformed search (A*, minimax, alpha-beta pruning), knowledge representation, Bayesian reasoning, supervised/unsupervised learning, neural networks, and ethical AI deployment.',
   array['CSC 2202', 'CSC 3202'],
   array['Trace A* expansions with f(n) = g(n) + h(n) and verify heuristic admissibility.', 'Practice Alpha-Beta pruning cutoff diagrams and Naive Bayes calculations.'],
   'Popular elective feeding into MSc AI & Data Science research tracks.', 'CS-LIB-Y4-A3'),

  ('CSC 4630', 'Computer Graphics & Visual Computing', 4, 'Term 1', array['CS','SE'], 15, 'Moderate',
   'Rasterization (Bresenham''s line/circle algorithms), 2D/3D affine transformations using homogeneous matrices, viewing & projection pipelines, shading models (Phong, Gouraud), and OpenGL programming.',
   array['CSC 2912'],
   array['Remember matrix multiplication order for composite 2D/3D transformations.', 'Trace Bresenham''s integer decision parameter step-by-step.'],
   'OpenGL practicals clarify the vertex-to-fragment graphics pipeline.', 'CS-LIB-Y4-B1'),

  ('CSC 4642', 'Information Security, Governance & Cyber Forensics', 4, 'Term 2', array['CS','CNIS','CSE'], 15, 'Moderate',
   'Risk assessment, ISO 27001 & Zambian Cyber Security & Cyber Crimes Act compliance, penetration testing methodology, OWASP Top 10, incident response, and digital forensics chain-of-custody.',
   array['CSC 3742'],
   array['Know OWASP Top 10 exploit mechanics AND concrete code-level mitigations.', 'Reference Zambia''s Cyber Security & Data Protection legal frameworks in governance essays.'],
   'Aligned with ICTAZ and ZICTA cybersecurity compliance standards.', 'CS-LIB-Y4-B2'),

  ('CSC 4822', 'Compiler Construction & Formal Languages', 4, 'Term 2', array['CS','SE'], 15, 'Challenging',
   'Lexical analysis (regex to NFA/DFA), context-free grammars, LL(1) & LR(0)/SLR parsing, FIRST/FOLLOW sets, syntax-directed translation, intermediate code generation, and peephole optimization.',
   array['CSC 3301'],
   array['Eliminate left recursion and left-factor grammars before building LL(1) tables.', 'Compute FIRST and FOLLOW sets methodically.'],
   'High-rigour theory course; weekly practice problems are key.', 'CS-LIB-Y4-B3')
on conflict (code) do nothing;

-- 2. SEED INITIAL VERIFIED ACADEMIC MATERIALS (YEAR 2, 3 & 4)
insert into public.materials (course_code, title, year_level, academic_year, term, category, exam_type, description, study_preview, file_name, file_size, file_type, streams, uploader_name, status, is_verified, downloads)
select * from (values
  ('CSC 2111', 'Computer Organisation & Architecture — Final & Deferred Past Paper Pack', 2, '2024/2025', 'Term 1', 'Past Paper', 'Final Examination',
   'Compiled UNZA CSC 2111 final and deferred exam questions covering Two''s Complement arithmetic, Boolean K-Map minimization, 16-bit fetch-decode-execute trace tables, and set-associative cache design.',
   E'THE UNIVERSITY OF ZAMBIA — DEPARTMENT OF COMPUTING AND INFORMATICS\nCSC 2111: COMPUTER ORGANISATION & ARCHITECTURE — REVISION EXTRACT\n\nQ1. Number Systems & Fixed-Point Representation\n  (a) Convert 219.8125 (base 10) to binary and hexadecimal using positional weights.\n  (b) Using 8-bit Two''s Complement, evaluate (-47) + (-95) and explain overflow detection.\n\nQ2. Fetch-Decode-Execute Cycle Simulation\n  Trace PC, IR, MAR, MBR, and AC across 3 full cycles for a 16-bit CPU.\n\nQ3. Cache Mapping: 64 MB RAM, 64 KB 4-way set-associative cache, 32B blocks => 5 offset, 9 index, 12 tag bits.',
   'CSC2111_2024_2025_Final_PastPaper_Pack.pdf', '1.4 MB', 'application/pdf', array['CS','SE','CSE','CNIS'], 'UCS Academics Coordinator', 'approved', true, 184),

  ('CSC 2912', 'Data Structures & Algorithms — Complete Big-O & Tree Rotations Cheat Sheet', 2, '2025/2026', 'Term 2', 'Cheat Sheet', 'Final Examination',
   'One-page high-density reference covering sorting complexities, AVL rotation triggers, Binary Heap array indexing, Hash collision resolution, and BFS/DFS pseudocode.',
   E'CSC 2912 — EXAM QUICK-REFERENCE SHEET (UCS KNOWLEDGE VAULT)\n\nSORTING: Insertion O(n)/O(n^2) | Merge O(n log n) Stable | Quick O(n log n)/O(n^2) | Heap O(n log n) O(1) space.\nAVL ROTATIONS: LL -> Right | RR -> Left | LR -> Left then Right | RL -> Right then Left.\nBINARY HEAP: Parent(i)=floor((i-1)/2), Left=2i+1, Right=2i+2. Build-Heap is O(n)!',
   'CSC2912_DSA_Master_CheatSheet.pdf', '620 KB', 'application/pdf', array['CS','SE','CSE','CNIS'], 'UCS Academics Coordinator', 'approved', true, 249),

  ('CSC 2702', 'Lab 1 Guide: SQLite vs PostgreSQL vs MySQL + Normalization Walkthrough', 2, '2025/2026', 'Term 2', 'Lab Manual', 'Lab Assessment',
   'Step-by-step DBMS setup comparison guide alongside worked 1NF -> 2NF -> 3NF -> BCNF decomposition examples tailored to UNZA CSC 2702 labs and tests.',
   E'CSC 2702 — DBMS COMPARISON & NORMALIZATION GUIDE\n\n1NF: Atomic cells, no repeating groups.\n2NF: 1NF + no partial dependency on composite candidate keys.\n3NF: 2NF + no transitive dependency (non-key -> non-key).\nBCNF: Every non-trivial FD X -> A has X as a superkey.',
   'CSC2702_DBMS_Lab1_And_Normalization.pdf', '890 KB', 'application/pdf', array['CS','SE','CNIS'], 'Year 2 Class Rep Council', 'approved', true, 162),

  ('CSC 2202', 'Discrete Structures — Proof Templates (Induction, Contradiction & Graph Theory)', 2, '2025/2026', 'Term 1', 'Lecture Notes', 'Test 1',
   'Structured proof blueprints with worked UNZA tutorial solutions on strong induction, equivalence relations, Pigeonhole Principle, and Euler/Hamilton paths.',
   E'CSC 2202 — MATHEMATICAL INDUCTION & PROOF BLUEPRINTS\n\n1. State Predicate P(n) -> 2. Base Case(s) -> 3. Inductive Hypothesis -> 4. Inductive Step -> 5. Conclusion.\nHandshaking Lemma: Sum(deg) = 2|E|. Euler Planar Formula: V - E + F = 2.',
   'CSC2202_Proof_Templates_And_Tutorials.pdf', '1.1 MB', 'application/pdf', array['CS','SE','CSE','CNIS'], 'UCS Peer Tutors', 'approved', true, 138),

  ('CSC 3301', 'Programming Languages & Paradigms — Scoping, Binding & Memory Management Deep Dive', 3, '2025/2026', 'Term 1', 'Lecture Notes', 'Mid-Year Exam',
   'Comprehensive study guide covering static vs dynamic scoping, closures, referencing environments, stack vs heap segments, RAII, and garbage collection algorithms with exam trap tables.',
   E'CSC 3301 — MODULE 1 DEEP DIVE\n\nScope (compile-time text visibility) vs Lifetime (runtime storage duration).\nLexical Scoping resolves via enclosing blocks (Python, JS, Java, C, Rust); Dynamic Scoping walks live call stack.\nGC: Ref Counting fails on cycles; Mark-and-Sweep handles cycles; Generational GC exploits weak generational hypothesis.',
   'CSC3301_Module1_Scoping_And_Memory_DeepDive.pdf', '1.7 MB', 'application/pdf', array['CS','SE'], 'UCS Academics Coordinator', 'approved', true, 217),

  ('CSC 3712', 'Advanced Databases — Indexing, Query Processing & Optimization Solutions Bank', 3, '2025/2026', 'Term 2', 'Marking Scheme', 'Test 2',
   'Verified explanations for B+ Tree clustering vs secondary indexes, leftmost-prefix composite indexes, Hash/Sort-Merge/Nested-Loop join costs, and PostgreSQL EXPLAIN ANALYZE.',
   E'CSC 3712 — INDEXING & QUERY OPTIMIZATION SOLUTIONS\n\nClustering Index physically orders data rows on disk (max 1 per table).\nComposite B+ Tree (a,b,c) supports leftmost prefix (a), (a,b), (a,b,c).\nEXPLAIN shows planner cost estimates only; EXPLAIN ANALYZE executes and prints actual row counts & timing.',
   'CSC3712_Indexing_Optimization_Solutions.pdf', '1.3 MB', 'application/pdf', array['CS','SE','CNIS'], 'UCS Academics Coordinator', 'approved', true, 294),

  ('CSC 3402', 'Operating Systems — 2023 & 2024 Final Examination Papers + Banker''s Algorithm Drill', 3, '2024/2025', 'Term 1', 'Past Paper', 'Final Examination',
   'Authentic UNZA Operating Systems past exams featuring CPU scheduling Gantt problems, Producer-Consumer semaphore synchronization, Banker''s deadlock avoidance, and LRU paging.',
   E'CSC 3402 — OPERATING SYSTEMS WORKED DRILL\n\nBanker''s Algorithm: Need = Max - Allocation. Find Finish[i]=false with Need[i] <= Work; update Work += Allocation[i].\nVirtual Memory: Compare FIFO, Optimal, and LRU page faults on 3-frame reference strings.',
   'CSC3402_2023_2024_FinalExams_And_Drill.pdf', '2.1 MB', 'application/pdf', array['CS','SE','CSE','CNIS'], 'Year 3 Class Rep Council', 'approved', true, 205),

  ('CSC 3612', 'Software Engineering — IEEE SRS Template, UML Diagrams & Design Patterns Pack', 3, '2025/2026', 'Term 2', 'Lab Manual', 'Coursework',
   'Production-grade IEEE 830 SRS document template plus UML Class/Sequence/Use-Case diagram examples and GoF pattern comparisons for CSC 3612 projects and exams.',
   E'CSC 3612 — IEEE 830 SRS & DESIGN PATTERNS\n\nFunctional vs Non-Functional requirements (Latency, Availability, RBAC Security).\nGoF Patterns: Singleton, Factory, Builder, Adapter, Facade, Observer, Strategy.',
   'CSC3612_SRS_Template_UML_Patterns.pdf', '1.5 MB', 'application/pdf', array['CS','SE'], 'UCS Academics Coordinator', 'approved', true, 171),

  ('CSC 4792', 'Data Mining & Warehousing — CRISP-DM, Apriori, Evaluation Metrics & Ethics Pack', 4, '2025/2026', 'Term 2', 'Lecture Notes', 'Final Examination',
   'Complete revision dossier aligned to UNZA CSC 4792 lectures: KDD vs CRISP-DM, Star vs Snowflake schemas, Apriori itemset pruning, K-Means vs DBSCAN, and ethical data governance.',
   E'CSC 4792 — DATA MINING REVISION DOSSIER\n\nApriori: Support = P(A u B), Confidence = P(B|A), Lift = Conf / Support(B).\nMetrics: Precision = TP/(TP+FP), Recall = TP/(TP+FN), F1 = 2PR/(P+R).',
   'CSC4792_DataMining_Revision_Dossier.pdf', '2.4 MB', 'application/pdf', array['CS','SE'], 'UCS Academics Coordinator', 'approved', true, 193),

  ('CSC 4004', 'UNZA 4th-Year Final Year Project (FYP) Dissertation & Defense Playbook', 4, '2026/2027', 'Full Year', 'Project Report', 'Coursework',
   'Official UCS guide to acing CSC 4004: Proposal structure, LaTeX dissertation template outline, literature matrix method, ethics clearance checklist, and Viva Defense slide blueprint.',
   E'CSC 4004 — UNZA FYP PROPOSAL TO VIVA PLAYBOOK\n\n1. Measurable problem statement + 3–4 Objectives mapped to Evaluation Metrics.\n2. Viva 10-Slide Structure: Problem, Gap, Architecture, Live Demo/Video, Quantitative Results, Limitations.',
   'CSC4004_UNZA_FYP_Capstone_Playbook.pdf', '1.9 MB', 'application/pdf', array['CS','SE','CSE','CNIS'], 'UCS Academics Coordinator', 'approved', true, 312),

  ('CSC 4505', 'Distributed Systems — Consensus (Raft/Paxos), Vector Clocks & CAP Exam Pack', 4, '2024/2025', 'Term 2', 'Past Paper', 'Final Examination',
   '2024 Final Exam questions and worked commentary covering Lamport/Vector clocks, Raft leader election, Two-Phase Commit blocking failure modes, and CAP theorem trade-offs.',
   E'CSC 4505 — DISTRIBUTED SYSTEMS EXAM COMMENTARY\n\nLamport clocks do NOT detect concurrency (L(a) < L(b) does not imply a -> b); Vector Clocks DO.\n2PC blocks if Coordinator crashes after YES votes; Raft uses Terms + Log Matching.',
   'CSC4505_Distributed_Systems_2024_Exam.pdf', '1.2 MB', 'application/pdf', array['CS','SE','CSE','CNIS'], 'Year 4 Class Rep Council', 'approved', true, 147),

  ('CSC 4642', 'Cybersecurity, OWASP Top 10 & Zambia Cyber Law Quick Reference', 4, '2025/2026', 'Term 2', 'Cheat Sheet', 'Final Examination',
   'Concise exam & CTF handbook summarizing OWASP Top 10 exploits and mitigations, NIST Incident Response lifecycle, digital forensics chain-of-custody, and Zambian ICTAZ/ZICTA compliance.',
   E'CSC 4642 — OWASP TOP 10 & DIGITAL FORENSICS\n\nMitigations: Server-side RBAC/RLS, Parameterized SQL, CSP, TLS 1.3, Argon2id.\nOrder of Volatility (RFC 3227): Registers/Cache -> RAM -> Network -> Disk -> Remote Logs.',
   'CSC4642_OWASP_Forensics_ZambiaLaw_Sheet.pdf', '780 KB', 'application/pdf', array['CS','CNIS','CSE'], 'UCS Cyber/CTF Squad', 'approved', true, 129),

  ('CSC 4130', 'Artificial Intelligence — A* Search, Alpha-Beta Pruning & Backprop Worked Examples', 4, '2025/2026', 'Term 1', 'Marking Scheme', 'Mid-Year Exam',
   'Fully worked step-by-step derivations of A* graph search, Alpha-Beta game tree pruning, Naive Bayes classification, and gradient descent weight updates.',
   E'CSC 4130 — AI WORKED DERIVATIONS\n\nA* f(n) = g(n) + h(n). Admissible => Tree-Search optimal; Consistent => Graph-Search optimal.\nAlpha-Beta: Prune remaining branches immediately whenever alpha >= beta.',
   'CSC4130_AI_Worked_Derivations.pdf', '1.6 MB', 'application/pdf', array['CS','SE','CSE'], 'UCS Academics Coordinator', 'approved', true, 156)
) as v(course_code, title, year_level, academic_year, term, category, exam_type, description, study_preview, file_name, file_size, file_type, streams, uploader_name, status, is_verified, downloads)
where not exists (select 1 from public.materials m where m.title = v.title);

-- 3. SEED WEEKLY ACADEMIC PULSE DROPS
insert into public.academic_pulse (title, category, summary, action_label, action_url, deadline, published_by, is_pinned)
select * from (values
  ('Term I Launchpad: UCS Knowledge Vault v1.0 & CS Department Library Audit', 'Department Notice',
   'All 2nd, 3rd, and 4th-year Computing & Informatics courses (CS, SE, CSE, CNIS) are now indexed. Submit missing past papers or lecture packs via the Contribute tab for 24-hour verification.',
   'Submit a Resource', '/contribute', 'Ongoing — Term I 2027', 'UCS Academics Coordinator', true),
  ('Weekly Code Challenge #01: Optimize UNZA Exam Timetable Conflict Graph', 'Challenge',
   'Given N courses and M student enrollment overlaps, determine the minimum number of exam time slots and share your GitHub repo before Friday''s clinic.',
   'Explore CSC 2912', '/courses/CSC%202912', 'Friday, 17:00 CAT', 'UCS Academics Coordinator', false),
  ('ICTAZ Student Membership & Barbara Munyati Cisco Academy 2027 Intake', 'Opportunity',
   'Applications open for CCNA 1–3, Cisco CyberOps Associate, and Data Science with Python at the Department of Computing & Informatics.',
   'View Academic Pathways', '/academics', 'January 31, 2027', 'UCS Academics & Executive Desk', false),
  ('Great UCS Tech Debate I — Call for Student Speakers', 'Debate',
   'Motion: AI Coding Assistants Are Weakening Computer Science Fundamentals in Zambian Universities. Sign up via your Class Rep.',
   'View Debate Schedule', '/academics#clinics', 'February 12, 2027', 'UCS Academics Coordinator', false)
) as v(title, category, summary, action_label, action_url, deadline, published_by, is_pinned)
where not exists (select 1 from public.academic_pulse p where p.title = v.title);

-- 4. SEED UPCOMING STUDY CLINICS & DEBATES
insert into public.study_clinics (title, course_code, kind, event_date, time_slot, venue, host_name, description, rsvp_count)
select * from (values
  ('Tooling Bootcamp 101: Git, GitHub, Linux CLI & Clean Lab Submissions', 'CSC 2000', 'Study Clinic',
   'Wed, 20 Jan 2027', '15:00 – 16:30 CAT', 'CS Lab 1 / Great East Road Campus',
   'UCS Academics Coordinator & 4th-Year Mentors',
   'Practical hands-on session covering SSH keys, Git branching, Linux terminal essentials, and formatting technical lab reports.', 42),
  ('CSC 2111 & CSC 2912 Bottleneck Clinic: Two''s Complement, Cache & Trees', 'CSC 2111', 'Study Clinic',
   'Wed, 27 Jan 2027', '15:00 – 16:30 CAT', 'NSLT / Natural Sciences Wing',
   'UCS Senior Peer Tutors',
   'Worked walkthrough of UNZA''s highest-fail 2nd-year topics: fetch-execute register simulations and binary search tree complexity.', 58),
  ('The Great UCS Tech Debate I: AI Coding Assistants vs CS Fundamentals', null, 'Tech Debate',
   'Fri, 19 Feb 2027', '14:30 – 16:00 CAT', 'New Lecture Theatre (NSLT)',
   'UCS Academics Desk & Faculty Judges',
   'Oxford-style student debate fulfilling UCS Constitution Part 4, Sec 8(iii) with departmental lecturers on the judging panel.', 74),
  ('CSC 3301 & CSC 3712 Deep Dive: Memory Management & PostgreSQL Indexes', 'CSC 3712', 'Exam Bootcamp',
   'Wed, 10 Mar 2027', '15:00 – 17:00 CAT', 'Upper Dining Hall / Lab 2',
   '3rd & 4th Year High Performers',
   'Pre-CA intensive clinic solving real EXPLAIN ANALYZE optimization plans, B+ tree lookups, and lexical vs dynamic scoping.', 63)
) as v(title, course_code, kind, event_date, time_slot, venue, host_name, description, rsvp_count)
where not exists (select 1 from public.study_clinics c where c.title = v.title);

-- 5. SEED INITIAL STUDENT REQUESTS
insert into public.material_requests (requester_name, computer_number, year_level, course_code, request_type, details, status, upvotes)
select * from (values
  ('Mwansa Banda', '2024018421', 3, 'CSC 3402', 'Missing Past Paper', 'Looking for 2022 and 2023 Deferred/Supplementary Operating Systems papers with Banker''s Algorithm solutions.', 'in_progress', 14),
  ('Natasha Phiri', '2025041290', 2, 'CSC 2202', 'Tutoring Clinic', 'Can we schedule an extra Wednesday clinic on Strong Mathematical Induction and Recurrence Relations before Test 1?', 'open', 21),
  ('Kelvin Sichone', '2023009812', 4, 'CSC 4822', 'Study Notes', 'Need worked LL(1) and SLR(1) parse table construction walkthroughs from last year''s Compiler Construction cohort.', 'open', 9)
) as v(requester_name, computer_number, year_level, course_code, request_type, details, status, upvotes)
where not exists (select 1 from public.material_requests r where r.details = v.details);
