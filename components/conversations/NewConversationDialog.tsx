"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { startConversation } from "@/app/actions/conversations";
import { Avatar } from "@/components/ui/Avatar";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import type { PeerProfile } from "@/lib/types";

interface NewConversationDialogProps {
  onClose: () => void;
  currentUserId: string;
}

/**
 * Mounted only while open (parent controls mounting), so it always starts with
 * a clean search state.
 */
export function NewConversationDialog({
  onClose,
  currentUserId,
}: NewConversationDialogProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PeerProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const term = query.trim();
    const handle = setTimeout(async () => {
      if (term.length < 1) {
        setResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data } = await createClient()
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .neq("id", currentUserId)
        .or(`username.ilike.%${term}%,display_name.ilike.%${term}%`)
        .limit(20);
      setResults(data ?? []);
      setLoading(false);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(handle);
  }, [query, currentUserId]);

  const onPick = (userId: string) => {
    setError(null);
    startTransition(async () => {
      const result = await startConversation(userId);
      if (result?.error) setError(result.error);
      else onClose();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[10vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Start a new conversation"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-[#17212b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-black/10 p-3 dark:border-white/10">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people by name or @username"
            className="w-full rounded-lg bg-black/5 px-3 py-2 outline-none focus:ring-2 focus:ring-[#3390ec]/40 dark:bg-white/5"
          />
        </div>

        {error && (
          <p className="px-4 py-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <ul className="max-h-[50vh] overflow-y-auto scroll-slim">
          {loading && (
            <li className="px-4 py-3 text-sm text-neutral-500">Searching…</li>
          )}
          {!loading && query.trim() && results.length === 0 && (
            <li className="px-4 py-3 text-sm text-neutral-500">
              No people found
            </li>
          )}
          {results.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                disabled={isPending}
                onClick={() => onPick(person.id)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/5"
              >
                <Avatar
                  name={person.display_name}
                  seed={person.id}
                  src={person.avatar_url}
                  size={40}
                />
                <div className="min-w-0">
                  <p className="truncate font-medium">{person.display_name}</p>
                  <p className="truncate text-sm text-neutral-500">
                    @{person.username}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
