"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBookmarks } from "@/components/BookmarkProvider";
import { useAuth } from "@/components/AuthProvider";

interface AccountClientProps {
  user: {
    sub: string;
    email: string;
    name: string;
    picture?: string;
  };
  createdAt?: string;
  lastLoginAt?: string;
  s3Configured: boolean;
}

export default function AccountClient({
  user,
  createdAt,
  lastLoginAt,
  s3Configured,
}: AccountClientProps) {
  const router = useRouter();
  const { signOut } = useAuth();
  const {
    bookmarks,
    revisedTopics,
    revisedQuestions,
    completedConcepts,
    completedDSAProblems,
  } = useBookmarks();

  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleSyncToCloud = async () => {
    setSyncing(true);
    setSyncStatus(null);
    try {
      const res = await fetch("/api/user/progress/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookmarks: [...bookmarks],
          revisedTopics: [...revisedTopics],
          revisedQuestions: [...revisedQuestions],
          completedConcepts: [...completedConcepts],
          completedDSAProblems: [...completedDSAProblems],
        }),
      });
      if (!res.ok) {
        setSyncStatus("Failed to sync progress (401/server error).");
        return;
      }
      const data = (await res.json()) as { saved: boolean; progress: { updatedAt: string } };
      setSyncStatus(
        data.saved
          ? `Progress synced to cloud at ${new Date(data.progress.updatedAt).toLocaleTimeString()}.`
          : "Session verified! Configure AWS S3 env vars to persist across devices."
      );
    } catch {
      setSyncStatus("Network error while syncing progress.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-card auth-card-wide">
        <div className="auth-card-top">
          <div className="auth-card-badge" style={{ marginBottom: 0 }}>
            Protected Account Route
          </div>
          <button
            type="button"
            className="auth-close-btn"
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/");
              }
            }}
            aria-label="Close account page"
            title="Close"
          >
            ✕
          </button>
        </div>
        <div className="auth-user-row">
          {user.picture && !avatarFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt={user.name}
              className="auth-avatar-lg"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <div className="auth-avatar-lg auth-avatar-lg-fallback">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="auth-card-title" style={{ marginBottom: "2px" }}>
              {user.name}
            </h1>
            <div className="auth-user-email">{user.email}</div>
            <div className="auth-user-sub">Verified Google ID (`sub`): {user.sub}</div>
          </div>
        </div>

        <div className="sd-capacity-grid" style={{ marginTop: "16px" }}>
          <div className="sd-cap-cell">
            <span className="sd-cap-k">Bookmarked</span>
            <span className="sd-cap-v">{bookmarks.size}</span>
          </div>
          <div className="sd-cap-cell">
            <span className="sd-cap-k">Questions Done</span>
            <span className="sd-cap-v">{revisedQuestions.size}</span>
          </div>
          <div className="sd-cap-cell">
            <span className="sd-cap-k">Core CS Done</span>
            <span className="sd-cap-v">{completedConcepts.size}</span>
          </div>
          <div className="sd-cap-cell">
            <span className="sd-cap-k">DSA Solved</span>
            <span className="sd-cap-v">{completedDSAProblems.size}</span>
          </div>
        </div>

        {(createdAt || lastLoginAt) && (
          <div className="auth-meta-strip">
            {createdAt && <span>First Sign-In: {new Date(createdAt).toLocaleDateString()}</span>}
            {lastLoginAt && <span>Last Login: {new Date(lastLoginAt).toLocaleString()}</span>}
            <span>Storage: {s3Configured ? "S3 Persistent" : "Stateless Cookie"}</span>
          </div>
        )}

        {syncStatus && <div className="auth-alert-success">{syncStatus}</div>}

        <div className="auth-actions-row">
          <button
            type="button"
            className="auth-primary-btn"
            onClick={handleSyncToCloud}
            disabled={syncing}
          >
            {syncing ? "Syncing..." : "Sync Local Progress to Cloud"}
          </button>
          <Link href="/" className="auth-secondary-link">
            Back to Subjects
          </Link>
          <button type="button" className="auth-secondary-btn" onClick={signOut}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
