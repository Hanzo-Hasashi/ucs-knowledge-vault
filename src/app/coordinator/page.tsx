"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookPlus,
  CalendarPlus,
  CheckCircle2,
  Database,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { useVault } from "@/lib/vault-store";
import type { AcademicPulseItem, Course, ProgramStream, StudyClinic, YearLevel } from "@/lib/types";

export default function CoordinatorStudioPage() {
  const {
    mode,
    user,
    isCoordinator,
    courses,
    materials,
    pulse,
    clinics,
    requests,
    moderateMaterial,
    deleteMaterial,
    updateRequestStatus,
    publishPulse,
    deletePulse,
    scheduleClinic,
    addCourse,
    signInDemoCoordinator,
  } = useVault();

  const [tab, setTab] = useState<"moderation" | "pulse" | "clinics" | "courses">("moderation");

  // Pulse form
  const [pulseTitle, setPulseTitle] = useState("");
  const [pulseCat, setPulseCat] = useState<AcademicPulseItem["category"]>("Challenge");
  const [pulseSummary, setPulseSummary] = useState("");
  const [pulseDeadline, setPulseDeadline] = useState("");
  const [pulseActionLabel, setPulseActionLabel] = useState("");
  const [pulseActionUrl, setPulseActionUrl] = useState("");
  const [pulseFeedback, setPulseFeedback] = useState<string | null>(null);

  // Clinic form
  const [clinicTitle, setClinicTitle] = useState("");
  const [clinicCourse, setClinicCourse] = useState("");
  const [clinicKind, setClinicKind] = useState<StudyClinic["kind"]>("Study Clinic");
  const [clinicDate, setClinicDate] = useState("");
  const [clinicTime, setClinicTime] = useState("15:00 – 16:30 CAT");
  const [clinicVenue, setClinicVenue] = useState("CS Lab 1 / Great East Road Campus");
  const [clinicHost, setClinicHost] = useState("UCS Academics Coordinator");
  const [clinicDesc, setClinicDesc] = useState("");
  const [clinicFeedback, setClinicFeedback] = useState<string | null>(null);

  // Add course form
  const [cCode, setCCode] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cYear, setCYear] = useState<YearLevel>(2);
  const [cTerm, setCTerm] = useState<"Term 1" | "Term 2" | "Full Year">("Term 1");
  const [cCredits, setCCredits] = useState(15);
  const [cDiff, setCDiff] = useState<Course["difficulty"]>("Moderate");
  const [cShelf, setCShelf] = useState("CS-LIB-Y2-C1");
  const [cDesc, setCDesc] = useState("");
  const [cStreams, setCStreams] = useState<ProgramStream[]>(["CS", "SE"]);
  const [courseFeedback, setCourseFeedback] = useState<string | null>(null);

  const pendingMaterials = useMemo(
    () => materials.filter((m) => m.status === "pending"),
    [materials]
  );
  const approvedMaterials = useMemo(
    () => materials.filter((m) => m.status === "approved"),
    [materials]
  );
  const coveredCoursesCount = useMemo(() => {
    const codes = new Set(approvedMaterials.map((m) => m.course_code));
    return courses.filter((c) => codes.has(c.code)).length;
  }, [courses, approvedMaterials]);

  const coveragePct =
    courses.length > 0 ? Math.round((coveredCoursesCount / courses.length) * 100) : 0;

  const openRequestsCount = requests.filter((r) => r.status !== "resolved").length;

  const handlePublishPulse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pulseTitle.trim() || !pulseSummary.trim()) return;
    const res = await publishPulse({
      title: pulseTitle.trim(),
      category: pulseCat,
      summary: pulseSummary.trim(),
      deadline: pulseDeadline.trim() || undefined,
      action_label: pulseActionLabel.trim() || undefined,
      action_url: pulseActionUrl.trim() || undefined,
    });
    if (res.ok) {
      setPulseTitle("");
      setPulseSummary("");
      setPulseDeadline("");
      setPulseActionLabel("");
      setPulseActionUrl("");
      setPulseFeedback("Published to the Weekly Academic Pulse feed!");
    } else {
      setPulseFeedback(res.error || "Failed to publish.");
    }
  };

  const handleScheduleClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicTitle.trim() || !clinicDate.trim() || !clinicDesc.trim()) return;
    const res = await scheduleClinic({
      title: clinicTitle.trim(),
      course_code: clinicCourse.trim() || undefined,
      kind: clinicKind,
      event_date: clinicDate.trim(),
      time_slot: clinicTime.trim(),
      venue: clinicVenue.trim(),
      host_name: clinicHost.trim(),
      description: clinicDesc.trim(),
    });
    if (res.ok) {
      setClinicTitle("");
      setClinicCourse("");
      setClinicDate("");
      setClinicDesc("");
      setClinicFeedback("Academic session scheduled and live on the Academics Hub!");
    } else {
      setClinicFeedback(res.error || "Failed to schedule.");
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim() || !cTitle.trim() || !cDesc.trim()) return;
    const res = await addCourse({
      code: cCode.trim().toUpperCase(),
      title: cTitle.trim(),
      year_level: cYear,
      term: cTerm,
      streams: cStreams,
      credits: cCredits,
      difficulty: cDiff,
      description: cDesc.trim(),
      prerequisites: [],
      exam_tips: ["Attend Wednesday UCS Study Clinics and practice past UNZA papers early."],
      library_shelf_code: cShelf.trim() || undefined,
    });
    if (res.ok) {
      setCCode("");
      setCTitle("");
      setCDesc("");
      setCourseFeedback("Course added to the UNZA Curriculum Directory!");
    } else {
      setCourseFeedback(res.error || "Failed to add course.");
    }
  };

  // Access Gate
  if (!isCoordinator) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 680 }}>
          <div className="surface stack-md" style={{ padding: 32 }}>
            <div className="flex-row" style={{ color: "var(--ucs-teal)" }}>
              <ShieldAlert size={22} />
              <span className="section-kicker" style={{ margin: 0 }}>
                Restricted Governance Workspace
              </span>
            </div>
            <h1 style={{ fontSize: "1.8rem" }}>Academics Coordinator Studio</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
              This control room allows the UCS Academics Coordinator to approve student-uploaded
              past papers, publish Monday Academic Pulse announcements, schedule Wednesday Study
              Clinics and Friday Tech Debates, and manage the UNZA course directory.
            </p>

            {mode === "demo" ? (
              <div
                style={{
                  padding: 18,
                  borderRadius: "var(--radius-md)",
                  background: "var(--ucs-teal-tint)",
                  border: "1px solid var(--ucs-teal-border)",
                }}
                className="stack-sm"
              >
                <div className="flex-row" style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                  <Database size={16} color="var(--ucs-teal)" />
                  <span>Preview Mode Active (Supabase Not Yet Connected)</span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                  Test the full Coordinator Studio right now in Demo Mode, or connect your
                  Supabase project on Vercel to enforce real PostgreSQL Row-Level Security.
                </p>
                <div style={{ marginTop: 6 }}>
                  <button
                    id="demo-coordinator-signin-btn"
                    type="button"
                    className="btn btn-primary"
                    onClick={signInDemoCoordinator}
                  >
                    <ShieldCheck size={16} />
                    <span>Enter Coordinator Studio (Demo Mode)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="stack-sm">
                <p className="muted-text">
                  {user
                    ? `Signed in as ${user.email} (Role: ${user.role}). To unlock Coordinator rights on Supabase, run:`
                    : "Sign in with your Coordinator account on Supabase to access this studio."}
                </p>
                {user && (
                  <pre className="reader-paper" style={{ padding: 14 }}>
                    {`UPDATE public.profiles\nSET role = 'academics_coordinator'\nWHERE email = '${user.email}';`}
                  </pre>
                )}
                <div style={{ marginTop: 8 }}>
                  <Link href="/auth" className="btn btn-primary btn-sm">
                    Go to Sign In
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container stack-lg">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-kicker">
              UCS Constitution Part 4, Section 8 · {mode === "supabase" ? "Live Supabase" : "Local Preview Mode"}
            </div>
            <h1 className="section-title" style={{ fontSize: "clamp(1.85rem, 3vw, 2.4rem)" }}>
              Academics Coordinator Studio
            </h1>
            <p className="muted-text" style={{ marginTop: 6 }}>
              Signed in as <strong>{user?.full_name}</strong> ({user?.email}). Manage vault quality,
              weekly pulse drops, study clinics, and student escalations.
            </p>
          </div>
          <Link href="/contribute" className="btn btn-primary btn-sm">
            <Upload size={14} />
            <span>Upload Verified Material</span>
          </Link>
        </div>

        {/* Live 1-Year Impact KPI Scorecard */}
        <div className="stats-strip" style={{ marginTop: 0 }}>
          <div className="stat-tile">
            <div className="stat-value" style={{ color: "var(--ucs-teal)" }}>
              {coveragePct}%
            </div>
            <div className="stat-label">
              Vault Course Coverage ({coveredCoursesCount}/{courses.length})
            </div>
          </div>
          <div className="stat-tile">
            <div
              className="stat-value"
              style={{ color: pendingMaterials.length > 0 ? "var(--ucs-orange-deep)" : "var(--status-success)" }}
            >
              {pendingMaterials.length}
            </div>
            <div className="stat-label">Pending Student Uploads</div>
          </div>
          <div className="stat-tile">
            <div className="stat-value">{openRequestsCount}</div>
            <div className="stat-label">Open Class Rep Requests</div>
          </div>
          <div className="stat-tile">
            <div className="stat-value">{clinics.length}</div>
            <div className="stat-label">Scheduled Clinics &amp; Debates</div>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="tabs-row" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`tab-btn ${tab === "moderation" ? "active" : ""}`}
            onClick={() => setTab("moderation")}
          >
            <ShieldCheck size={15} />
            <span>Moderation &amp; Requests ({pendingMaterials.length + openRequestsCount})</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "pulse" ? "active" : ""}`}
            onClick={() => setTab("pulse")}
          >
            <Megaphone size={15} />
            <span>Weekly Academic Pulse</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "clinics" ? "active" : ""}`}
            onClick={() => setTab("clinics")}
          >
            <CalendarPlus size={15} />
            <span>Clinics &amp; Debates</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "courses" ? "active" : ""}`}
            onClick={() => setTab("courses")}
          >
            <BookPlus size={15} />
            <span>Add Course ({courses.length})</span>
          </button>
        </div>

        {/* TAB 1: MODERATION QUEUE & STUDENT REQUESTS */}
        {tab === "moderation" && (
          <div className="two-col-grid">
            <div className="surface stack-md" style={{ padding: 24 }}>
              <div className="flex-between">
                <h2 style={{ fontSize: "1.25rem" }}>Pending Material Approvals</h2>
                <span className="badge badge-pending font-mono">{pendingMaterials.length} pending</span>
              </div>

              {pendingMaterials.length === 0 ? (
                <div className="empty-box" style={{ padding: 32 }}>
                  <p className="muted-text">All student uploads have been reviewed. Zero backlog!</p>
                </div>
              ) : (
                <div className="stack-md">
                  {pendingMaterials.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: 16,
                        borderRadius: "var(--radius-md)",
                        background: "var(--bg-surface-subtle)",
                        border: "1px solid var(--border-hairline)",
                      }}
                      className="stack-sm"
                    >
                      <div className="flex-row flex-wrap">
                        <span className="badge badge-code">{item.course_code}</span>
                        <span className="badge badge-orange">{item.category}</span>
                        <span className="badge badge-neutral">Y{item.year_level}</span>
                      </div>
                      <strong style={{ fontSize: "0.95rem" }}>{item.title}</strong>
                      <p className="muted-text" style={{ fontSize: "0.8rem" }}>
                        Uploaded by {item.uploader_name} · {item.academic_year}
                      </p>
                      <div className="flex-row" style={{ marginTop: 4 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => moderateMaterial(item.id, "approved")}
                        >
                          <CheckCircle2 size={14} />
                          <span>Approve &amp; Verify</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => moderateMaterial(item.id, "rejected")}
                        >
                          <XCircle size={14} />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Live Vault Cleanup */}
              <div style={{ paddingTop: 12, borderTop: "1px solid var(--border-hairline)" }}>
                <h3 style={{ fontSize: "1rem", marginBottom: 10 }}>
                  Live Approved Vault ({approvedMaterials.length})
                </h3>
                <div className="stack-sm" style={{ maxHeight: 280, overflowY: "auto" }}>
                  {approvedMaterials.map((m) => (
                    <div
                      key={m.id}
                      className="flex-between"
                      style={{
                        padding: "9px 12px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--bg-surface-subtle)",
                        fontSize: "0.8rem",
                      }}
                    >
                      <div style={{ minWidth: 0, overflow: "hidden" }}>
                        <strong className="font-mono" style={{ color: "var(--ucs-teal)", marginRight: 8 }}>
                          {m.course_code}
                        </strong>
                        <span>{m.title}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ width: 28, height: 28 }}
                        onClick={() => deleteMaterial(m.id)}
                        title="Delete material"
                      >
                        <Trash2 size={13} color="var(--status-danger)" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Student / Class Rep Requests Queue */}
            <div className="surface stack-md" style={{ padding: 24 }}>
              <div className="flex-between">
                <h2 style={{ fontSize: "1.25rem" }}>Student &amp; Class Rep Requests</h2>
                <span className="badge badge-neutral font-mono">{requests.length} total</span>
              </div>

              <div className="stack-md">
                {requests.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      padding: 16,
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-surface-subtle)",
                      border: "1px solid var(--border-hairline)",
                    }}
                    className="stack-sm"
                  >
                    <div className="flex-between">
                      <div className="flex-row flex-wrap">
                        <span className="badge badge-code">{r.course_code}</span>
                        <span className="badge badge-orange">{r.request_type}</span>
                      </div>
                      <span className="font-mono muted-text" style={{ fontSize: "0.74rem" }}>
                        {r.upvotes} upvotes
                      </span>
                    </div>
                    <p style={{ fontSize: "0.86rem" }}>{r.details}</p>
                    <div className="flex-between flex-wrap">
                      <span className="muted-text" style={{ fontSize: "0.75rem" }}>
                        {r.requester_name} (Y{r.year_level})
                      </span>
                      <select
                        className="select-control"
                        style={{ width: "auto", padding: "6px 10px", fontSize: "0.78rem" }}
                        value={r.status}
                        onChange={(e) =>
                          updateRequestStatus(r.id, e.target.value as typeof r.status)
                        }
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WEEKLY ACADEMIC PULSE */}
        {tab === "pulse" && (
          <div className="two-col-grid">
            <form onSubmit={handlePublishPulse} className="surface stack-md" style={{ padding: 24 }}>
              <h2 style={{ fontSize: "1.25rem" }}>Publish Monday Academic Pulse</h2>
              <div>
                <label className="field-label" htmlFor="p-title">Headline</label>
                <input
                  id="p-title"
                  type="text"
                  required
                  className="field-input"
                  placeholder="e.g. Weekly Challenge #02: Build a Mini SQL Query Parser"
                  value={pulseTitle}
                  onChange={(e) => setPulseTitle(e.target.value)}
                />
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="p-cat">Category</label>
                  <select
                    id="p-cat"
                    className="select-control"
                    value={pulseCat}
                    onChange={(e) =>
                      setPulseCat(e.target.value as AcademicPulseItem["category"])
                    }
                  >
                    <option value="Challenge">Challenge</option>
                    <option value="Opportunity">Opportunity</option>
                    <option value="Clinic">Clinic</option>
                    <option value="Debate">Debate</option>
                    <option value="Department Notice">Department Notice</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="p-dead">Deadline / Date</label>
                  <input
                    id="p-dead"
                    type="text"
                    className="field-input"
                    placeholder="e.g. Friday 17:00 CAT"
                    value={pulseDeadline}
                    onChange={(e) => setPulseDeadline(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="p-sum">Summary</label>
                <textarea
                  id="p-sum"
                  required
                  className="field-textarea"
                  value={pulseSummary}
                  onChange={(e) => setPulseSummary(e.target.value)}
                />
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="p-al">Action Label (Optional)</label>
                  <input
                    id="p-al"
                    type="text"
                    className="field-input"
                    placeholder="e.g. Apply Now"
                    value={pulseActionLabel}
                    onChange={(e) => setPulseActionLabel(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="p-au">Action Link (Optional)</label>
                  <input
                    id="p-au"
                    type="text"
                    className="field-input"
                    placeholder="/academics or https://..."
                    value={pulseActionUrl}
                    onChange={(e) => setPulseActionUrl(e.target.value)}
                  />
                </div>
              </div>
              {pulseFeedback && <div className="notice-banner">{pulseFeedback}</div>}
              <button type="submit" className="btn btn-primary">Publish Pulse Drop</button>
            </form>

            <div className="surface stack-md" style={{ padding: 24 }}>
              <h2 style={{ fontSize: "1.25rem" }}>Live Pulse Drops ({pulse.length})</h2>
              {pulse.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: 14,
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface-subtle)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 4 }}>
                    <span className="badge badge-orange">{item.category}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 28, height: 28 }}
                      onClick={() => deletePulse(item.id)}
                      title="Delete pulse drop"
                    >
                      <Trash2 size={13} color="var(--status-danger)" />
                    </button>
                  </div>
                  <strong style={{ fontSize: "0.92rem" }}>{item.title}</strong>
                  <p className="muted-text" style={{ fontSize: "0.8rem", marginTop: 4 }}>
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SCHEDULE STUDY CLINICS & DEBATES */}
        {tab === "clinics" && (
          <div className="two-col-grid">
            <form onSubmit={handleScheduleClinic} className="surface stack-md" style={{ padding: 24 }}>
              <h2 style={{ fontSize: "1.25rem" }}>Schedule Study Clinic or Tech Debate</h2>
              <div>
                <label className="field-label" htmlFor="cl-title">Session Title</label>
                <input
                  id="cl-title"
                  type="text"
                  required
                  className="field-input"
                  placeholder="e.g. CSC 2912 AVL Trees & Heaps Live Walkthrough"
                  value={clinicTitle}
                  onChange={(e) => setClinicTitle(e.target.value)}
                />
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="cl-kind">Session Type</label>
                  <select
                    id="cl-kind"
                    className="select-control"
                    value={clinicKind}
                    onChange={(e) => setClinicKind(e.target.value as StudyClinic["kind"])}
                  >
                    <option value="Study Clinic">Study Clinic</option>
                    <option value="Tech Debate">Tech Debate</option>
                    <option value="Coding Cup">Coding Cup</option>
                    <option value="Exam Bootcamp">Exam Bootcamp</option>
                    <option value="Industry Seminar">Industry Seminar</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="cl-course">Course Code (Optional)</label>
                  <input
                    id="cl-course"
                    type="text"
                    className="field-input font-mono"
                    placeholder="e.g. CSC 2912"
                    value={clinicCourse}
                    onChange={(e) => setClinicCourse(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="cl-date">Date</label>
                  <input
                    id="cl-date"
                    type="text"
                    required
                    className="field-input"
                    placeholder="Wed, 18 Feb 2027"
                    value={clinicDate}
                    onChange={(e) => setClinicDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="cl-time">Time Slot</label>
                  <input
                    id="cl-time"
                    type="text"
                    required
                    className="field-input"
                    value={clinicTime}
                    onChange={(e) => setClinicTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="cl-venue">Venue (Coordinate w/ Project Coord)</label>
                  <input
                    id="cl-venue"
                    type="text"
                    required
                    className="field-input"
                    value={clinicVenue}
                    onChange={(e) => setClinicVenue(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="cl-host">Host / Peer Tutor</label>
                  <input
                    id="cl-host"
                    type="text"
                    required
                    className="field-input"
                    value={clinicHost}
                    onChange={(e) => setClinicHost(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="cl-desc">Description</label>
                <textarea
                  id="cl-desc"
                  required
                  className="field-textarea"
                  value={clinicDesc}
                  onChange={(e) => setClinicDesc(e.target.value)}
                />
              </div>
              {clinicFeedback && <div className="notice-banner">{clinicFeedback}</div>}
              <button type="submit" className="btn btn-primary">Schedule Session</button>
            </form>

            <div className="surface stack-md" style={{ padding: 24 }}>
              <h2 style={{ fontSize: "1.25rem" }}>Scheduled Sessions ({clinics.length})</h2>
              {clinics.map((cl) => (
                <div
                  key={cl.id}
                  style={{
                    padding: 14,
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface-subtle)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 4 }}>
                    <span className="badge badge-code">{cl.kind}</span>
                    <span className="font-mono muted-text" style={{ fontSize: "0.74rem" }}>
                      {cl.rsvp_count} RSVPs
                    </span>
                  </div>
                  <strong style={{ fontSize: "0.94rem" }}>{cl.title}</strong>
                  <p className="muted-text" style={{ fontSize: "0.8rem", marginTop: 4 }}>
                    {cl.event_date} · {cl.time_slot} · {cl.venue}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ADD NEW UNZA COURSE */}
        {tab === "courses" && (
          <form onSubmit={handleAddCourse} className="surface stack-md" style={{ padding: 26, maxWidth: 740 }}>
            <h2 style={{ fontSize: "1.25rem" }}>Add a Course to the UNZA Directory</h2>
            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="nc-code">Course Code</label>
                <input
                  id="nc-code"
                  type="text"
                  required
                  className="field-input font-mono"
                  placeholder="e.g. CSC 3812"
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="nc-title">Course Title</label>
                <input
                  id="nc-title"
                  type="text"
                  required
                  className="field-input"
                  placeholder="e.g. Human-Computer Interaction"
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="nc-year">Year Level</label>
                <select
                  id="nc-year"
                  className="select-control"
                  value={cYear}
                  onChange={(e) => setCYear(Number(e.target.value) as YearLevel)}
                >
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                  <option value={4}>Year 4</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="nc-term">Term</label>
                <select
                  id="nc-term"
                  className="select-control"
                  value={cTerm}
                  onChange={(e) => setCTerm(e.target.value as "Term 1" | "Term 2" | "Full Year")}
                >
                  <option value="Term 1">Term 1</option>
                  <option value="Term 2">Term 2</option>
                  <option value="Full Year">Full Year</option>
                </select>
              </div>
            </div>
            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="nc-diff">Difficulty</label>
                <select
                  id="nc-diff"
                  className="select-control"
                  value={cDiff}
                  onChange={(e) => setCDiff(e.target.value as Course["difficulty"])}
                >
                  <option value="Foundational">Foundational</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Challenging">Challenging</option>
                  <option value="Capstone">Capstone</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="nc-shelf">CS Dept Library Shelf Code</label>
                <input
                  id="nc-shelf"
                  type="text"
                  className="field-input font-mono"
                  value={cShelf}
                  onChange={(e) => setCShelf(e.target.value)}
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="nc-credits">Credits</label>
                <input
                  id="nc-credits"
                  type="number"
                  className="field-input font-mono"
                  value={cCredits}
                  onChange={(e) => setCCredits(Number(e.target.value) || 15)}
                />
              </div>
              <div>
                <span className="field-label">Degree Streams</span>
                <div className="chip-group">
                  {(["CS", "SE", "CSE", "CNIS"] as ProgramStream[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`chip ${cStreams.includes(st) ? "active" : ""}`}
                      onClick={() =>
                        setCStreams((prev) =>
                          prev.includes(st)
                            ? prev.length > 1
                              ? prev.filter((x) => x !== st)
                              : prev
                            : [...prev, st]
                        )
                      }
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="nc-desc">Course Description</label>
              <textarea
                id="nc-desc"
                required
                className="field-textarea"
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
              />
            </div>
            {courseFeedback && <div className="notice-banner">{courseFeedback}</div>}
            <button type="submit" className="btn btn-primary">Add Course to Directory</button>
          </form>
        )}
      </div>
    </section>
  );
}
