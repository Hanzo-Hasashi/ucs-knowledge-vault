# UCS Knowledge Vault

Official digital academic archive for **The University of Zambia Computer Science Society (UCS)** — Department of Computing & Informatics (School of Natural and Applied Sciences, Great East Road Campus).

Built in alignment with **Part Four, Section 8** of the *2025 Revised UCS Constitution* to preserve society academic materials alongside the Computer Science Department Library, coordinate Class Reps across every year and stream, and power weekly Study Clinics and Tech Debates.

## What's Inside

- **Year 2, 3 & 4 Vault Explorer (`/`)**: Multi-facet filtering by academic year (`Y2`, `Y3`, `Y4`), degree stream (`CS`, `SE`, `CSE`, `CNIS`), resource type (`Past Paper`, `Lecture Notes`, `Lab Manual`, `Marking Scheme`, `Cheat Sheet`, `Project Report`, `Video Lecture`), instant `/` keyboard search, and inline PDF/study-guide preview modal.
- **UNZA Curriculum Directory & Course Hubs (`/courses`, `/courses/[code]`)**: Pre-seeded with 19 authentic UNZA Computing & Informatics courses (`CSC 2000`–`CSC 4822`), CS Department Library shelf codes, prerequisites, and senior exam tips.
- **Academics Hub (`/academics`)**:
  - **UNZA CA-to-Exam Target Calculator** (40/60, 50/50, 30/70 weights) & **5.0 Semester GPA Estimator**
  - **Weekly Academic Pulse** (Monday coding/CTF challenges, internships, ICTAZ & Cisco Academy opportunities)
  - **Wednesday Study Clinics & Friday Tech Debates** schedule with live RSVP
  - **Class Rep & Student Request Desk** for missing past papers, tutoring clinics, and academic escalations
- **Community Contribution Portal (`/contribute`)**: Direct file upload (up to 25 MB to Supabase Storage bucket `vault-files`) or Google Drive / GitHub / YouTube link submission with Coordinator moderation queue.
- **Academics Coordinator Studio (`/coordinator`)**: Protected by Supabase Auth + Row-Level Security (`academics_coordinator` role). Approve/reject student uploads, publish Academic Pulse drops, schedule Clinics/Debates, resolve Class Rep requests, add new courses, and monitor live Vault Coverage KPIs.
- **UCS Brand System**: Faithful to official UCS brand colors (`#2C8992` Teal, `#FF9000` Orange, `#F4F2EF` Archival Off-White, `#454B4C` Slate), official UCS logo, and `Josefin Sans` + `Poppins` + `Fira Code` typography with Light & Dark themes.

---

## 5-Minute Launch Guide (Supabase + Vercel)

### 1. Set Up Supabase (Free Tier)
1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - This creates all tables (`profiles`, `courses`, `materials`, `bookmarks`, `academic_pulse`, `study_clinics`, `material_requests`), Row Level Security policies, RPC counters, and the public `vault-files` storage bucket.
3. Open a second SQL query, paste [`supabase/seed.sql`](./supabase/seed.sql), and click **Run** to populate all 19 UNZA Year 2–4 courses and initial pulse/clinic entries.
4. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Deploy to Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import `Hanzo-Hasashi/ucs-knowledge-vault`.
2. Add the two environment variables under **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Click **Deploy**.

### 3. Promote Yourself to Academics Coordinator
1. Visit your deployed site → `/auth` → **Student Sign Up** with your email and UNZA computer number.
2. Confirm your email (or disable email confirmation temporarily in Supabase Auth → Providers → Email for instant testing).
3. In **Supabase SQL Editor**, run:
   ```sql
   UPDATE public.profiles
   SET role = 'academics_coordinator'
   WHERE email = 'your-email@cs.unza.zm';
   ```
4. Refresh `/coordinator` — you now have full Academics Coordinator Studio permissions!

---

## Local Development

```bash
cp .env.example .env.local
# Add your Supabase URL and Anon Key (optional — runs in full Demo Mode without keys!)
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
