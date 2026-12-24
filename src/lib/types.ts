export type ProgramStream = "CS" | "SE" | "CSE" | "CNIS";

export type YearLevel = 2 | 3 | 4;

export type MaterialCategory =
  | "Past Paper"
  | "Lecture Notes"
  | "Lab Manual"
  | "Marking Scheme"
  | "Cheat Sheet"
  | "Project Report"
  | "Video Lecture";

export type ExamType =
  | "Final Examination"
  | "Mid-Year Exam"
  | "Test 1"
  | "Test 2"
  | "Supplementary Exam"
  | "Deferred Exam"
  | "Lab Assessment"
  | "Coursework";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type UserRole = "student" | "class_rep" | "academics_coordinator" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  computer_number?: string | null;
  year_of_study?: number | null;
  program_stream: ProgramStream;
  role: UserRole;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  year_level: YearLevel;
  term: "Term 1" | "Term 2" | "Full Year";
  streams: ProgramStream[];
  credits: number;
  difficulty: "Foundational" | "Moderate" | "Challenging" | "Capstone";
  description: string;
  prerequisites: string[];
  exam_tips: string[];
  lecturer_note?: string | null;
  library_shelf_code?: string | null;
}

export interface VaultMaterial {
  id: string;
  course_code: string;
  title: string;
  year_level: YearLevel;
  academic_year: string;
  term: "Term 1" | "Term 2" | "Full Year";
  category: MaterialCategory;
  exam_type?: ExamType | null;
  description?: string | null;
  study_preview?: string | null;
  file_url?: string | null;
  storage_path?: string | null;
  external_url?: string | null;
  file_name?: string | null;
  file_size?: string | null;
  file_type?: string | null;
  streams: ProgramStream[];
  uploaded_by?: string | null;
  uploader_name: string;
  status: ApprovalStatus;
  is_verified: boolean;
  downloads: number;
  created_at: string;
}

export interface AcademicPulseItem {
  id: string;
  title: string;
  category: "Challenge" | "Opportunity" | "Clinic" | "Debate" | "Department Notice";
  summary: string;
  action_label?: string | null;
  action_url?: string | null;
  deadline?: string | null;
  published_by: string;
  is_pinned: boolean;
  created_at: string;
}

export interface StudyClinic {
  id: string;
  title: string;
  course_code?: string | null;
  kind: "Study Clinic" | "Tech Debate" | "Coding Cup" | "Exam Bootcamp" | "Industry Seminar";
  event_date: string;
  time_slot: string;
  venue: string;
  host_name: string;
  description: string;
  rsvp_count: number;
  created_at: string;
}

export interface MaterialRequest {
  id: string;
  requester_name: string;
  computer_number?: string | null;
  year_level: YearLevel;
  course_code: string;
  request_type: "Missing Past Paper" | "Study Notes" | "Tutoring Clinic" | "Library Copy" | "Academic Issue";
  details: string;
  status: "open" | "in_progress" | "resolved";
  upvotes: number;
  created_at: string;
}

export const STREAM_LABELS: Record<ProgramStream, { short: string; full: string }> = {
  CS: { short: "CS", full: "Bachelor of Computer Science" },
  SE: { short: "SE", full: "Bachelor of Software Engineering" },
  CSE: { short: "CSE", full: "Computer Systems Engineering" },
  CNIS: { short: "CNIS", full: "Computer Networks & InfoSec" },
};
