import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getUserBySub, saveUserProgress } from "@/lib/auth/user-store";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const record = await getUserBySub(session.sub);
  return NextResponse.json(
    {
      sub: session.sub,
      progress: record?.progress || null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      bookmarks?: string[];
      revisedTopics?: string[];
      revisedQuestions?: string[];
      completedConcepts?: string[];
      completedDSAProblems?: string[];
    };

    const result = await saveUserProgress(session.sub, {
      bookmarks: Array.isArray(body.bookmarks) ? body.bookmarks : [],
      revisedTopics: Array.isArray(body.revisedTopics) ? body.revisedTopics : [],
      revisedQuestions: Array.isArray(body.revisedQuestions) ? body.revisedQuestions : [],
      completedConcepts: Array.isArray(body.completedConcepts) ? body.completedConcepts : [],
      completedDSAProblems: Array.isArray(body.completedDSAProblems) ? body.completedDSAProblems : [],
    });

    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Invalid progress payload" }, { status: 400 });
  }
}
