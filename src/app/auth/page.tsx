"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LogIn, ShieldCheck, UserPlus } from "lucide-react";
import { useVault } from "@/lib/vault-store";
import type { ProgramStream } from "@/lib/types";

export default function AuthPage() {
  const router = useRouter();
  const { mode, signInWithPassword, signUpStudent, signInDemoCoordinator } = useVault();

  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [computerNumber, setComputerNumber] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState(2);
  const [programStream, setProgramStream] = useState<ProgramStream>("CS");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);

    if (authTab === "signin") {
      const res = await signInWithPassword(email.trim(), password);
      setBusy(false);
      if (!res.ok) {
        setError(res.error || "Sign in failed.");
      } else {
        router.push("/");
      }
    } else {
      const res = await signUpStudent({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        computerNumber: computerNumber.trim(),
        yearOfStudy,
        programStream,
      });
      setBusy(false);
      if (!res.ok) {
        setError(res.error || "Registration failed.");
      } else {
        setMessage(res.message || "Registration complete!");
        if (mode === "demo") router.push("/");
      }
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 480 }}>
        <div className="surface stack-md" style={{ padding: 30 }}>
          <div style={{ textAlign: "center" }} className="stack-sm">
            <div style={{ margin: "0 auto" }}>
              <Image src="/logo.png" alt="UCS Logo" width={48} height={48} />
            </div>
            <h1 style={{ fontSize: "1.6rem" }}>UCS Knowledge Vault Account</h1>
            <p className="muted-text" style={{ fontSize: "0.84rem" }}>
              Sync your exam bookmarks, upload past papers to Supabase Storage, or manage the
              archive as Academics Coordinator.
            </p>
          </div>

          <div className="tabs-row" style={{ marginBottom: 4 }}>
            <button
              type="button"
              className={`tab-btn ${authTab === "signin" ? "active" : ""}`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => setAuthTab("signin")}
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${authTab === "signup" ? "active" : ""}`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => setAuthTab("signup")}
            >
              <UserPlus size={15} />
              <span>Student Sign Up</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="stack-md">
            {authTab === "signup" && (
              <>
                <div>
                  <label className="field-label" htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    className="field-input"
                    placeholder="e.g. Mulenga Bwalya"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-grid-2">
                  <div>
                    <label className="field-label" htmlFor="auth-comp">UNZA Computer No.</label>
                    <input
                      id="auth-comp"
                      type="text"
                      required
                      className="field-input font-mono"
                      placeholder="2024012345"
                      value={computerNumber}
                      onChange={(e) => setComputerNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="auth-year">Year of Study</label>
                    <select
                      id="auth-year"
                      className="select-control"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(Number(e.target.value))}
                    >
                      <option value={1}>Year 1 (NS → CS)</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                      <option value={4}>Year 4</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="field-label" htmlFor="auth-stream">Program Stream</label>
                  <select
                    id="auth-stream"
                    className="select-control"
                    value={programStream}
                    onChange={(e) => setProgramStream(e.target.value as ProgramStream)}
                  >
                    <option value="CS">CS — Bachelor of Computer Science</option>
                    <option value="SE">SE — Bachelor of Software Engineering</option>
                    <option value="CSE">CSE — Computer Systems Engineering</option>
                    <option value="CNIS">CNIS — Computer Networks &amp; InfoSec</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="field-label" htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                required
                className="field-input"
                placeholder="name@cs.unza.zm or your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="auth-pass">Password</label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={6}
                className="field-input"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <div className="notice-banner warning">{error}</div>}
            {message && <div className="notice-banner">{message}</div>}

            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy
                ? "Please wait..."
                : authTab === "signin"
                ? "Sign In to Vault"
                : "Create Student Account"}
            </button>
          </form>

          {mode === "demo" && (
            <div
              style={{
                paddingTop: 14,
                borderTop: "1px solid var(--border-hairline)",
                textAlign: "center",
              }}
              className="stack-sm"
            >
              <span className="muted-text" style={{ fontSize: "0.78rem" }}>
                Running in local preview before Supabase keys are added?
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  signInDemoCoordinator();
                  router.push("/coordinator");
                }}
              >
                <ShieldCheck size={14} />
                <span>Quick Sign-In as Academics Coordinator (Demo)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
