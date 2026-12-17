"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "You cancelled Google sign-in. Click below to try again whenever you're ready.",
  invalid_state: "Your sign-in session expired or had an invalid state token. Please try again.",
  missing_oauth_params: "Google did not return a valid authorization code. Please try again.",
  token_exchange_failed: "Could not complete token exchange with Google. Please retry.",
  missing_id_token: "Google did not issue a valid ID token. Please retry.",
  verification_failed: "Could not verify your Google ID token signature or claims. Please try again.",
  oauth_not_configured:
    "Google OAuth environment variables (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, AUTH_SECRET) are not configured on this deployment yet.",
  oauth_provider_error: "Google returned an authentication error. Please try again.",
};

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function LoginCardContent() {
  const searchParams = useSearchParams();
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const [redirecting, setRedirecting] = useState(false);

  const errorKey = searchParams.get("error");
  const errorText = errorKey ? ERROR_MESSAGES[errorKey] || ERROR_MESSAGES.oauth_provider_error : null;
  const rawNext = searchParams.get("next") || "/";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const handleGoogleClick = () => {
    setRedirecting(true);
    signInWithGoogle(safeNext);
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-card">
        <div className="auth-card-badge">Google OIDC Sign-In</div>
        <h1 className="auth-card-title">Sign in to Revizo</h1>
        <p className="auth-card-sub">
          Sync your interview bookmarks, DSA progress, and System Design notes across your MacBook and iPhone.
        </p>

        {errorText && (
          <div className="auth-alert-error" role="alert">
            <strong>Sign-in issue:</strong> {errorText}
          </div>
        )}

        {loading ? (
          <div className="auth-status-box">Checking your session...</div>
        ) : user ? (
          <div className="auth-signedin-box">
            <div className="auth-user-row">
              {user.picture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.picture} alt={user.name} className="auth-avatar-lg" />
              )}
              <div>
                <div className="auth-user-name">{user.name}</div>
                <div className="auth-user-email">{user.email}</div>
              </div>
            </div>
            <div className="auth-actions-stack">
              <Link href="/account/" className="auth-primary-link">
                Go to Account &amp; Sync
              </Link>
              <button type="button" className="auth-secondary-btn" onClick={signOut}>
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="google-signin-btn"
            onClick={handleGoogleClick}
            disabled={redirecting}
          >
            <GoogleIcon />
            <span>{redirecting ? "Redirecting to Google..." : "Continue with Google"}</span>
          </button>
        )}

        <div className="auth-security-note">
          Secured with OAuth 2.0 PKCE, verified Google ID tokens (RS256 JWKS), and HTTP-only signed session cookies.
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="auth-page-wrap"><div className="auth-card">Loading...</div></div>}>
      <LoginCardContent />
    </Suspense>
  );
}
