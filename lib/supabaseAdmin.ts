import { createClient, SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null | undefined;

/**
 * Server-only Supabase client using the service role key, used to broadcast
 * realtime chat events (new message, read receipt, delete, edit) from API
 * routes. Returns null if not configured — every call site must treat
 * broadcasting as best-effort and never let a missing/failed broadcast break
 * the actual API response (the message is already saved in Postgres either
 * way; Realtime is a delivery-speed optimization, not the source of truth).
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (adminClient !== undefined) return adminClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    adminClient = null;
    return null;
  }

  adminClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
  return adminClient;
}

export function chatChannelName(conversationId: string) {
  return `chat:${conversationId}`;
}

/**
 * Broadcasts a chat event over Realtime. Uses the channel's httpSend()
 * explicitly (a plain REST call, no persistent socket) since this runs
 * inside a short-lived serverless function — there's no long-running
 * connection to reuse, so the older implicit send() only added a runtime
 * warning for no benefit. Best-effort: the message is already saved in
 * Postgres before this ever runs, so a failed broadcast here just means a
 * subscriber falls back to the slow backup poll instead of instant delivery.
 */
export async function broadcastChatEvent(conversationId: string, event: string, payload: unknown) {
  try {
    const supabase = getSupabaseAdminClient();
    if (!supabase) return;
    const channel = supabase.channel(chatChannelName(conversationId));
    await channel.httpSend(event, payload);
  } catch (err) {
    console.error("[realtime] broadcast failed:", err);
  }
}
