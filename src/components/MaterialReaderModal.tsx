"use client";

import React, { useEffect, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";
import type { VaultMaterial } from "@/lib/types";
import { useVault } from "@/lib/vault-store";

interface MaterialReaderModalProps {
  material: VaultMaterial | null;
  onClose: () => void;
}

export function MaterialReaderModal({ material, onClose }: MaterialReaderModalProps) {
  const { bookmarks, toggleBookmark, recordDownload } = useVault();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!material) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [material, onClose]);

  if (!material) return null;

  const isSaved = bookmarks.includes(material.id);
  const isPdfUrl =
    Boolean(material.file_url) &&
    (material.file_type === "application/pdf" ||
      material.file_name?.toLowerCase().endsWith(".pdf") ||
      material.file_url?.startsWith("data:application/pdf"));
  const isImageUrl =
    Boolean(material.file_url) &&
    (material.file_type?.startsWith("image/") ||
      /\.(png|jpe?g|webp)$/i.test(material.file_name || ""));

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/courses/${encodeURIComponent(material.course_code)}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="stack-sm" style={{ minWidth: 0 }}>
            <div className="flex-row flex-wrap">
              <span className="badge badge-code">{material.course_code}</span>
              <span className="badge badge-neutral">Year {material.year_level}</span>
              <span className="badge badge-orange">{material.category}</span>
              {material.exam_type && (
                <span className="badge badge-neutral">{material.exam_type}</span>
              )}
              {material.is_verified && (
                <span className="badge badge-verified">
                  <CheckCircle2 size={12} />
                  UCS Verified
                </span>
              )}
            </div>
            <h2 id="reader-modal-title" style={{ fontSize: "1.35rem" }}>
              {material.title}
            </h2>
            <p className="muted-text" style={{ fontSize: "0.8rem" }}>
              {material.academic_year} · {material.term} · Uploaded by{" "}
              <strong style={{ color: "var(--text-primary)" }}>{material.uploader_name}</strong>
              {material.file_size ? ` · ${material.file_size}` : ""}
            </p>
          </div>

          <button
            id="close-reader-modal"
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close document preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body stack-md">
          {material.description && (
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              {material.description}
            </p>
          )}

          {isPdfUrl && material.file_url ? (
            <div
              style={{
                width: "100%",
                height: "56vh",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                border: "1px solid var(--border-hairline)",
                background: "#ffffff",
              }}
            >
              <iframe
                src={material.file_url}
                title={material.title}
                style={{ width: "100%", height: "100%", border: 0 }}
              />
            </div>
          ) : isImageUrl && material.file_url ? (
            <div style={{ textAlign: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={material.file_url}
                alt={material.title}
                style={{
                  maxWidth: "100%",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-hairline)",
                }}
              />
            </div>
          ) : material.study_preview ? (
            <div className="stack-sm">
              <div className="flex-row" style={{ fontSize: "0.78rem", color: "var(--ucs-teal)", fontWeight: 600 }}>
                <FileText size={14} />
                <span>Interactive Study Extract &amp; Revision Guide</span>
              </div>
              <pre className="reader-paper">{material.study_preview}</pre>
            </div>
          ) : material.external_url ? (
            <div className="empty-box stack-sm">
              <p style={{ fontWeight: 600 }}>Hosted External Academic Resource</p>
              <p className="muted-text">
                This resource is linked from Google Drive, GitHub, or YouTube. Open it directly below.
              </p>
              <div style={{ marginTop: 8 }}>
                <a
                  href={material.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <ExternalLink size={15} />
                  <span>Open External Resource</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="empty-box">
              <p className="muted-text">No inline preview text attached. Use Download below to access this material.</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <div className="flex-row flex-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => toggleBookmark(material.id)}
            >
              {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              <span>{isSaved ? "Saved in Study Pack" : "Save for Revision"}</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleCopyLink}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? "Course Link Copied" : "Copy Share Link"}</span>
            </button>
          </div>

          <div className="flex-row">
            {material.external_url && (
              <a
                href={material.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={14} />
                <span>Open Link</span>
              </a>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => recordDownload(material)}
            >
              <Download size={14} />
              <span>{material.file_url ? "Download PDF" : "Download Study Guide"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
