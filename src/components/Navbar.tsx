"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  Compass,
  FolderArchive,
  LogIn,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Upload,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useVault } from "@/lib/vault-store";

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, isCoordinator, bookmarks, materials, signOut } = useVault();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingCount = materials.filter((m) => m.status === "pending").length;

  const links = [
    { href: "/", label: "Vault", icon: FolderArchive },
    { href: "/courses", label: "Courses", icon: BookOpen },
    { href: "/academics", label: "Academics", icon: Compass },
    { href: "/contribute", label: "Contribute", icon: Upload },
    {
      href: "/bookmarks",
      label: bookmarks.length > 0 ? `Saved (${bookmarks.length})` : "Saved",
      icon: Bookmark,
    },
    {
      href: "/coordinator",
      label: isCoordinator && pendingCount > 0 ? `Coordinator (${pendingCount})` : "Coordinator",
      icon: ShieldCheck,
    },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand-lockup" onClick={() => setMobileOpen(false)}>
          <span className="brand-logo-wrap">
            <Image
              src="/logo.png"
              alt="UNZA Computer Science Society Logo"
              width={32}
              height={32}
              style={{ objectFit: "contain" }}
              priority
            />
          </span>
          <div>
            <div className="brand-title">UCS Knowledge Vault</div>
            <div className="brand-sub">UNZA Computing &amp; Informatics</div>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${active ? "active" : ""}`}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            id="theme-toggle-btn"
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={theme === "light" ? "Dark mode" : "Light mode"}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {user ? (
            <div className="flex-row">
              <Link
                href={isCoordinator ? "/coordinator" : "/bookmarks"}
                className="btn btn-secondary btn-sm"
                title={user.email}
              >
                <span className="font-mono" style={{ fontSize: "0.75rem" }}>
                  {user.full_name.split(" ")[0]}
                </span>
              </Link>
              <button
                id="nav-signout-btn"
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => signOut()}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link id="nav-signin-link" href="/auth" className="btn btn-primary btn-sm">
              <LogIn size={14} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            id="mobile-menu-toggle"
            type="button"
            className="btn btn-secondary btn-icon nav-mobile-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${active ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
