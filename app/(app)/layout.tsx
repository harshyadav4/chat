import { redirect } from "next/navigation";
import { getConversationSummaries, getCurrentProfile } from "@/lib/queries";
import { Sidebar } from "@/components/conversations/Sidebar";
import { PresenceProvider } from "@/components/PresenceProvider";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const summaries = await getConversationSummaries();

  return (
    <PresenceProvider userId={profile.id}>
      <div className="flex h-dvh overflow-hidden">
        <Sidebar currentUser={profile} initialSummaries={summaries} />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </PresenceProvider>
  );
}
