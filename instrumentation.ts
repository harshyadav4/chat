/**
 * Runs once when the server starts. Node.js < 22 has no global WebSocket, which
 * supabase-js's realtime client requires when constructed in Server Components.
 * The Edge runtime already provides WebSocket, so only polyfill on Node.
 */
export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    typeof globalThis.WebSocket === "undefined"
  ) {
    const { WebSocket } = await import("ws");
    globalThis.WebSocket = WebSocket as unknown as typeof globalThis.WebSocket;
  }
}
