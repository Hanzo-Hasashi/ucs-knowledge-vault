import type { Metadata } from "next";
import { Suspense } from "react";
import { Fira_Code, Josefin_Sans, Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { VaultProvider } from "@/lib/vault-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-josefin",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const fira = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fira",
  display: "swap",
});

export const metadata: Metadata = {
  title: "UCS Knowledge Vault — University of Zambia Computer Science Society",
  description:
    "Official academic archive for UNZA Computing & Informatics students (Years 2, 3 & 4): verified past papers, lecture notes, lab manuals, marking schemes, CA/GPA calculator, and study clinics.",
  icons: {
    icon: "/logo.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${josefin.variable} ${poppins.variable} ${fira.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>
          <VaultProvider>
            <div className="app-shell">
              <Suspense fallback={<header className="navbar"><div className="container navbar-inner" /></header>}>
                <Navbar />
              </Suspense>
              <main className="app-main">{children}</main>
              <Footer />
            </div>
          </VaultProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
