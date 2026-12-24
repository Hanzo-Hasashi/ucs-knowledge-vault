"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calculator,
  Calendar,
  CheckCircle2,
  Library,
  Megaphone,
  MessageSquarePlus,
  Plus,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { useVault } from "@/lib/vault-store";
import type { MaterialRequest, YearLevel } from "@/lib/types";

// Official UNZA Grading Scale Reference
const UNZA_GRADES: Array<{ grade: string; min: number; points: number; label: string }> = [
  { grade: "A+", min: 90, points: 5.0, label: "Distinction" },
  { grade: "A", min: 80, points: 4.5, label: "Distinction" },
  { grade: "B+", min: 70, points: 4.0, label: "Merit" },
  { grade: "B", min: 60, points: 3.5, label: "Credit" },
  { grade: "C+", min: 55, points: 3.0, label: "Credit" },
  { grade: "C", min: 50, points: 2.5, label: "Bare Pass" },
  { grade: "D+", min: 45, points: 1.5, label: "Marginal Fail (Supp)" },
  { grade: "D", min: 0, points: 0.0, label: "Clear Fail" },
];

interface GpaRow {
  id: string;
  code: string;
  credits: number;
  grade: string;
}

export default function AcademicsHubPage() {
  const { courses, pulse, clinics, requests, rsvps, rsvpClinic, submitRequest, upvoteRequest, user } =
    useVault();

  // CA-to-Exam Target Calculator state
  const [caWeight, setCaWeight] = useState<number>(40);
  const [caScore, setCaScore] = useState<string>("26");

  // Multi-course GPA state
  const [gpaRows, setGpaRows] = useState<GpaRow[]>([
    { id: "g1", code: "CSC 3301", credits: 15, grade: "B+" },
    { id: "g2", code: "CSC 3402", credits: 15, grade: "B" },
    { id: "g3", code: "CSC 3712", credits: 15, grade: "A" },
    { id: "g4", code: "CSC 3612", credits: 15, grade: "B+" },
  ]);

  // Material Request Form State
  const [reqName, setReqName] = useState(user?.full_name || "");
  const [reqComp, setReqComp] = useState(user?.computer_number || "");
  const [reqYear, setReqYear] = useState<YearLevel>(2);
  const [reqCourse, setReqCourse] = useState("CSC 2912");
  const [reqType, setReqType] = useState<MaterialRequest["request_type"]>("Missing Past Paper");
  const [reqDetails, setReqDetails] = useState("");
  const [reqStatusMsg, setReqStatusMsg] = useState<string | null>(null);
  const [submittingReq, setSubmittingReq] = useState(false);

  const examWeight = 100 - caWeight;
  const parsedCa = Math.max(0, Math.min(caWeight, Number(caScore) || 0));

  const targetBreakdown = useMemo(() => {
    const milestones = [
      { label: "Pass (C)", totalNeeded: 50 },
      { label: "Credit (B)", totalNeeded: 60 },
      { label: "Merit (B+)", totalNeeded: 70 },
      { label: "Distinction (A)", totalNeeded: 80 },
    ];
    return milestones.map((m) => {
      const marksNeeded = Math.max(0, m.totalNeeded - parsedCa);
      const pctOnExam = (marksNeeded / examWeight) * 100;
      return {
        ...m,
        marksNeeded: marksNeeded.toFixed(1),
        pctOnExam: pctOnExam.toFixed(1),
        achievable: marksNeeded <= examWeight,
      };
    });
  }, [parsedCa, examWeight]);

  const computedGpa = useMemo(() => {
    let totalWeighted = 0;
    let totalCredits = 0;
    for (const row of gpaRows) {
      const g = UNZA_GRADES.find((item) => item.grade === row.grade);
      if (!g || row.credits <= 0) continue;
      totalWeighted += g.points * row.credits;
      totalCredits += row.credits;
    }
    return totalCredits > 0 ? (totalWeighted / totalCredits).toFixed(2) : "0.00";
  }, [gpaRows]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName.trim() || !reqDetails.trim()) return;
    setSubmittingReq(true);
    setReqStatusMsg(null);
    const res = await submitRequest({
      requester_name: reqName.trim(),
      computer_number: reqComp.trim() || undefined,
      year_level: reqYear,
      course_code: reqCourse,
      request_type: reqType,
      details: reqDetails.trim(),
    });
    setSubmittingReq(false);
    if (res.ok) {
      setReqDetails("");
      setReqStatusMsg("Request logged! The Academics Coordinator & Class Reps can now track and fulfill it.");
    } else {
      setReqStatusMsg(res.error || "Could not submit request.");
    }
  };

  return (
    <section className="section">
      <div className="container stack-lg">
        {/* Header */}
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-kicker">UNZA Computing &amp; Informatics Academic Hub</div>
            <h1 className="section-title" style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.55rem)" }}>
              Tools, Clinics, Debates &amp; Class Rep Desk
            </h1>
            <p className="muted-text" style={{ marginTop: 8, maxWidth: "66ch" }}>
              Everything beyond PDFs that helps you thrive at UNZA: calculate your exact CA-to-Exam
              targets, reserve a seat for Wednesday Study Clinics and Friday Tech Debates, or
              request missing papers through the Class Reps Council.
            </p>
          </div>
          <Link href="/contribute" className="btn btn-primary btn-sm">
            Upload a Study Resource
          </Link>
        </div>

        {/* SECTION 1: UNZA CA-TO-EXAM TARGET & GPA CALCULATOR */}
        <div id="calculator" className="two-col-grid">
          <div className="surface" style={{ padding: 26 }}>
            <div className="flex-row" style={{ color: "var(--ucs-teal)", marginBottom: 8 }}>
              <Calculator size={18} />
              <span className="section-kicker" style={{ margin: 0 }}>
                UNZA Exam Strategy Tool
              </span>
            </div>
            <h2 style={{ fontSize: "1.4rem", marginBottom: 8 }}>
              CA-to-Exam Target Calculator
            </h2>
            <p className="muted-text" style={{ marginBottom: 18 }}>
              Enter your Continuous Assessment (CA) score to see the exact marks and percentage
              you need in the Final Exam.
            </p>

            <div className="form-grid-2" style={{ marginBottom: 18 }}>
              <div>
                <label className="field-label" htmlFor="ca-weight-select">
                  Course CA Weight
                </label>
                <select
                  id="ca-weight-select"
                  className="select-control"
                  value={caWeight}
                  onChange={(e) => setCaWeight(Number(e.target.value))}
                >
                  <option value={40}>40% CA / 60% Exam (Standard)</option>
                  <option value={50}>50% CA / 50% Exam (Lab Heavy)</option>
                  <option value={30}>30% CA / 70% Exam</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="ca-score-input">
                  Your Current CA (out of {caWeight})
                </label>
                <input
                  id="ca-score-input"
                  type="number"
                  min={0}
                  max={caWeight}
                  step="0.5"
                  className="field-input font-mono"
                  value={caScore}
                  onChange={(e) => setCaScore(e.target.value)}
                />
              </div>
            </div>

            <div className="stack-sm">
              {targetBreakdown.map((item) => (
                <div
                  key={item.label}
                  className="flex-between"
                  style={{
                    padding: "12px 14px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-surface-subtle)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "0.88rem" }}>{item.label}</strong>
                    <div className="muted-text" style={{ fontSize: "0.75rem" }}>
                      Target {item.totalNeeded}% overall
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {item.achievable ? (
                      <>
                        <div className="font-mono" style={{ fontWeight: 700, color: "var(--ucs-teal)" }}>
                          {item.marksNeeded} / {examWeight} marks
                        </div>
                        <div className="font-mono" style={{ fontSize: "0.73rem", color: "var(--text-muted)" }}>
                          ({item.pctOnExam}% in exam paper)
                        </div>
                      </>
                    ) : (
                      <span className="badge badge-danger">Out of reach from CA</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Semester GPA Estimator */}
          <div className="surface" style={{ padding: 26 }}>
            <div className="flex-between" style={{ marginBottom: 10 }}>
              <div>
                <div className="section-kicker">UNZA 5.0 Grading Scale</div>
                <h2 style={{ fontSize: "1.4rem" }}>Semester GPA Estimator</h2>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="font-mono" style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--ucs-teal)" }}>
                  {computedGpa}
                </div>
                <div className="muted-text" style={{ fontSize: "0.72rem" }}>
                  Projected GPA / 5.0
                </div>
              </div>
            </div>

            <div className="stack-sm" style={{ marginBottom: 14 }}>
              {gpaRows.map((row) => (
                <div
                  key={row.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.3fr 0.7fr 0.9fr auto",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <input
                    type="text"
                    className="field-input font-mono"
                    value={row.code}
                    aria-label="Course code"
                    onChange={(e) =>
                      setGpaRows((prev) =>
                        prev.map((r) => (r.id === row.id ? { ...r, code: e.target.value } : r))
                      )
                    }
                  />
                  <input
                    type="number"
                    min={5}
                    max={40}
                    className="field-input font-mono"
                    value={row.credits}
                    aria-label="Course credits"
                    onChange={(e) =>
                      setGpaRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, credits: Number(e.target.value) || 0 } : r
                        )
                      )
                    }
                  />
                  <select
                    className="select-control font-mono"
                    value={row.grade}
                    aria-label="Expected grade"
                    onChange={(e) =>
                      setGpaRows((prev) =>
                        prev.map((r) => (r.id === row.id ? { ...r, grade: e.target.value } : r))
                      )
                    }
                  >
                    {UNZA_GRADES.map((g) => (
                      <option key={g.grade} value={g.grade}>
                        {g.grade} ({g.points.toFixed(1)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    style={{ width: 34, height: 34 }}
                    onClick={() => setGpaRows((prev) => prev.filter((r) => r.id !== row.id))}
                    aria-label="Remove course row"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setGpaRows((prev) => [
                  ...prev,
                  { id: `g-${Date.now()}`, code: "CSC 4XXX", credits: 15, grade: "B+" },
                ])
              }
            >
              <Plus size={14} />
              <span>Add Course</span>
            </button>
          </div>
        </div>

        {/* SECTION 2: STUDY CLINICS, DEBATES & WEEKLY ACADEMIC PULSE */}
        <div id="clinics" className="stack-md">
          <div>
            <div className="section-kicker">Wednesday Clinics · Friday Debates · Exam Bootcamps</div>
            <h2 className="section-title">Upcoming Academic Sessions</h2>
          </div>

          <div className="two-col-grid">
            {clinics.map((clinic) => {
              const reserved = rsvps.includes(clinic.id);
              return (
                <article key={clinic.id} className="surface" style={{ padding: 22 }}>
                  <div className="flex-between" style={{ marginBottom: 10 }}>
                    <div className="flex-row">
                      <span className="badge badge-code">{clinic.kind}</span>
                      {clinic.course_code && (
                        <Link
                          href={`/courses/${encodeURIComponent(clinic.course_code)}`}
                          className="badge badge-neutral font-mono"
                        >
                          {clinic.course_code}
                        </Link>
                      )}
                    </div>
                    <span className="font-mono muted-text" style={{ fontSize: "0.75rem" }}>
                      {clinic.rsvp_count} attending
                    </span>
                  </div>

                  <h3 style={{ fontSize: "1.12rem", marginBottom: 8 }}>{clinic.title}</h3>
                  <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginBottom: 14 }}>
                    {clinic.description}
                  </p>

                  <div
                    className="stack-sm"
                    style={{
                      padding: 12,
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-surface-subtle)",
                      fontSize: "0.8rem",
                      marginBottom: 14,
                    }}
                  >
                    <span className="flex-row" style={{ gap: 6 }}>
                      <Calendar size={14} color="var(--ucs-teal)" />
                      <strong>{clinic.event_date}</strong> · {clinic.time_slot}
                    </span>
                    <span className="muted-text">
                      Venue: <strong style={{ color: "var(--text-primary)" }}>{clinic.venue}</strong> · Host: {clinic.host_name}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`btn btn-sm ${reserved ? "btn-secondary" : "btn-primary"}`}
                    disabled={reserved}
                    onClick={() => rsvpClinic(clinic.id)}
                  >
                    {reserved ? (
                      <>
                        <CheckCircle2 size={14} />
                        <span>Seat Reserved</span>
                      </>
                    ) : (
                      <span>Reserve a Seat (Free)</span>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: ACADEMIC PULSE FEED + PROFESSIONAL PATHWAYS */}
        <div className="two-col-grid">
          <div className="surface" style={{ padding: 24 }}>
            <div className="section-kicker">Weekly Drops</div>
            <h2 style={{ fontSize: "1.35rem", marginBottom: 16 }}>
              Academic Pulse &amp; Opportunities
            </h2>
            <div className="stack-md">
              {pulse.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: 16,
                    borderRadius: "var(--radius-md)",
                    background: "var(--bg-surface-subtle)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <span className="badge badge-orange">
                      <Megaphone size={11} />
                      {p.category}
                    </span>
                    {p.deadline && (
                      <span className="font-mono muted-text" style={{ fontSize: "0.72rem" }}>
                        {p.deadline}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: "1rem", marginBottom: 6 }}>{p.title}</h3>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    {p.summary}
                  </p>
                  {p.action_url && p.action_label && (
                    <div style={{ marginTop: 10 }}>
                      <Link
                        href={p.action_url}
                        style={{
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          color: "var(--ucs-teal)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <span>{p.action_label}</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="surface" style={{ padding: 24 }}>
            <div className="section-kicker">Affiliations &amp; Physical Archive</div>
            <h2 style={{ fontSize: "1.35rem", marginBottom: 16 }}>
              Department Library &amp; Certifications
            </h2>
            <div className="stack-md">
              <div
                style={{
                  padding: 16,
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-surface-subtle)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div className="flex-row" style={{ fontWeight: 700, marginBottom: 6, color: "var(--ucs-teal)" }}>
                  <Library size={16} />
                  <span>CS Department Physical Library Mirror</span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                  Under <strong>UCS Constitution Part Four, Section 8(i)</strong>, every digital
                  exam pack in this Vault corresponds to a bound hard copy shelf code
                  (e.g. <code>CS-LIB-Y2-A1</code> through <code>CS-LIB-Y4-CAP</code>) maintained
                  with the Department of Computing &amp; Informatics.
                </p>
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-surface-subtle)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div className="flex-row" style={{ fontWeight: 700, marginBottom: 6, color: "var(--ucs-orange-deep)" }}>
                  <Award size={16} />
                  <span>UNZA Barbara Munyati Cisco Academy</span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                  Department-hosted certification tracks: <strong>CCNA Levels 1–3</strong>,{" "}
                  <strong>Cisco CyberOps Associate</strong>, <strong>IT Essentials</strong>, and{" "}
                  <strong>Data Science with Python</strong> (student installment options available).
                </p>
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-surface-subtle)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div className="flex-row" style={{ fontWeight: 700, marginBottom: 6, color: "var(--text-primary)" }}>
                  <CheckCircle2 size={16} color="var(--ucs-teal)" />
                  <span>ICTAZ &amp; EIZ Student Registration</span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                  UCS is constitutionally affiliated with the <strong>ICT Association of Zambia (ICTAZ)</strong>{" "}
                  and <strong>Engineering Institution of Zambia (EIZ)</strong>. Completing 3rd and
                  4th-year students are encouraged to register for student membership ahead of industrial
                  attachments and graduate roles.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: CLASS REP & STUDENT MATERIAL REQUEST DESK */}
        <div id="requests" className="two-col-grid">
          <div className="surface" style={{ padding: 24 }}>
            <div className="flex-row" style={{ color: "var(--ucs-teal)", marginBottom: 6 }}>
              <MessageSquarePlus size={16} />
              <span className="section-kicker" style={{ margin: 0 }}>
                Class Rep Coordination · Sec 8(ii)
              </span>
            </div>
            <h2 style={{ fontSize: "1.35rem", marginBottom: 8 }}>
              Request a Paper, Clinic or Support
            </h2>
            <p className="muted-text" style={{ marginBottom: 16 }}>
              Missing a past paper? Struggling with a specific module? Log it here and it goes
              straight to the UCS Academics Coordinator queue.
            </p>

            <form onSubmit={handleRequestSubmit} className="stack-md">
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="req-name">Your Name</label>
                  <input
                    id="req-name"
                    type="text"
                    required
                    className="field-input"
                    placeholder="e.g. Chanda Mulenga"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="req-comp">Computer Number (Optional)</label>
                  <input
                    id="req-comp"
                    type="text"
                    className="field-input font-mono"
                    placeholder="e.g. 2024018421"
                    value={reqComp}
                    onChange={(e) => setReqComp(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="req-year">Year of Study</label>
                  <select
                    id="req-year"
                    className="select-control"
                    value={reqYear}
                    onChange={(e) => setReqYear(Number(e.target.value) as YearLevel)}
                  >
                    <option value={2}>Year 2</option>
                    <option value={3}>Year 3</option>
                    <option value={4}>Year 4</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="req-course">Course Code</label>
                  <select
                    id="req-course"
                    className="select-control font-mono"
                    value={reqCourse}
                    onChange={(e) => setReqCourse(e.target.value)}
                  >
                    {courses.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="req-type">Request Type</label>
                <select
                  id="req-type"
                  className="select-control"
                  value={reqType}
                  onChange={(e) =>
                    setReqType(e.target.value as MaterialRequest["request_type"])
                  }
                >
                  <option value="Missing Past Paper">Missing Past Paper</option>
                  <option value="Study Notes">Study Notes / Solutions</option>
                  <option value="Tutoring Clinic">Request a Wednesday Tutoring Clinic</option>
                  <option value="Library Copy">CS Dept Library Physical Copy</option>
                  <option value="Academic Issue">Class Rep Academic Escalation</option>
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="req-details">Details</label>
                <textarea
                  id="req-details"
                  required
                  className="field-textarea"
                  placeholder="Specify the year, topic, or exam paper you need..."
                  value={reqDetails}
                  onChange={(e) => setReqDetails(e.target.value)}
                />
              </div>

              {reqStatusMsg && (
                <div className="notice-banner">
                  <span>{reqStatusMsg}</span>
                </div>
              )}

              <button
                id="submit-request-btn"
                type="submit"
                className="btn btn-primary"
                disabled={submittingReq}
              >
                {submittingReq ? "Submitting..." : "Submit to Academics Desk"}
              </button>
            </form>
          </div>

          <div className="surface" style={{ padding: 24 }}>
            <div className="flex-between" style={{ marginBottom: 14 }}>
              <div>
                <div className="section-kicker">Community Queue</div>
                <h2 style={{ fontSize: "1.35rem" }}>Active Student Requests</h2>
              </div>
              <span className="badge badge-neutral font-mono">{requests.length} logged</span>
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
                >
                  <div className="flex-between" style={{ marginBottom: 8 }}>
                    <div className="flex-row flex-wrap">
                      <span className="badge badge-code">{r.course_code}</span>
                      <span className="badge badge-neutral">Y{r.year_level}</span>
                      <span className="badge badge-orange">{r.request_type}</span>
                    </div>
                    <span
                      className={`badge ${
                        r.status === "resolved"
                          ? "badge-verified"
                          : r.status === "in_progress"
                          ? "badge-pending"
                          : "badge-neutral"
                      }`}
                    >
                      {r.status.replace("_", " ")}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.86rem", color: "var(--text-primary)", marginBottom: 10 }}>
                    {r.details}
                  </p>
                  <div className="flex-between">
                    <span className="muted-text" style={{ fontSize: "0.75rem" }}>
                      By {r.requester_name}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => upvoteRequest(r.id)}
                    >
                      <ThumbsUp size={13} />
                      <span className="font-mono">{r.upvotes}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
