import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { getUserBySub } from "@/lib/auth/user-store";
import AccountClient from "@/components/AccountClient";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login/?next=/account/");
  }

  const record = await getUserBySub(session.sub);
  const s3Configured = Boolean(
    process.env.AWS_ACCESS_KEY_ID?.trim() &&
      process.env.AWS_SECRET_ACCESS_KEY?.trim() &&
      (process.env.S3_BUCKET_NAME?.trim() || process.env.AWS_BUCKET_NAME?.trim())
  );

  return (
    <AccountClient
      user={{
        sub: session.sub,
        email: session.email,
        name: session.name,
        picture: session.picture,
      }}
      createdAt={record?.createdAt}
      lastLoginAt={record?.lastLoginAt}
      s3Configured={s3Configured}
    />
  );
}
