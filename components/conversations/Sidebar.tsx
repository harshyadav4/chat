"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { ConversationListItem } from "@/components/conversations/ConversationListItem";
import { NewConversationDialog } from "@/components/conversations/NewConversationDialog";
import { useConversations } from "@/hooks/useConversations";
import { useOnlineUsers } from "@/components/PresenceProvider";
import { signOutAction } from "@/app/actions/auth";
import type { ConversationSummary, Profile } from "@/lib/types";

interface SidebarProps {
  currentUser: Profile;
  initialSummaries: ConversationSummary[];
}

export function Sidebar({ currentUser, initialSummaries }: SidebarProps) {
  const summaries = useConversations(initialSummaries);
  const online = useOnlineUsers();
  const pathname = usePathname();
  const [filter, setFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const inChat = pathname?.startsWith("/chat/");

  const filtered = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return summaries;
    return summaries.filter(
      (s) =>
        s.peer.display_name.toLowerCase().includes(term) ||
        s.peer.username.toLowerCase().includes(term),
    );
  }, [summaries, filter]);

  return (
    <aside
      className={`${
        inChat ? "hidden md:flex" : "flex"
      } relative h-full w-full shrink-0 flex-col border-r border-black/10 bg-white md:w-80 lg:w-96 dark:border-white/10 dark:bg-[#17212b]`}
    >
      <header className="flex items-center gap-3 border-b border-black/10 px-3 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] dark:border-white/10">
        <Avatar
          name={currentUser.display_name}
          seed={currentUser.id}
          src={currentUser.avatar_url}
          size={40}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{currentUser.display_name}</p>
          <p className="truncate text-xs text-neutral-500">
            @{currentUser.username}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          title="New chat"
          aria-label="New chat"
          className="rounded-full p-2.5 text-[#3390ec] transition hover:bg-[#3390ec]/10"
        >
          <ComposeIcon />
        </button>

        <form action={signOutAction}>
          <button
            type="submit"
            title="Log out"
            aria-label="Log out"
            className="rounded-full p-2 text-neutral-500 transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            <LogoutIcon />
          </button>
        </form>
      </header>

      <div className="p-2">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search"
          className="w-full rounded-full bg-black/5 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3390ec]/40 dark:bg-white/5"
        />
      </div>

      <nav className="flex-1 overflow-y-auto scroll-slim">
        {summaries.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-neutral-500">
            No conversations yet.
            <br />
            Tap the compose button to start one.
          </div>
        )}
        {summaries.length > 0 && filtered.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-neutral-500">
            No matches for “{filter}”.
          </div>
        )}
        {filtered.map((summary) => (
          <ConversationListItem
            key={summary.id}
            summary={summary}
            active={pathname === `/chat/${summary.id}`}
            online={online.has(summary.peer.id)}
          />
        ))}
      </nav>

      {/* Floating "New chat" button — large, reachable tap target on mobile. */}
      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        aria-label="New chat"
        className="absolute bottom-5 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#3390ec] text-white shadow-lg transition hover:bg-[#2b80d6] md:hidden"
      >
        <ComposeIcon />
      </button>

      {dialogOpen && (
        <NewConversationDialog
          onClose={() => setDialogOpen(false)}
          currentUserId={currentUser.id}
        />
      )}
    </aside>
  );
}

function ComposeIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
