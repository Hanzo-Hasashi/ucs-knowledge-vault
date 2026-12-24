"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./supabase/client";
import {
  SEED_CLINICS,
  SEED_COURSES,
  SEED_MATERIALS,
  SEED_PULSE,
  SEED_REQUESTS,
} from "./vault-data";
import type {
  AcademicPulseItem,
  ApprovalStatus,
  Course,
  ExamType,
  MaterialCategory,
  MaterialRequest,
  ProgramStream,
  StudyClinic,
  UserProfile,
  VaultMaterial,
  YearLevel,
} from "./types";

const LOCAL_KEYS = {
  materials: "ucs_vault_materials_v1",
  courses: "ucs_vault_courses_v1",
  pulse: "ucs_vault_pulse_v1",
  clinics: "ucs_vault_clinics_v1",
  requests: "ucs_vault_requests_v1",
  bookmarks: "ucs_vault_bookmarks_v1",
  rsvps: "ucs_vault_rsvps_v1",
  demoUser: "ucs_vault_demo_user_v1",
};

export interface SubmitMaterialInput {
  course_code: string;
  title: string;
  year_level: YearLevel;
  academic_year: string;
  term: "Term 1" | "Term 2" | "Full Year";
  category: MaterialCategory;
  exam_type?: ExamType | null;
  description?: string;
  study_preview?: string;
  external_url?: string;
  file?: File | null;
  streams: ProgramStream[];
  uploader_name: string;
  autoApprove?: boolean;
}

export interface SubmitRequestInput {
  requester_name: string;
  computer_number?: string;
  year_level: YearLevel;
  course_code: string;
  request_type: MaterialRequest["request_type"];
  details: string;
}

export interface SubmitPulseInput {
  title: string;
  category: AcademicPulseItem["category"];
  summary: string;
  action_label?: string;
  action_url?: string;
  deadline?: string;
  is_pinned?: boolean;
}

export interface SubmitClinicInput {
  title: string;
  course_code?: string;
  kind: StudyClinic["kind"];
  event_date: string;
  time_slot: string;
  venue: string;
  host_name: string;
  description: string;
}

export interface SubmitCourseInput {
  code: string;
  title: string;
  year_level: YearLevel;
  term: "Term 1" | "Term 2" | "Full Year";
  streams: ProgramStream[];
  credits: number;
  difficulty: Course["difficulty"];
  description: string;
  prerequisites: string[];
  exam_tips: string[];
  lecturer_note?: string;
  library_shelf_code?: string;
}

interface VaultContextValue {
  mode: "supabase" | "demo";
  loading: boolean;
  user: UserProfile | null;
  isCoordinator: boolean;
  courses: Course[];
  materials: VaultMaterial[];
  pulse: AcademicPulseItem[];
  clinics: StudyClinic[];
  requests: MaterialRequest[];
  bookmarks: string[];
  rsvps: string[];
  toggleBookmark: (materialId: string) => Promise<void>;
  recordDownload: (material: VaultMaterial) => Promise<void>;
  rsvpClinic: (clinicId: string) => Promise<void>;
  submitMaterial: (input: SubmitMaterialInput) => Promise<{ ok: boolean; error?: string; material?: VaultMaterial }>;
  moderateMaterial: (materialId: string, status: ApprovalStatus) => Promise<void>;
  deleteMaterial: (materialId: string) => Promise<void>;
  submitRequest: (input: SubmitRequestInput) => Promise<{ ok: boolean; error?: string }>;
  updateRequestStatus: (requestId: string, status: MaterialRequest["status"]) => Promise<void>;
  upvoteRequest: (requestId: string) => Promise<void>;
  publishPulse: (input: SubmitPulseInput) => Promise<{ ok: boolean; error?: string }>;
  deletePulse: (pulseId: string) => Promise<void>;
  scheduleClinic: (input: SubmitClinicInput) => Promise<{ ok: boolean; error?: string }>;
  addCourse: (input: SubmitCourseInput) => Promise<{ ok: boolean; error?: string }>;
  signInWithPassword: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUpStudent: (payload: {
    email: string;
    password: string;
    fullName: string;
    computerNumber: string;
    yearOfStudy: number;
    programStream: ProgramStream;
  }) => Promise<{ ok: boolean; error?: string; message?: string }>;
  signInDemoCoordinator: () => void;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const liveSupabase = isSupabaseConfigured();
  const mode: "supabase" | "demo" = liveSupabase ? "supabase" : "demo";

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [materials, setMaterials] = useState<VaultMaterial[]>(SEED_MATERIALS);
  const [pulse, setPulse] = useState<AcademicPulseItem[]>(SEED_PULSE);
  const [clinics, setClinics] = useState<StudyClinic[]>(SEED_CLINICS);
  const [requests, setRequests] = useState<MaterialRequest[]>(SEED_REQUESTS);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [rsvps, setRsvps] = useState<string[]>([]);

  const loadFromLocal = useCallback(() => {
    setCourses(readLocal(LOCAL_KEYS.courses, SEED_COURSES));
    setMaterials(readLocal(LOCAL_KEYS.materials, SEED_MATERIALS));
    setPulse(readLocal(LOCAL_KEYS.pulse, SEED_PULSE));
    setClinics(readLocal(LOCAL_KEYS.clinics, SEED_CLINICS));
    setRequests(readLocal(LOCAL_KEYS.requests, SEED_REQUESTS));
    setBookmarks(readLocal(LOCAL_KEYS.bookmarks, []));
    setRsvps(readLocal(LOCAL_KEYS.rsvps, []));
    setUser(readLocal<UserProfile | null>(LOCAL_KEYS.demoUser, null));
    setLoading(false);
  }, []);

  const refreshAll = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      loadFromLocal();
      return;
    }

    setLoading(true);
    try {
      const [
        { data: sessionData },
        { data: coursesData, error: coursesError },
        { data: materialsData, error: materialsError },
        { data: pulseData },
        { data: clinicsData },
        { data: requestsData },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("courses").select("*").order("year_level", { ascending: true }).order("code", { ascending: true }),
        supabase.from("materials").select("*").order("created_at", { ascending: false }),
        supabase.from("academic_pulse").select("*").order("is_pinned", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("study_clinics").select("*").order("created_at", { ascending: false }),
        supabase.from("material_requests").select("*").order("created_at", { ascending: false }),
      ]);

      if (coursesError || materialsError) {
        // Schema not yet initialized on this Supabase project; keep starter catalog visible
        loadFromLocal();
        return;
      }

      if (coursesData && coursesData.length > 0) setCourses(coursesData as Course[]);
      if (materialsData) setMaterials(materialsData as VaultMaterial[]);
      if (pulseData && pulseData.length > 0) setPulse(pulseData as AcademicPulseItem[]);
      if (clinicsData && clinicsData.length > 0) setClinics(clinicsData as StudyClinic[]);
      if (requestsData) setRequests(requestsData as MaterialRequest[]);

      const authUser = sessionData?.user;
      if (authUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();

        if (profile) {
          setUser(profile as UserProfile);
        } else {
          setUser({
            id: authUser.id,
            email: authUser.email ?? "",
            full_name: authUser.user_metadata?.full_name ?? authUser.email ?? "UNZA Student",
            computer_number: authUser.user_metadata?.computer_number ?? null,
            year_of_study: authUser.user_metadata?.year_of_study ?? 2,
            program_stream: (authUser.user_metadata?.program_stream as ProgramStream) ?? "CS",
            role: "student",
          });
        }

        const { data: bookmarkRows } = await supabase
          .from("bookmarks")
          .select("material_id")
          .eq("user_id", authUser.id);
        if (bookmarkRows) {
          setBookmarks(bookmarkRows.map((b: { material_id: string }) => b.material_id));
        }
      } else {
        setUser(null);
        setBookmarks(readLocal(LOCAL_KEYS.bookmarks, []));
      }

      setRsvps(readLocal(LOCAL_KEYS.rsvps, []));
    } catch {
      loadFromLocal();
    } finally {
      setLoading(false);
    }
  }, [loadFromLocal]);

  useEffect(() => {
    void Promise.resolve().then(() => refreshAll());
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshAll();
    });
    return () => subscription.unsubscribe();
  }, [refreshAll]);

  const isCoordinator = useMemo(
    () => user?.role === "academics_coordinator" || user?.role === "admin",
    [user]
  );

  const toggleBookmark = useCallback(
    async (materialId: string) => {
      const exists = bookmarks.includes(materialId);
      const next = exists ? bookmarks.filter((id) => id !== materialId) : [...bookmarks, materialId];
      setBookmarks(next);
      writeLocal(LOCAL_KEYS.bookmarks, next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && user) {
        if (exists) {
          await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("material_id", materialId);
        } else {
          await supabase.from("bookmarks").insert({ user_id: user.id, material_id: materialId });
        }
      }
    },
    [bookmarks, user]
  );

  const recordDownload = useCallback(async (material: VaultMaterial) => {
    setMaterials((prev) => {
      const updated = prev.map((m) =>
        m.id === material.id ? { ...m, downloads: m.downloads + 1 } : m
      );
      if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.materials, updated);
      return updated;
    });

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.rpc("increment_material_downloads", { material_id: material.id });
    }

    // Trigger file download or open external link
    if (material.file_url) {
      const a = document.createElement("a");
      a.href = material.file_url;
      a.download = material.file_name || `${material.course_code.replace(/\s+/g, "_")}.pdf`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (material.external_url) {
      window.open(material.external_url, "_blank", "noopener,noreferrer");
    } else if (material.study_preview) {
      const blob = new Blob(
        [
          `${material.title}\nCourse: ${material.course_code} | ${material.academic_year} (${material.term})\nCategory: ${material.category}\nSource: UNZA Computer Science Society (UCS) Knowledge Vault\n${"=".repeat(72)}\n\n${material.study_preview}\n`,
        ],
        { type: "text/plain;charset=utf-8" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (material.file_name || `${material.course_code}_StudyGuide.txt`).replace(/\.pdf$/i, "_Summary.txt");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, []);

  const rsvpClinic = useCallback(
    async (clinicId: string) => {
      if (rsvps.includes(clinicId)) return;
      const nextRsvps = [...rsvps, clinicId];
      setRsvps(nextRsvps);
      writeLocal(LOCAL_KEYS.rsvps, nextRsvps);

      setClinics((prev) => {
        const updated = prev.map((c) =>
          c.id === clinicId ? { ...c, rsvp_count: c.rsvp_count + 1 } : c
        );
        if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.clinics, updated);
        return updated;
      });

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.rpc("increment_clinic_rsvp", { clinic_id: clinicId });
      }
    },
    [rsvps]
  );

  const submitMaterial = useCallback(
    async (input: SubmitMaterialInput): Promise<{ ok: boolean; error?: string; material?: VaultMaterial }> => {
      const status: ApprovalStatus = input.autoApprove && isCoordinator ? "approved" : "pending";
      const isVerified = status === "approved";
      const supabase = getSupabaseBrowserClient();

      if (supabase) {
        let fileUrl: string | null = null;
        let storagePath: string | null = null;
        const fileName: string | null = input.file ? input.file.name : null;
        const fileSize: string | null = input.file ? formatBytes(input.file.size) : null;
        const fileType: string | null = input.file ? input.file.type : null;

        if (input.file) {
          const safeCourse = input.course_code.replace(/[^a-zA-Z0-9]/g, "_");
          const safeFile = input.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          storagePath = `year-${input.year_level}/${safeCourse}/${Date.now()}_${safeFile}`;
          const { error: uploadError } = await supabase.storage
            .from("vault-files")
            .upload(storagePath, input.file, { cacheControl: "3600", upsert: false });

          if (uploadError) {
            return {
              ok: false,
              error: `File upload failed: ${uploadError.message}. Sign in to upload files to Supabase Storage, or paste a Google Drive / GitHub link instead.`,
            };
          }
          const { data: pubUrl } = supabase.storage.from("vault-files").getPublicUrl(storagePath);
          fileUrl = pubUrl.publicUrl;
        }

        const { data, error } = await supabase
          .from("materials")
          .insert({
            course_code: input.course_code,
            title: input.title,
            year_level: input.year_level,
            academic_year: input.academic_year,
            term: input.term,
            category: input.category,
            exam_type: input.exam_type || null,
            description: input.description || null,
            study_preview: input.study_preview || null,
            file_url: fileUrl,
            storage_path: storagePath,
            external_url: input.external_url || null,
            file_name: fileName,
            file_size: fileSize,
            file_type: fileType,
            streams: input.streams,
            uploaded_by: user?.id ?? null,
            uploader_name: input.uploader_name,
            status,
            is_verified: isVerified,
          })
          .select()
          .single();

        if (error) return { ok: false, error: error.message };
        const created = data as VaultMaterial;
        setMaterials((prev) => [created, ...prev]);
        return { ok: true, material: created };
      }

      // Demo / Local Mode: read small file as Data URL so preview works locally
      let dataUrl: string | null = null;
      if (input.file && input.file.size <= 3 * 1024 * 1024) {
        dataUrl = await new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(input.file!);
        });
      }

      const newMat: VaultMaterial = {
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        course_code: input.course_code,
        title: input.title,
        year_level: input.year_level,
        academic_year: input.academic_year,
        term: input.term,
        category: input.category,
        exam_type: input.exam_type || null,
        description: input.description || null,
        study_preview: input.study_preview || null,
        file_url: dataUrl,
        storage_path: null,
        external_url: input.external_url || null,
        file_name: input.file ? input.file.name : `${input.course_code.replace(/\s+/g, "")}_${input.academic_year.replace("/", "_")}.pdf`,
        file_size: input.file ? formatBytes(input.file.size) : input.external_url ? "External Link" : "Study Note",
        file_type: input.file?.type || "application/pdf",
        streams: input.streams,
        uploaded_by: user?.id ?? null,
        uploader_name: input.uploader_name,
        status,
        is_verified: isVerified,
        downloads: 0,
        created_at: new Date().toISOString(),
      };

      setMaterials((prev) => {
        const updated = [newMat, ...prev];
        writeLocal(LOCAL_KEYS.materials, updated);
        return updated;
      });

      return { ok: true, material: newMat };
    },
    [isCoordinator, user]
  );

  const moderateMaterial = useCallback(async (materialId: string, status: ApprovalStatus) => {
    const isVerified = status === "approved";
    setMaterials((prev) => {
      const updated = prev.map((m) =>
        m.id === materialId ? { ...m, status, is_verified: isVerified } : m
      );
      if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.materials, updated);
      return updated;
    });

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase
        .from("materials")
        .update({ status, is_verified: isVerified })
        .eq("id", materialId);
    }
  }, []);

  const deleteMaterial = useCallback(async (materialId: string) => {
    const target = materials.find((m) => m.id === materialId);
    setMaterials((prev) => {
      const updated = prev.filter((m) => m.id !== materialId);
      if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.materials, updated);
      return updated;
    });

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      if (target?.storage_path) {
        await supabase.storage.from("vault-files").remove([target.storage_path]);
      }
      await supabase.from("materials").delete().eq("id", materialId);
    }
  }, [materials]);

  const submitRequest = useCallback(async (input: SubmitRequestInput) => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("material_requests")
        .insert({
          requester_name: input.requester_name,
          computer_number: input.computer_number || null,
          year_level: input.year_level,
          course_code: input.course_code,
          request_type: input.request_type,
          details: input.details,
          status: "open",
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      setRequests((prev) => [data as MaterialRequest, ...prev]);
      return { ok: true };
    }

    const newReq: MaterialRequest = {
      id: `req-${Date.now()}`,
      requester_name: input.requester_name,
      computer_number: input.computer_number || null,
      year_level: input.year_level,
      course_code: input.course_code,
      request_type: input.request_type,
      details: input.details,
      status: "open",
      upvotes: 1,
      created_at: new Date().toISOString(),
    };
    setRequests((prev) => {
      const updated = [newReq, ...prev];
      writeLocal(LOCAL_KEYS.requests, updated);
      return updated;
    });
    return { ok: true };
  }, []);

  const updateRequestStatus = useCallback(async (requestId: string, status: MaterialRequest["status"]) => {
    setRequests((prev) => {
      const updated = prev.map((r) => (r.id === requestId ? { ...r, status } : r));
      if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.requests, updated);
      return updated;
    });

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.from("material_requests").update({ status }).eq("id", requestId);
    }
  }, []);

  const upvoteRequest = useCallback(async (requestId: string) => {
    setRequests((prev) => {
      const updated = prev.map((r) => (r.id === requestId ? { ...r, upvotes: r.upvotes + 1 } : r));
      if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.requests, updated);
      return updated;
    });
  }, []);

  const publishPulse = useCallback(
    async (input: SubmitPulseInput) => {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("academic_pulse")
          .insert({
            title: input.title,
            category: input.category,
            summary: input.summary,
            action_label: input.action_label || null,
            action_url: input.action_url || null,
            deadline: input.deadline || null,
            published_by: user?.full_name || "UCS Academics Coordinator",
            is_pinned: Boolean(input.is_pinned),
          })
          .select()
          .single();
        if (error) return { ok: false, error: error.message };
        setPulse((prev) => [data as AcademicPulseItem, ...prev]);
        return { ok: true };
      }

      const item: AcademicPulseItem = {
        id: `pulse-${Date.now()}`,
        title: input.title,
        category: input.category,
        summary: input.summary,
        action_label: input.action_label || null,
        action_url: input.action_url || null,
        deadline: input.deadline || null,
        published_by: user?.full_name || "UCS Academics Coordinator",
        is_pinned: Boolean(input.is_pinned),
        created_at: new Date().toISOString(),
      };
      setPulse((prev) => {
        const updated = [item, ...prev];
        writeLocal(LOCAL_KEYS.pulse, updated);
        return updated;
      });
      return { ok: true };
    },
    [user]
  );

  const deletePulse = useCallback(async (pulseId: string) => {
    setPulse((prev) => {
      const updated = prev.filter((p) => p.id !== pulseId);
      if (!isSupabaseConfigured()) writeLocal(LOCAL_KEYS.pulse, updated);
      return updated;
    });
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.from("academic_pulse").delete().eq("id", pulseId);
    }
  }, []);

  const scheduleClinic = useCallback(async (input: SubmitClinicInput) => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("study_clinics")
        .insert({
          title: input.title,
          course_code: input.course_code || null,
          kind: input.kind,
          event_date: input.event_date,
          time_slot: input.time_slot,
          venue: input.venue,
          host_name: input.host_name,
          description: input.description,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      setClinics((prev) => [data as StudyClinic, ...prev]);
      return { ok: true };
    }

    const clinic: StudyClinic = {
      id: `clinic-${Date.now()}`,
      title: input.title,
      course_code: input.course_code || null,
      kind: input.kind,
      event_date: input.event_date,
      time_slot: input.time_slot,
      venue: input.venue,
      host_name: input.host_name,
      description: input.description,
      rsvp_count: 1,
      created_at: new Date().toISOString(),
    };
    setClinics((prev) => {
      const updated = [clinic, ...prev];
      writeLocal(LOCAL_KEYS.clinics, updated);
      return updated;
    });
    return { ok: true };
  }, []);

  const addCourse = useCallback(async (input: SubmitCourseInput) => {
    const normalizedCode = input.code.trim().toUpperCase();
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("courses")
        .insert({
          code: normalizedCode,
          title: input.title,
          year_level: input.year_level,
          term: input.term,
          streams: input.streams,
          credits: input.credits,
          difficulty: input.difficulty,
          description: input.description,
          prerequisites: input.prerequisites,
          exam_tips: input.exam_tips,
          lecturer_note: input.lecturer_note || null,
          library_shelf_code: input.library_shelf_code || null,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      setCourses((prev) => [...prev, data as Course]);
      return { ok: true };
    }

    const newCourse: Course = {
      id: `c-${Date.now()}`,
      code: normalizedCode,
      title: input.title,
      year_level: input.year_level,
      term: input.term,
      streams: input.streams,
      credits: input.credits,
      difficulty: input.difficulty,
      description: input.description,
      prerequisites: input.prerequisites,
      exam_tips: input.exam_tips,
      lecturer_note: input.lecturer_note || null,
      library_shelf_code: input.library_shelf_code || null,
    };
    setCourses((prev) => {
      const updated = [...prev, newCourse];
      writeLocal(LOCAL_KEYS.courses, updated);
      return updated;
    });
    return { ok: true };
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      const demo: UserProfile = {
        id: "demo-student",
        email,
        full_name: email.split("@")[0].replace(/[._]/g, " "),
        computer_number: "2024012345",
        year_of_study: 3,
        program_stream: "CS",
        role: email.toLowerCase().includes("coord") || email.toLowerCase().includes("admin")
          ? "academics_coordinator"
          : "student",
      };
      setUser(demo);
      writeLocal(LOCAL_KEYS.demoUser, demo);
      return { ok: true };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    await refreshAll();
    return { ok: true };
  }, [refreshAll]);

  const signUpStudent = useCallback(
    async (payload: {
      email: string;
      password: string;
      fullName: string;
      computerNumber: string;
      yearOfStudy: number;
      programStream: ProgramStream;
    }) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        const demo: UserProfile = {
          id: `demo-${Date.now()}`,
          email: payload.email,
          full_name: payload.fullName,
          computer_number: payload.computerNumber,
          year_of_study: payload.yearOfStudy,
          program_stream: payload.programStream,
          role: "student",
        };
        setUser(demo);
        writeLocal(LOCAL_KEYS.demoUser, demo);
        return { ok: true, message: "Signed in locally (Demo Mode)." };
      }

      const { error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName,
            computer_number: payload.computerNumber,
            year_of_study: payload.yearOfStudy,
            program_stream: payload.programStream,
          },
        },
      });
      if (error) return { ok: false, error: error.message };
      return {
        ok: true,
        message: "Account created! Check your UNZA/personal email to confirm your account, then sign in.",
      };
    },
    []
  );

  const signInDemoCoordinator = useCallback(() => {
    const coordinator: UserProfile = {
      id: "demo-coordinator",
      email: "academics@ucs.unza.zm",
      full_name: "UCS Academics Coordinator",
      computer_number: "2023000001",
      year_of_study: 3,
      program_stream: "CS",
      role: "academics_coordinator",
    };
    setUser(coordinator);
    writeLocal(LOCAL_KEYS.demoUser, coordinator);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(LOCAL_KEYS.demoUser);
    }
  }, []);

  const value = useMemo<VaultContextValue>(
    () => ({
      mode,
      loading,
      user,
      isCoordinator,
      courses,
      materials,
      pulse,
      clinics,
      requests,
      bookmarks,
      rsvps,
      toggleBookmark,
      recordDownload,
      rsvpClinic,
      submitMaterial,
      moderateMaterial,
      deleteMaterial,
      submitRequest,
      updateRequestStatus,
      upvoteRequest,
      publishPulse,
      deletePulse,
      scheduleClinic,
      addCourse,
      signInWithPassword,
      signUpStudent,
      signInDemoCoordinator,
      signOut,
      refreshAll,
    }),
    [
      mode,
      loading,
      user,
      isCoordinator,
      courses,
      materials,
      pulse,
      clinics,
      requests,
      bookmarks,
      rsvps,
      toggleBookmark,
      recordDownload,
      rsvpClinic,
      submitMaterial,
      moderateMaterial,
      deleteMaterial,
      submitRequest,
      updateRequestStatus,
      upvoteRequest,
      publishPulse,
      deletePulse,
      scheduleClinic,
      addCourse,
      signInWithPassword,
      signUpStudent,
      signInDemoCoordinator,
      signOut,
      refreshAll,
    ]
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within VaultProvider");
  return ctx;
}
