import { config } from "dotenv";
import ws from "ws";

// Load local Supabase credentials for integration tests.
config({ path: ".env.local" });

// Node < 22 has no global WebSocket, which supabase-js's realtime client needs.
if (typeof globalThis.WebSocket === "undefined") {
  globalThis.WebSocket = ws as unknown as typeof globalThis.WebSocket;
}
