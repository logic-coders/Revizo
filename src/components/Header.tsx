"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import SearchModal from "./SearchModal";
import { useState, useEffect } from "react";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const isCoreCS = pathname?.startsWith("/core-cs");

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);

    // Register Service Worker for PWA / Offline Mode
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("Service Worker registered.", reg))
        .catch((err) => console.error("Service Worker registration failed:", err));
    }

    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <header className="header header-glass">
        <div className="header-content">
          <div className="header-left-group">
            <Link href="/" className="logo">
              <Image src="/logo.jpg" alt="Revizo Logo" width={36} height={36} className="logo-icon" />
              <span>Revizo</span>
            </Link>

            <nav className="header-nav" aria-label="Primary Sections">
              <Link
                href="/"
                className={`header-nav-link ${!isCoreCS ? "active" : ""}`}
              >
                Interview Prep
              </Link>
              <Link
                href="/core-cs/"
                className={`header-nav-link ${isCoreCS ? "active" : ""}`}
              >
                Core CS
                <span className="header-nav-pill">8 Subjects</span>
              </Link>
            </nav>
          </div>

          <div className="header-actions">
            <button
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className="search-text">Search topics & questions...</span>
              <span className="search-shortcut">
                <kbd>⌘</kbd>
                <kbd>K</kbd>
              </span>
            </button>

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </header>

      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}
