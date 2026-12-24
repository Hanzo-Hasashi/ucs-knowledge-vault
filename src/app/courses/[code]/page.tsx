"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Library,
  Lightbulb,
  Upload,
} from "lucide-react";
import { useVault } from "@/lib/vault-store";
import { MaterialCard } from "@/components/MaterialCard";
import { MaterialReaderModal } from "@/components/MaterialReaderModal";
import { STREAM_LABELS, type MaterialCategory, type VaultMaterial } from "@/lib/types";

function CourseDetailContent() {
  const params = useParams<{ code: string }>();
  const decodedCode = decodeURIComponent(params.code || "");
  const { courses, materials } = useVault();

  const [activeCategory, setActiveCategory] = useState<"All" | MaterialCategory>("All");
  const [previewMaterial, setPreviewMaterial] = useState<VaultMaterial | null>(null);

  const course = useMemo(
    () =>
      courses.find(
        (c) => c.code.toLowerCase() === decodedCode.toLowerCase()
      ),
    [courses, decodedCode]
  );

  const courseMaterials = useMemo(
    () =>
      materials.filter(
        (m) =>
          m.status === "approved" &&
          m.course_code.toLowerCase() === decodedCode.toLowerCase()
      ),
    [materials, decodedCode]
  );

  const visibleMaterials = useMemo(
    () =>
      activeCategory === "All"
        ? courseMaterials
        : courseMaterials.filter((m) => m.category === activeCategory),
    [courseMaterials, activeCategory]
  );

  if (!course) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-box stack-sm">
            <h2>Course Not Found ({decodedCode})</h2>
            <p className="muted-text">
              This course code isn&apos;t in the directory yet. You can browse all indexed courses or ask the Academics Coordinator to add it.
            </p>
            <div style={{ marginTop: 10 }}>
              <Link href="/courses" className="btn btn-primary btn-sm">
                Back to Courses Directory
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const tabs: Array<"All" | MaterialCategory> = [
    "All",
    "Past Paper",
    "Lecture Notes",
    "Lab Manual",
    "Marking Scheme",
    "Cheat Sheet",
    "Project Report",
  ];

  return (
    <section className="section">
      <div className="container stack-lg">
        <div>
          <Link
            href="/courses"
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: 14, paddingLeft: 0 }}
          >
            <ArrowLeft size={15} />
            <span>All Courses</span>
          </Link>

          <div className="surface" style={{ padding: 28 }}>
            <div className="flex-between flex-wrap" style={{ marginBottom: 12 }}>
              <div className="flex-row flex-wrap">
                <span className="badge badge-code" style={{ fontSize: "0.84rem" }}>
                  {course.code}
                </span>
                <span className="badge badge-neutral">Year {course.year_level}</span>
                <span className="badge badge-neutral">{course.term}</span>
                <span className="badge badge-orange">{course.difficulty}</span>
              </div>
              {course.library_shelf_code && (
                <span className="badge badge-neutral font-mono">
                  <Library size={12} />
                  CS Dept Library Shelf: {course.library_shelf_code}
                </span>
              )}
            </div>

            <h1 style={{ fontSize: "clamp(1.7rem, 3vw, 2.35rem)", marginBottom: 12 }}>
              {course.title}
            </h1>
            <p style={{ color: "var(--text-secondary)", maxWidth: "74ch", marginBottom: 18 }}>
              {course.description}
            </p>

            <div className="flex-row flex-wrap" style={{ gap: 8, marginBottom: 20 }}>
              {course.streams.map((st) => (
                <span key={st} className="badge badge-neutral">
                  {st} — {STREAM_LABELS[st].full}
                </span>
              ))}
              {course.prerequisites.length > 0 && (
                <span className="badge badge-neutral font-mono">
                  Prereqs: {course.prerequisites.join(", ")}
                </span>
              )}
            </div>

            {course.exam_tips.length > 0 && (
              <div
                style={{
                  padding: 18,
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-surface-subtle)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div
                  className="flex-row"
                  style={{
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    color: "var(--ucs-teal)",
                    marginBottom: 10,
                  }}
                >
                  <Lightbulb size={16} />
                  <span>UCS Senior Exam Strategy &amp; High-Yield Tips</span>
                </div>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    fontSize: "0.86rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  {course.exam_tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
                {course.lecturer_note && (
                  <p
                    style={{
                      marginTop: 10,
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <CheckCircle2 size={14} color="var(--ucs-orange)" />
                    <span>{course.lecturer_note}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Course Materials Section */}
        <div>
          <div className="flex-between flex-wrap" style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: "1.4rem" }}>
              Course Archive ({courseMaterials.length} Verified Resources)
            </h2>
            <Link
              href={`/contribute?course=${encodeURIComponent(course.code)}`}
              className="btn btn-primary btn-sm"
            >
              <Upload size={14} />
              <span>Upload for {course.code}</span>
            </Link>
          </div>

          <div className="tabs-row">
            {tabs.map((tab) => {
              const count =
                tab === "All"
                  ? courseMaterials.length
                  : courseMaterials.filter((m) => m.category === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  className={`tab-btn ${activeCategory === tab ? "active" : ""}`}
                  onClick={() => setActiveCategory(tab)}
                >
                  <span>{tab}</span>
                  <span className="badge badge-neutral font-mono" style={{ padding: "2px 7px" }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {visibleMaterials.length > 0 ? (
            <div className="materials-grid">
              {visibleMaterials.map((mat) => (
                <MaterialCard
                  key={mat.id}
                  material={mat}
                  onPreview={setPreviewMaterial}
                />
              ))}
            </div>
          ) : (
            <div className="empty-box stack-sm">
              <div style={{ margin: "0 auto", color: "var(--text-muted)" }}>
                <BookOpen size={30} />
              </div>
              <h3 style={{ fontSize: "1.1rem" }}>
                No {activeCategory === "All" ? "" : `${activeCategory} `}files archived for {course.code} yet
              </h3>
              <p className="muted-text">
                Have a clean copy from a previous cohort? Help build the permanent UNZA archive.
              </p>
              <div className="flex-row" style={{ justifyContent: "center", marginTop: 10 }}>
                <Link
                  href={`/contribute?course=${encodeURIComponent(course.code)}`}
                  className="btn btn-primary btn-sm"
                >
                  Upload Material
                </Link>
                <Link href="/academics#requests" className="btn btn-secondary btn-sm">
                  Request via Class Reps
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <MaterialReaderModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />
    </section>
  );
}

export default function CourseDetailPage() {
  return (
    <Suspense fallback={<div className="container section">Loading course hub...</div>}>
      <CourseDetailContent />
    </Suspense>
  );
}
