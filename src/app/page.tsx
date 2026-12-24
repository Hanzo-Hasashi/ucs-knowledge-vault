"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  FolderOpen,
  Megaphone,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import { useVault } from "@/lib/vault-store";
import { MaterialCard } from "@/components/MaterialCard";
import { MaterialReaderModal } from "@/components/MaterialReaderModal";
import {
  STREAM_LABELS,
  type MaterialCategory,
  type ProgramStream,
  type VaultMaterial,
  type YearLevel,
} from "@/lib/types";

const CATEGORIES: Array<"All" | MaterialCategory> = [
  "All",
  "Past Paper",
  "Lecture Notes",
  "Lab Manual",
  "Marking Scheme",
  "Cheat Sheet",
  "Project Report",
  "Video Lecture",
];

const STREAMS: Array<"All" | ProgramStream> = ["All", "CS", "SE", "CSE", "CNIS"];

function VaultHomeContent() {
  const searchParams = useSearchParams();
  const { courses, materials, pulse, clinics, rsvps, rsvpClinic } = useVault();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const initialYearParam = searchParams.get("year");
  const parsedInitialYear: "All" | YearLevel =
    initialYearParam === "2"
      ? 2
      : initialYearParam === "3"
      ? 3
      : initialYearParam === "4"
      ? 4
      : "All";

  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<"All" | YearLevel | null>(null);
  const [streamFilter, setStreamFilter] = useState<"All" | ProgramStream>("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | MaterialCategory>("All");
  const [sortBy, setSortBy] = useState<"newest" | "downloads" | "code">("newest");
  const [previewMaterial, setPreviewMaterial] = useState<VaultMaterial | null>(null);

  const yearFilter: "All" | YearLevel = selectedYear ?? parsedInitialYear;
  const setYearFilter = (val: "All" | YearLevel | ((prev: "All" | YearLevel) => "All" | YearLevel)) => {
    setSelectedYear((prev) => {
      const current = prev ?? parsedInitialYear;
      return typeof val === "function" ? val(current) : val;
    });
  };

  // Press "/" anywhere outside inputs to focus global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const approvedMaterials = useMemo(
    () => materials.filter((m) => m.status === "approved"),
    [materials]
  );

  const filteredMaterials = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = approvedMaterials.filter((m) => {
      const matchesYear = yearFilter === "All" || m.year_level === yearFilter;
      const matchesStream =
        streamFilter === "All" || m.streams.includes(streamFilter);
      const matchesCategory =
        categoryFilter === "All" || m.category === categoryFilter;
      const matchesQuery =
        !q ||
        m.course_code.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        (m.description && m.description.toLowerCase().includes(q)) ||
        (m.exam_type && m.exam_type.toLowerCase().includes(q)) ||
        m.category.toLowerCase().includes(q) ||
        m.academic_year.toLowerCase().includes(q);
      return matchesYear && matchesStream && matchesCategory && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "downloads") return b.downloads - a.downloads;
      if (sortBy === "code") return a.course_code.localeCompare(b.course_code);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [approvedMaterials, query, yearFilter, streamFilter, categoryFilter, sortBy]);

  const yearStats = useMemo(() => {
    return ([2, 3, 4] as YearLevel[]).map((yr) => ({
      year: yr,
      coursesCount: courses.filter((c) => c.year_level === yr).length,
      materialsCount: approvedMaterials.filter((m) => m.year_level === yr).length,
    }));
  }, [courses, approvedMaterials]);

  const totalDownloads = useMemo(
    () => approvedMaterials.reduce((sum, m) => sum + m.downloads, 0),
    [approvedMaterials]
  );

  const jumpToYear = (yr: YearLevel) => {
    setYearFilter((prev) => (prev === yr ? "All" : yr));
    const el = document.getElementById("vault-explorer");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasActiveFilters =
    query.trim() !== "" ||
    yearFilter !== "All" ||
    streamFilter !== "All" ||
    categoryFilter !== "All";

  return (
    <>
      {/* Editorial Hero & Instant Year Selector */}
      <section className="vault-hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-eyebrow">
                <span>Department of Computing &amp; Informatics · UNZA</span>
              </div>

              <h1 className="hero-title">
                The <span className="hero-title-accent">UCS Knowledge Vault</span>
              </h1>

              <p className="hero-lead">
                Verified 2nd, 3rd, and 4th-year past examination papers, lecture notes,
                lab manuals, marking schemes, and capstone guides—curated permanently
                through the University of Zambia Computer Science Society.
              </p>

              <div className="search-bar-shell">
                <Search size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                <input
                  id="vault-global-search"
                  ref={searchInputRef}
                  type="text"
                  className="search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search CSC 3712, Operating Systems, Past Paper, AVL, PostgreSQL..."
                  aria-label="Search academic materials"
                />
                {query ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    style={{ width: 30, height: 30 }}
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                ) : (
                  <span className="kbd-hint" title="Press / to search">/</span>
                )}
              </div>

              <div className="flex-row flex-wrap" style={{ marginTop: 18, gap: 10 }}>
                <Link href="/courses" className="btn btn-primary btn-sm">
                  <BookOpen size={15} />
                  <span>Browse All {courses.length} Courses</span>
                </Link>
                <Link href="/contribute" className="btn btn-secondary btn-sm">
                  <Upload size={15} />
                  <span>Upload Past Paper or Notes</span>
                </Link>
                <Link href="/academics#calculator" className="btn btn-ghost btn-sm">
                  <Compass size={15} />
                  <span>UNZA CA &amp; GPA Calculator</span>
                </Link>
              </div>
            </div>

            <div className="year-deck" aria-label="Jump by academic year">
              {yearStats.map(({ year, coursesCount, materialsCount }) => {
                const titles: Record<YearLevel, { label: string; sub: string; cls: string }> = {
                  2: {
                    label: "2nd Year — Core Foundations",
                    sub: "CSC 2000, 2111, 2202, 2702, 2912, 2401",
                    cls: "",
                  },
                  3: {
                    label: "3rd Year — Systems & Specialisation",
                    sub: "CSC 3301, 3402, 3612, 3712, 3742, 3202",
                    cls: "y3",
                  },
                  4: {
                    label: "4th Year — Honours, AI & Capstone",
                    sub: "CSC 4004, 4792, 4505, 4130, 4642, 4822",
                    cls: "y4",
                  },
                };
                const meta = titles[year];
                const isSelected = yearFilter === year;
                return (
                  <button
                    key={year}
                    id={`jump-year-${year}`}
                    type="button"
                    className={`year-card ${isSelected ? "selected" : ""}`}
                    onClick={() => jumpToYear(year)}
                  >
                    <div className="flex-row" style={{ gap: 14, minWidth: 0 }}>
                      <span className={`year-num ${meta.cls}`}>Y{year}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-primary)" }}>
                          {meta.label}
                        </div>
                        <div
                          className="font-mono muted-text"
                          style={{ fontSize: "0.73rem", marginTop: 2 }}
                        >
                          {meta.sub}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div className="font-mono" style={{ fontWeight: 700, fontSize: "0.86rem", color: "var(--ucs-teal)" }}>
                        {materialsCount} files
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        {coursesCount} courses
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="stats-strip">
            <div className="stat-tile">
              <div className="stat-value">{approvedMaterials.length}</div>
              <div className="stat-label">Verified Academic Materials</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{courses.length}</div>
              <div className="stat-label">Indexed Y2–Y4 UNZA Courses</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">4 Streams</div>
              <div className="stat-label">CS · SE · CSE · CNIS</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{totalDownloads.toLocaleString()}</div>
              <div className="stat-label">Student Study Downloads</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Live Vault Explorer */}
      <section id="vault-explorer" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-kicker">Archival Repository</div>
              <h2 className="section-title">Explore Verified Materials</h2>
            </div>
            <div className="flex-row" style={{ gap: 10 }}>
              <SlidersHorizontal size={15} color="var(--text-muted)" />
              <select
                id="vault-sort-select"
                className="select-control"
                style={{ width: "auto", minWidth: 170 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "newest" | "downloads" | "code")}
                aria-label="Sort materials"
              >
                <option value="newest">Sort: Recently Added</option>
                <option value="downloads">Sort: Most Downloaded</option>
                <option value="code">Sort: Course Code (A–Z)</option>
              </select>
            </div>
          </div>

          {/* Interactive Multi-Facet Filter Bar */}
          <div className="filter-bar">
            <div className="chip-group" role="group" aria-label="Filter by year">
              {(["All", 2, 3, 4] as const).map((yr) => (
                <button
                  key={String(yr)}
                  type="button"
                  className={`chip ${yearFilter === yr ? "active" : ""}`}
                  onClick={() => setYearFilter(yr)}
                >
                  {yr === "All" ? "All Years" : `Year ${yr}`}
                </button>
              ))}
            </div>

            <div style={{ width: 1, height: 24, background: "var(--border-hairline)" }} />

            <div className="chip-group" role="group" aria-label="Filter by stream">
              {STREAMS.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`chip ${streamFilter === st ? "active" : ""}`}
                  onClick={() => setStreamFilter(st)}
                  title={st === "All" ? "All degree tracks" : STREAM_LABELS[st].full}
                >
                  {st === "All" ? "All Streams" : st}
                </button>
              ))}
            </div>

            <div style={{ marginLeft: "auto", minWidth: 190 }}>
              <select
                id="vault-category-select"
                className="select-control"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as "All" | MaterialCategory)}
                aria-label="Filter by material category"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Resource Types" : cat}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setQuery("");
                  setYearFilter("All");
                  setStreamFilter("All");
                  setCategoryFilter("All");
                }}
              >
                <X size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>

          {filteredMaterials.length > 0 ? (
            <div className="materials-grid">
              {filteredMaterials.map((item) => (
                <MaterialCard
                  key={item.id}
                  material={item}
                  onPreview={setPreviewMaterial}
                />
              ))}
            </div>
          ) : (
            <div className="empty-box stack-sm">
              <div style={{ margin: "0 auto", color: "var(--text-muted)" }}>
                <FolderOpen size={36} />
              </div>
              <h3 style={{ fontSize: "1.2rem" }}>No matching materials found</h3>
              <p className="muted-text" style={{ maxWidth: "46ch", margin: "0 auto" }}>
                Can&apos;t find the exact past paper or lecture pack you need? Request it
                from the Academics Coordinator or upload a copy to help your classmates.
              </p>
              <div className="flex-row" style={{ justifyContent: "center", marginTop: 12 }}>
                <Link href="/academics#requests" className="btn btn-secondary btn-sm">
                  Request Missing Paper
                </Link>
                <Link href="/contribute" className="btn btn-primary btn-sm">
                  Contribute Material
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Weekly Academic Pulse + Upcoming Clinics Preview */}
      <section className="section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="two-col-grid">
            {/* Academic Pulse Column */}
            <div className="surface" style={{ padding: 24 }}>
              <div className="flex-between" style={{ marginBottom: 18 }}>
                <div>
                  <div className="section-kicker">Monday Academic Pulse</div>
                  <h2 style={{ fontSize: "1.35rem" }}>Latest from Academics Desk</h2>
                </div>
                <Link href="/academics" className="btn btn-ghost btn-sm">
                  <span>All Updates</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="stack-md">
                {pulse.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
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
                        {item.category}
                      </span>
                      {item.deadline && (
                        <span className="font-mono" style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                          {item.deadline}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "0.98rem", marginBottom: 6 }}>{item.title}</h3>
                    <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                      {item.summary}
                    </p>
                    {item.action_url && item.action_label && (
                      <div style={{ marginTop: 10 }}>
                        <Link
                          href={item.action_url}
                          style={{
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            color: "var(--ucs-teal)",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <span>{item.action_label}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Study Clinics & Debates Column */}
            <div className="surface" style={{ padding: 24 }}>
              <div className="flex-between" style={{ marginBottom: 18 }}>
                <div>
                  <div className="section-kicker">Wed Clinics · Fri Debates</div>
                  <h2 style={{ fontSize: "1.35rem" }}>Upcoming Academic Sessions</h2>
                </div>
                <Link href="/academics#clinics" className="btn btn-ghost btn-sm">
                  <span>Full Schedule</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="stack-md">
                {clinics.slice(0, 3).map((clinic) => {
                  const hasRsvp = rsvps.includes(clinic.id);
                  return (
                    <div
                      key={clinic.id}
                      style={{
                        padding: 16,
                        borderRadius: "var(--radius-md)",
                        background: "var(--bg-surface-subtle)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
                      <div className="flex-between" style={{ marginBottom: 6 }}>
                        <div className="flex-row">
                          <span className="badge badge-code">{clinic.kind}</span>
                          {clinic.course_code && (
                            <span className="badge badge-neutral font-mono">{clinic.course_code}</span>
                          )}
                        </div>
                        <span className="font-mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                          {clinic.rsvp_count} going
                        </span>
                      </div>
                      <h3 style={{ fontSize: "0.98rem", marginBottom: 6 }}>{clinic.title}</h3>
                      <div
                        className="flex-row flex-wrap muted-text"
                        style={{ fontSize: "0.78rem", gap: 12, marginBottom: 10 }}
                      >
                        <span className="flex-row" style={{ gap: 4 }}>
                          <Calendar size={13} />
                          {clinic.event_date} · {clinic.time_slot}
                        </span>
                        <span>{clinic.venue}</span>
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm ${hasRsvp ? "btn-secondary" : "btn-primary"}`}
                        disabled={hasRsvp}
                        onClick={() => rsvpClinic(clinic.id)}
                      >
                        {hasRsvp ? "Seat Reserved" : "Reserve a Seat (RSVP)"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <MaterialReaderModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="container section">Loading UCS Knowledge Vault...</div>}>
      <VaultHomeContent />
    </Suspense>
  );
}
