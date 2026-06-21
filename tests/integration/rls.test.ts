import { describe, it, expect, beforeAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string;

const admin = createClient<Database>(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const stamp = Date.now();

interface TestUser {
  username: string;
  email: string;
  password: string;
  display: string;
}

function makeUser(tag: string): TestUser {
  const username = `it${tag}${stamp}`.slice(0, 20);
  return {
    username,
    email: `${username}@example.com`,
    password: "supersecret123",
    display: `IT ${tag}`,
  };
}

async function createUser(u: TestUser): Promise<string> {
  const { data, error } = await admin.auth.admin.createUser({
    email: u.email,
    password: u.password,
    email_confirm: true,
    user_metadata: { username: u.username, display_name: u.display },
  });
  if (error) throw error;
  return data.user!.id;
}

async function signIn(u: TestUser): Promise<SupabaseClient<Database>> {
  const client = createClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword({
    email: u.email,
    password: u.password,
  });
  if (error) throw error;
  return client;
}

describe("RLS and conversation flow", () => {
  const a = makeUser("a");
  const b = makeUser("b");
  const c = makeUser("c");

  let idA: string;
  let idB: string;
  let idC: string;
  let clientA: SupabaseClient<Database>;
  let clientB: SupabaseClient<Database>;
  let clientC: SupabaseClient<Database>;
  let conversationId: string;

  beforeAll(async () => {
    idA = await createUser(a);
    idB = await createUser(b);
    idC = await createUser(c);
    clientA = await signIn(a);
    clientB = await signIn(b);
    clientC = await signIn(c);

    const { data, error } = await clientA.rpc("start_conversation", {
      other_user_id: idB,
    });
    if (error) throw error;
    conversationId = data as string;
  });

  it("auto-creates a profile for each new user", async () => {
    const { data } = await admin
      .from("profiles")
      .select("username")
      .eq("id", idA)
      .single();
    expect(data?.username).toBe(a.username);
  });

  it("lets a participant send and the other participant read", async () => {
    const { error: sendError } = await clientA
      .from("messages")
      .insert({ conversation_id: conversationId, sender_id: idA, body: "hi B" });
    expect(sendError).toBeNull();

    const { data } = await clientB
      .from("messages")
      .select("body")
      .eq("conversation_id", conversationId);
    expect(data?.map((m) => m.body)).toContain("hi B");
  });

  it("allows the recipient to mark messages as delivered", async () => {
    await clientB
      .from("messages")
      .update({ delivered_at: new Date().toISOString() })
      .eq("conversation_id", conversationId)
      .neq("sender_id", idB)
      .is("delivered_at", null);

    const { data } = await clientA
      .from("messages")
      .select("delivered_at")
      .eq("conversation_id", conversationId)
      .eq("sender_id", idA);
    expect(data?.length).toBeGreaterThan(0);
    expect(data?.every((m) => m.delivered_at !== null)).toBe(true);
  });

  it("hides messages from a non-participant", async () => {
    const { data } = await clientC
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId);
    expect(data).toEqual([]);
  });

  it("blocks a non-participant from posting into the conversation", async () => {
    const { error } = await clientC.from("messages").insert({
      conversation_id: conversationId,
      sender_id: idC,
      body: "intrude",
    });
    expect(error).not.toBeNull();
  });

  it("blocks spoofing another user's sender_id", async () => {
    const { error } = await clientA.from("messages").insert({
      conversation_id: conversationId,
      sender_id: idB,
      body: "spoof",
    });
    expect(error).not.toBeNull();
  });

  it("dedupes start_conversation (idempotent for the same pair)", async () => {
    const { data } = await clientB.rpc("start_conversation", {
      other_user_id: idA,
    });
    expect(data).toBe(conversationId);
  });

  it("allows the recipient to mark received messages as read", async () => {
    await clientB
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .eq("conversation_id", conversationId)
      .neq("sender_id", idB)
      .is("read_at", null);

    const { data } = await clientA
      .from("messages")
      .select("read_at")
      .eq("conversation_id", conversationId)
      .eq("sender_id", idA);
    expect(data?.length).toBeGreaterThan(0);
    expect(data?.every((m) => m.read_at !== null)).toBe(true);
  });
});
