"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CloudUpload, FileText, Link2, ShieldCheck } from "lucide-react";
import { useVault } from "@/lib/vault-store";
import type { ExamType, MaterialCategory, ProgramStream, YearLevel } from "@/lib/types";

const CATEGORIES: MaterialCategory[] = [
  "Past Paper",
  "Lecture Notes",
  "Lab Manual",
  "Marking Scheme",
  "Cheat Sheet",
  "Project Report",
  "Video Lecture",
];

const EXAM_TYPES: ExamType[] = [
  "Final Examination",
  "Mid-Year Exam",
  "Test 1",
  "Test 2",
  "Supplementary Exam",
  "Deferred Exam",
  "Lab Assessment",
  "Coursework",
];

function ContributeFormContent() {
  const searchParams = useSearchParams();
  const prefillCourse = searchParams.get("course");

  const { courses, user, isCoordinator, submitMaterial, mode } = useVault();

  const initialCourse = courses.find((c) => c.code === (prefillCourse || courses[0]?.code || "CSC 2912"));
  const [courseCode, setCourseCode] = useState(initialCourse?.code || "CSC 2912");
  const [title, setTitle] = useState("");
  const [yearLevel, setYearLevel] = useState<YearLevel>(initialCourse?.year_level || 2);
  const [academicYear, setAcademicYear] = useState("2025/2026");
  const [term, setTerm] = useState<"Term 1" | "Term 2" | "Full Year">(initialCourse?.term || "Term 1");
  const [category, setCategory] = useState<MaterialCategory>("Past Paper");
  const [examType, setExamType] = useState<ExamType>("Final Examination");
  const [description, setDescription] = useState("");
  const [studyPreview, setStudyPreview] = useState("");
  const [uploadMethod, setUploadMethod] = useState<"file" | "link">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [uploaderName, setUploaderName] = useState("");
  const [streams, setStreams] = useState<ProgramStream[]>(initialCourse?.streams || ["CS", "SE"]);
  const [autoApprove, setAutoApprove] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const displayedUploaderName = uploaderName || user?.full_name || "";

  const handleCourseChange = (nextCode: string) => {
    setCourseCode(nextCode);
    const matched = courses.find((c) => c.code === nextCode);
    if (matched) {
      setYearLevel(matched.year_level);
      setTerm(matched.term);
      setStreams(matched.streams);
    }
  };

  const toggleStream = (st: ProgramStream) => {
    setStreams((prev) =>
      prev.includes(st) ? (prev.length > 1 ? prev.filter((s) => s !== st) : prev) : [...prev, st]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setError("Please enter a clear title for the material.");
      return;
    }
    if (uploadMethod === "link" && !externalUrl.trim()) {
      setError("Please paste a valid Google Drive, GitHub, or YouTube URL.");
      return;
    }
    if (uploadMethod === "file" && !selectedFile && !studyPreview.trim()) {
      setError("Please attach a PDF/DOCX/ZIP file or paste study notes text.");
      return;
    }

    setSubmitting(true);
    const res = await submitMaterial({
      course_code: courseCode,
      title: title.trim(),
      year_level: yearLevel,
      academic_year: academicYear.trim(),
      term,
      category,
      exam_type: examType,
      description: description.trim() || undefined,
      study_preview: studyPreview.trim() || undefined,
      external_url: uploadMethod === "link" ? externalUrl.trim() : undefined,
      file: uploadMethod === "file" ? selectedFile : null,
      streams,
      uploader_name: displayedUploaderName.trim() || "UNZA CS Student",
      autoApprove: isCoordinator && autoApprove,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || "Upload failed. Please try again.");
      return;
    }

    setTitle("");
    setDescription("");
    setStudyPreview("");
    setSelectedFile(null);
    setExternalUrl("");
    setSuccessMsg(
      isCoordinator && autoApprove
        ? "Published directly to the live UCS Knowledge Vault with Verified status!"
        : "Submitted successfully! Your resource is now in the Academics Coordinator verification queue."
    );
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 860 }}>
        <div className="stack-lg">
          <div>
            <div className="section-kicker">Community Contribution · CS Dept Library Mirror</div>
            <h1 className="section-title" style={{ fontSize: "clamp(1.85rem, 3vw, 2.4rem)" }}>
              Contribute Academic Materials
            </h1>
            <p className="muted-text" style={{ marginTop: 8 }}>
              Share clean past papers, lecture notes, lab manuals, marking schemes, or capstone
              guides for 2nd, 3rd, and 4th-year Computing &amp; Informatics students. Every student
              upload is reviewed by the Academics Coordinator to keep the Vault accurate and spam-free.
            </p>
          </div>

          {isCoordinator && (
            <div className="notice-banner">
              <div className="flex-row">
                <ShieldCheck size={16} color="var(--ucs-teal)" />
                <span>
                  Signed in as <strong>Academics Coordinator</strong> — your uploads can publish immediately as Verified.
                </span>
              </div>
              <label className="flex-row" style={{ fontSize: "0.82rem", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={autoApprove}
                  onChange={(e) => setAutoApprove(e.target.checked)}
                />
                <span>Publish immediately</span>
              </label>
            </div>
          )}

          <form onSubmit={handleSubmit} className="surface stack-md" style={{ padding: 28 }}>
            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="contrib-course">UNZA Course Code</label>
                <select
                  id="contrib-course"
                  className="select-control font-mono"
                  value={courseCode}
                  onChange={(e) => handleCourseChange(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} (Y{c.year_level}) — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="contrib-category">Resource Category</label>
                <select
                  id="contrib-category"
                  className="select-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MaterialCategory)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="contrib-title">Document Title</label>
              <input
                id="contrib-title"
                type="text"
                required
                className="field-input"
                placeholder="e.g. CSC 3712 — 2025 Final Examination Paper + Query Plan Marking Guide"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="contrib-ay">Academic Year</label>
                <input
                  id="contrib-ay"
                  type="text"
                  required
                  className="field-input font-mono"
                  placeholder="2025/2026"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="contrib-examtype">Assessment / Exam Type</label>
                <select
                  id="contrib-examtype"
                  className="select-control"
                  value={examType}
                  onChange={(e) => setExamType(e.target.value as ExamType)}
                >
                  {EXAM_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="contrib-term">Term</label>
                <select
                  id="contrib-term"
                  className="select-control"
                  value={term}
                  onChange={(e) => setTerm(e.target.value as "Term 1" | "Term 2" | "Full Year")}
                >
                  <option value="Term 1">Term 1</option>
                  <option value="Term 2">Term 2</option>
                  <option value="Full Year">Full Year</option>
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="contrib-uploader">Contributor Name / Cohort</label>
                <input
                  id="contrib-uploader"
                  type="text"
                  required
                  className="field-input"
                  placeholder="e.g. Mwila Kangwa (3rd Year CS)"
                  value={displayedUploaderName}
                  onChange={(e) => setUploaderName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <span className="field-label">Relevant Degree Streams</span>
              <div className="chip-group">
                {(["CS", "SE", "CSE", "CNIS"] as ProgramStream[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`chip ${streams.includes(st) ? "active" : ""}`}
                    onClick={() => toggleStream(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* File Upload vs External Link Toggle */}
            <div>
              <span className="field-label">Delivery Format</span>
              <div className="flex-row" style={{ marginBottom: 12 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${uploadMethod === "file" ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setUploadMethod("file")}
                >
                  <CloudUpload size={14} />
                  <span>Upload File (PDF / DOCX / ZIP)</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${uploadMethod === "link" ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setUploadMethod("link")}
                >
                  <Link2 size={14} />
                  <span>External Link (Google Drive / GitHub / YouTube)</span>
                </button>
              </div>

              {uploadMethod === "file" ? (
                <label className="dropzone" style={{ display: "block" }}>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt,.md,.png,.jpg,.jpeg"
                    style={{ display: "none" }}
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  <div className="stack-sm" style={{ alignItems: "center" }}>
                    <FileText size={26} color="var(--ucs-teal)" />
                    {selectedFile ? (
                      <>
                        <strong className="font-mono" style={{ fontSize: "0.86rem" }}>
                          {selectedFile.name}
                        </strong>
                        <span className="muted-text" style={{ fontSize: "0.78rem" }}>
                          {(selectedFile.size / 1024).toFixed(1)} KB — Click to change file
                        </span>
                      </>
                    ) : (
                      <>
                        <strong style={{ fontSize: "0.9rem" }}>
                          Click to select a PDF, Word Doc, Slides, or ZIP archive
                        </strong>
                        <span className="muted-text" style={{ fontSize: "0.78rem" }}>
                          Max 25 MB on Supabase Storage ·{" "}
                          {mode === "supabase" ? "Live Supabase Storage active" : "Local Demo Preview active"}
                        </span>
                      </>
                    )}
                  </div>
                </label>
              ) : (
                <input
                  type="url"
                  className="field-input"
                  placeholder="https://drive.google.com/file/d/... or https://github.com/..."
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                />
              )}
            </div>

            <div>
              <label className="field-label" htmlFor="contrib-desc">Short Description</label>
              <textarea
                id="contrib-desc"
                className="field-textarea"
                style={{ minHeight: 74 }}
                placeholder="What topics or exam sections does this document cover?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="contrib-preview">
                Optional Inline Study Extract / Quick Notes
              </label>
              <textarea
                id="contrib-preview"
                className="field-textarea font-mono"
                placeholder="Paste key questions, formulas, or cheat-sheet notes so students can preview right inside the Vault..."
                value={studyPreview}
                onChange={(e) => setStudyPreview(e.target.value)}
              />
            </div>

            {error && (
              <div className="notice-banner warning">
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="notice-banner">
                <div className="flex-row">
                  <CheckCircle2 size={16} color="var(--status-success)" />
                  <span>{successMsg}</span>
                </div>
                <Link href="/" className="btn btn-secondary btn-sm">
                  View Vault
                </Link>
              </div>
            )}

            <button
              id="contrib-submit-btn"
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Uploading to Vault..." : "Submit to UCS Knowledge Vault"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function ContributePage() {
  return (
    <Suspense fallback={<div className="container section">Loading upload portal...</div>}>
      <ContributeFormContent />
    </Suspense>
  );
}
