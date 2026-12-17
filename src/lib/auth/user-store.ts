import { fetchFromS3, uploadToS3 } from "@/lib/s3";

export interface UserProgressData {
  bookmarks: string[];
  revisedTopics: string[];
  revisedQuestions: string[];
  completedConcepts: string[];
  completedDSAProblems: string[];
  updatedAt: string;
}

export interface StoredUserRecord {
  sub: string;
  provider: "google";
  email: string;
  name: string;
  picture?: string;
  createdAt: string;
  lastLoginAt: string;
  progress: UserProgressData;
}

function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID?.trim() &&
      process.env.AWS_SECRET_ACCESS_KEY?.trim() &&
      (process.env.S3_BUCKET_NAME?.trim() || process.env.AWS_BUCKET_NAME?.trim())
  );
}

function userKey(sub: string): string {
  const safeSub = sub.replace(/[^a-zA-Z0-9_-]/g, "");
  return `users/google_${safeSub}.json`;
}

function emptyProgress(): UserProgressData {
  return {
    bookmarks: [],
    revisedTopics: [],
    revisedQuestions: [],
    completedConcepts: [],
    completedDSAProblems: [],
    updatedAt: new Date().toISOString(),
  };
}

export async function getUserBySub(sub: string): Promise<StoredUserRecord | null> {
  if (!isS3Configured()) return null;
  try {
    const raw = await fetchFromS3(userKey(sub));
    if (!raw) return null;
    return JSON.parse(raw) as StoredUserRecord;
  } catch {
    return null;
  }
}

/**
 * Creates a new user record on first Google sign-in, or updates lastLoginAt and
 * profile metadata for returning users—always keyed by Google's immutable `sub`.
 */
export async function upsertGoogleUser(profile: {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}): Promise<{ user: StoredUserRecord; isNewUser: boolean; persisted: boolean }> {
  const now = new Date().toISOString();
  const existing = await getUserBySub(profile.sub);

  const record: StoredUserRecord = existing
    ? {
        ...existing,
        email: profile.email,
        name: profile.name,
        picture: profile.picture || existing.picture,
        lastLoginAt: now,
      }
    : {
        sub: profile.sub,
        provider: "google",
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        createdAt: now,
        lastLoginAt: now,
        progress: emptyProgress(),
      };

  if (!isS3Configured()) {
    return { user: record, isNewUser: !existing, persisted: false };
  }

  try {
    await uploadToS3(userKey(profile.sub), JSON.stringify(record, null, 2), "application/json");
    return { user: record, isNewUser: !existing, persisted: true };
  } catch (err) {
    console.error("Failed to persist user record to S3:", err);
    return { user: record, isNewUser: !existing, persisted: false };
  }
}

export async function saveUserProgress(
  sub: string,
  progress: Omit<UserProgressData, "updatedAt">
): Promise<{ saved: boolean; progress: UserProgressData }> {
  const nextProgress: UserProgressData = {
    bookmarks: Array.from(new Set(progress.bookmarks)),
    revisedTopics: Array.from(new Set(progress.revisedTopics)),
    revisedQuestions: Array.from(new Set(progress.revisedQuestions)),
    completedConcepts: Array.from(new Set(progress.completedConcepts)),
    completedDSAProblems: Array.from(new Set(progress.completedDSAProblems)),
    updatedAt: new Date().toISOString(),
  };

  if (!isS3Configured()) {
    return { saved: false, progress: nextProgress };
  }

  const existing = await getUserBySub(sub);
  if (!existing) {
    return { saved: false, progress: nextProgress };
  }

  const updated: StoredUserRecord = {
    ...existing,
    progress: nextProgress,
  };
  await uploadToS3(userKey(sub), JSON.stringify(updated, null, 2), "application/json");
  return { saved: true, progress: nextProgress };
}
