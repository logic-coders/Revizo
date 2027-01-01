"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "./AuthProvider";
import SearchModal from "./SearchModal";
import { useState, useEffect, useRef } from "react";
import { FiSun, FiMoon } from "react-icons/fi";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading, signOut } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isCoreCS = pathname?.startsWith("/core-cs");
  const isCompanies = pathname?.startsWith("/company-interviews");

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

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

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
                className={`header-nav-link ${!isCoreCS && !isCompanies ? "active" : ""}`}
              >
                Interview Prep
              </Link>
              <Link
                href="/core-cs/"
                className={`header-nav-link ${isCoreCS ? "active" : ""}`}
              >
                Core CS
              </Link>
              <Link
                href="/company-interviews/"
                className={`header-nav-link ${isCompanies ? "active" : ""}`}
              >
                Companies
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

            {!authLoading &&
              (user ? (
                <div className="header-profile-wrap" ref={profileMenuRef}>
                  <button
                    type="button"
                    className="header-profile-trigger"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-label="Account menu"
                    aria-expanded={profileMenuOpen}
                    aria-haspopup="menu"
                    title={user.name}
                  >
                    {user.picture && !avatarFailed ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.picture}
                        alt={user.name}
                        className="header-profile-avatar-img"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                      />
                    ) : (
                      <span className="header-profile-initial">
                        {(user.name || user.email || "U").charAt(0).toUpperCase()}
                      </span>
                    )}
                  </button>

                  {profileMenuOpen && (
                    <div className="header-profile-menu" role="menu">
                      <div className="header-profile-header">
                        <div className="header-profile-header-text">
                          <div className="header-profile-name">{user.name}</div>
                          <div className="header-profile-email">{user.email}</div>
                        </div>
                        <button
                          type="button"
                          className="auth-close-btn auth-close-btn-sm"
                          onClick={() => setProfileMenuOpen(false)}
                          aria-label="Close account menu"
                          title="Close"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="header-profile-divider" />
                      <Link
                        href="/account/"
                        className="header-profile-item"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        <span>Account &amp; Cloud Sync</span>
                      </Link>
                      <button
                        type="button"
                        className="header-profile-item header-profile-item-danger"
                        role="menuitem"
                        onClick={async () => {
                          setProfileMenuOpen(false);
                          await signOut();
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login/" className="header-google-btn" title="Continue with Google">
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span className="header-google-label">Sign in</span>
                </Link>
              ))}

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <FiSun size={16} /> : <FiMoon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}
