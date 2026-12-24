"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, FolderOpen } from "lucide-react";
import { useVault } from "@/lib/vault-store";
import { MaterialCard } from "@/components/MaterialCard";
import { MaterialReaderModal } from "@/components/MaterialReaderModal";
import type { VaultMaterial } from "@/lib/types";

export default function BookmarksPage() {
  const { materials, bookmarks, user } = useVault();
  const [previewMaterial, setPreviewMaterial] = useState<VaultMaterial | null>(null);

  const savedMaterials = useMemo(
    () =>
      materials.filter(
        (m) => m.status === "approved" && bookmarks.includes(m.id)
      ),
    [materials, bookmarks]
  );

  return (
    <section className="section">
      <div className="container stack-lg">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-kicker">Personal Revision Pack</div>
            <h1 className="section-title" style={{ fontSize: "clamp(1.85rem, 3vw, 2.4rem)" }}>
              Saved Study Materials
            </h1>
            <p className="muted-text" style={{ marginTop: 6 }}>
              {user
                ? `Synced to ${user.full_name}'s study pack.`
                : "Saved locally in your browser. Sign in to sync your revision pack across devices."}
            </p>
          </div>
          {!user && (
            <Link href="/auth" className="btn btn-primary btn-sm">
              Sign In to Sync
            </Link>
          )}
        </div>

        {savedMaterials.length > 0 ? (
          <div className="materials-grid">
            {savedMaterials.map((mat) => (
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
              <Bookmark size={34} />
            </div>
            <h2 style={{ fontSize: "1.2rem" }}>Your study pack is empty</h2>
            <p className="muted-text" style={{ maxWidth: "46ch", margin: "0 auto" }}>
              Bookmark past papers, cheat sheets, and lab guides anywhere in the Vault to
              build your exam revision shortlist.
            </p>
            <div style={{ marginTop: 12 }}>
              <Link href="/" className="btn btn-primary btn-sm">
                <FolderOpen size={14} />
                <span>Browse the Vault</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      <MaterialReaderModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />
    </section>
  );
}
