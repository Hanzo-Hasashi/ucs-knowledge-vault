import React from "react";
import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack-sm">
            <div className="flex-row" style={{ gap: 10 }}>
              <Image
                src="/logo.png"
                alt="UCS Logo"
                width={30}
                height={30}
                style={{ objectFit: "contain" }}
              />
              <span className="brand-title">UNZA Computer Science Society</span>
            </div>
            <p className="muted-text" style={{ maxWidth: "38ch", lineHeight: 1.65 }}>
              Official digital academic archive maintained by the UCS Academics Coordinator
              in alignment with Part Four, Section 8(i) of the 2025 Revised UCS Constitution
              and the Computing &amp; Informatics Department Library.
            </p>
            <p className="font-mono muted-text" style={{ fontSize: "0.74rem" }}>
              Great East Road Campus · Lusaka, Zambia
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Vault Sections</h3>
            <ul className="footer-list">
              <li><Link href="/?year=2">Year 2 — Core Foundations</Link></li>
              <li><Link href="/?year=3">Year 3 — Systems &amp; Specialisation</Link></li>
              <li><Link href="/?year=4">Year 4 — Honours, AI &amp; Capstone</Link></li>
              <li><Link href="/courses">Full Course Directory</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Student Tools</h3>
            <ul className="footer-list">
              <li><Link href="/academics#calculator">UNZA CA &amp; GPA Calculator</Link></li>
              <li><Link href="/academics#clinics">Study Clinics &amp; Tech Debates</Link></li>
              <li><Link href="/academics#requests">Class Rep Request Desk</Link></li>
              <li><Link href="/contribute">Submit Past Papers / Notes</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Affiliations &amp; Governance</h3>
            <ul className="footer-list">
              <li>Department of Computing &amp; Informatics</li>
              <li>ICTAZ Student Affiliate Network</li>
              <li>Engineering Institution of Zambia (EIZ)</li>
              <li>
                <Link href="/coordinator" style={{ color: "var(--ucs-teal)", fontWeight: 600 }}>
                  Academics Coordinator Studio →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="flex-between flex-wrap"
          style={{ paddingTop: 20, fontSize: "0.8rem", color: "var(--text-muted)" }}
        >
          <span>© 2026–2027 The University of Zambia Computer Science Society (UCS).</span>
          <span className="font-mono" style={{ fontSize: "0.74rem" }}>
            C/O Computing &amp; Informatics · SNAS · Built for Next.js + Supabase + Vercel
          </span>
        </div>
      </div>
    </footer>
  );
}
