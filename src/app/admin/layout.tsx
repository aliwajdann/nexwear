import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

const adminEmails = [
  "aliwajdan.it@gmail.com",
  "mominabbasminhas5@gmail.com",
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  const userEmail = user?.emailAddresses[0]?.emailAddress;

  if (!user || !userEmail || !adminEmails.includes(userEmail)) {
    return (
      <div className="mt-24 md:mt-30 px-4 pb-16">
        <div className="mx-auto max-w-md rounded-2xl border border-champagne/40 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <ShieldAlert size={26} />
          </div>
          <h1 className="mb-2 text-2xl">Access Denied</h1>
          <p className="text-black/60">
            This area is only available to Zellm administrators.
          </p>
          <Link href="/" className="admin-btn-primary mt-6">
            Back to store
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}