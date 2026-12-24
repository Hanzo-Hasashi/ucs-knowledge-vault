"use client";

import React from "react";
import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Paperclip,
} from "lucide-react";
import type { VaultMaterial } from "@/lib/types";
import { useVault } from "@/lib/vault-store";

interface MaterialCardProps {
  material: VaultMaterial;
  onPreview: (material: VaultMaterial) => void;
}

export function MaterialCard({ material, onPreview }: MaterialCardProps) {
  const { bookmarks, toggleBookmark, recordDownload } = useVault();
  const isSaved = bookmarks.includes(material.id);

  return (
    <article className="card-interactive material-card">
      <div>
        <div className="flex-between">
          <div className="flex-row flex-wrap">
            <Link
              href={`/courses/${encodeURIComponent(material.course_code)}`}
              className="badge badge-code"
              title={`Open ${material.course_code} Course Hub`}
            >
              {material.course_code}
            </Link>
            <span className="badge badge-neutral">Y{material.year_level}</span>
            <span className="badge badge-orange">{material.category}</span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon"
            style={{ width: 32, height: 32 }}
            onClick={() => toggleBookmark(material.id)}
            aria-label={isSaved ? "Remove bookmark" : "Save to study pack"}
            title={isSaved ? "Saved in Study Pack" : "Save to Study Pack"}
          >
            {isSaved ? (
              <BookmarkCheck size={16} color="var(--ucs-teal)" />
            ) : (
              <Bookmark size={16} />
            )}
          </button>
        </div>

        <h3 className="material-title">{material.title}</h3>

        {material.description && (
          <p className="material-desc">{material.description}</p>
        )}
      </div>

      <div className="stack-sm">
        <div className="flex-row flex-wrap" style={{ gap: 6 }}>
          <span className="badge badge-neutral font-mono" style={{ fontSize: "0.68rem" }}>
            {material.academic_year} · {material.term}
          </span>
          {material.exam_type && (
            <span className="badge badge-neutral" style={{ fontSize: "0.68rem" }}>
              {material.exam_type}
            </span>
          )}
          {material.is_verified && (
            <span className="badge badge-verified" style={{ fontSize: "0.68rem" }}>
              <CheckCircle2 size={11} />
              Verified
            </span>
          )}
        </div>

        <div className="file-meta-bar">
          <div className="flex-row" style={{ minWidth: 0, overflow: "hidden" }}>
            <Paperclip size={13} style={{ flexShrink: 0, color: "var(--ucs-teal)" }} />
            <span className="file-meta-name">
              {material.file_name || `${material.course_code.replace(/\s+/g, "")}_Resource.pdf`}
            </span>
          </div>
          <span style={{ flexShrink: 0 }}>{material.file_size || "PDF"}</span>
        </div>

        <div className="material-footer">
          <div className="flex-row" style={{ width: "100%" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => onPreview(material)}
            >
              <Eye size={14} />
              <span>Preview</span>
            </button>
            {material.external_url && !material.file_url ? (
              <a
                href={material.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => recordDownload(material)}
              >
                <ExternalLink size={14} />
                <span>Open</span>
              </a>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => recordDownload(material)}
              >
                <Download size={14} />
                <span>Download</span>
              </button>
            )}
          </div>

          <div
            className="flex-between"
            style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}
          >
            <span>By {material.uploader_name}</span>
            <span className="font-mono">{material.downloads} downloads</span>
          </div>
        </div>
      </div>
    </article>
  );
}
