"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Library, Search } from "lucide-react";
import { useVault } from "@/lib/vault-store";
import { STREAM_LABELS, type ProgramStream, type YearLevel } from "@/lib/types";

export default function CoursesDirectoryPage() {
  const { courses, materials } = useVault();
  const [yearFilter, setYearFilter] = useState<"All" | YearLevel>("All");
  const [streamFilter, setStreamFilter] = useState<"All" | ProgramStream>("All");
  const [search, setSearch] = useState("");

  const approvedMaterials = useMemo(
    () => materials.filter((m) => m.status === "approved"),
    [materials]
  );

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchY = yearFilter === "All" || c.year_level === yearFilter;
      const matchS = streamFilter === "All" || c.streams.includes(streamFilter);
      const matchQ =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return matchY && matchS && matchQ;
    });
  }, [courses, yearFilter, streamFilter, search]);

  const groupedByYear = useMemo(() => {
    return ([2, 3, 4] as YearLevel[])
      .map((yr) => ({
        year: yr,
        items: filteredCourses.filter((c) => c.year_level === yr),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredCourses]);

  return (
    <section className="section">
      <div className="container stack-lg">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-kicker">UNZA Computing &amp; Informatics Curriculum</div>
            <h1 className="section-title" style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.5rem)" }}>
              2nd, 3rd &amp; 4th Year Course Directory
            </h1>
            <p className="muted-text" style={{ marginTop: 8, maxWidth: "64ch" }}>
              Every course hub bundles verified past papers, lecture slides, lab guides,
              exam strategy tips, and the matching physical CS Department Library shelf code.
            </p>
          </div>
          <Link href="/contribute" className="btn btn-primary btn-sm">
            Upload Course Material
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div style={{ flex: "1 1 240px", position: "relative" }}>
            <Search
              size={16}
              color="var(--text-muted)"
              style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              id="courses-search-input"
              type="text"
              className="field-input"
              style={{ paddingLeft: 36 }}
              placeholder="Filter by code or topic (e.g. CSC 3301, Databases, AI)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="chip-group">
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

          <div className="chip-group">
            {(["All", "CS", "SE", "CSE", "CNIS"] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`chip ${streamFilter === st ? "active" : ""}`}
                onClick={() => setStreamFilter(st)}
                title={st === "All" ? "All streams" : STREAM_LABELS[st].full}
              >
                {st === "All" ? "All Streams" : st}
              </button>
            ))}
          </div>
        </div>

        {groupedByYear.length > 0 ? (
          groupedByYear.map(({ year, items }) => (
            <div key={year} className="stack-md">
              <div className="flex-between">
                <h2 style={{ fontSize: "1.4rem" }}>
                  Year {year} —{" "}
                  {year === 2
                    ? "Core Computer Science Foundations"
                    : year === 3
                    ? "Systems, Paradigms & Engineering"
                    : "Honours, AI, Security & Capstone"}
                </h2>
                <span className="font-mono muted-text" style={{ fontSize: "0.78rem" }}>
                  {items.length} courses
                </span>
              </div>

              <div className="courses-grid">
                {items.map((course) => {
                  const matCount = approvedMaterials.filter(
                    (m) => m.course_code === course.code
                  ).length;

                  return (
                    <Link
                      key={course.id}
                      href={`/courses/${encodeURIComponent(course.code)}`}
                      className="card-interactive"
                      style={{
                        padding: 20,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 14,
                      }}
                    >
                      <div>
                        <div className="flex-between" style={{ marginBottom: 10 }}>
                          <span className="badge badge-code">{course.code}</span>
                          <span className="badge badge-neutral font-mono">
                            {course.term} · {course.credits} cr
                          </span>
                        </div>
                        <h3 style={{ fontSize: "1.08rem", marginBottom: 8 }}>{course.title}</h3>
                        <p
                          style={{
                            fontSize: "0.84rem",
                            color: "var(--text-secondary)",
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {course.description}
                        </p>
                      </div>

                      <div className="stack-sm">
                        <div className="flex-row flex-wrap" style={{ gap: 6 }}>
                          <span className="badge badge-orange">{course.difficulty}</span>
                          {course.streams.map((st) => (
                            <span key={st} className="badge badge-neutral font-mono">
                              {st}
                            </span>
                          ))}
                        </div>

                        <div
                          className="flex-between"
                          style={{
                            paddingTop: 12,
                            borderTop: "1px solid var(--border-hairline)",
                            fontSize: "0.78rem",
                          }}
                        >
                          <span className="flex-row muted-text" style={{ gap: 5 }}>
                            <Library size={13} />
                            <span className="font-mono">
                              {course.library_shelf_code || "CS-LIB"}
                            </span>
                          </span>
                          <span
                            className="flex-row"
                            style={{ color: "var(--ucs-teal)", fontWeight: 600, gap: 4 }}
                          >
                            <BookOpen size={13} />
                            <span>{matCount} resources</span>
                            <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-box">
            <p className="muted-text">No courses match your filter criteria.</p>
          </div>
        )}
      </div>
    </section>
  );
}
