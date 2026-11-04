// Test: the extension loads and registers its provider (Risk 2 gate — a dangling
// import after cleanup would silently remove every kiro-acp model from pi).
// Run: test/run-all.sh test/extension-load.test.ts

import { KIRO_ACP_PROVIDER } from "../overflow.ts";

function assert(condition: unknown, label: string): void {
  if (!condition) {
    console.error(`✗ ${label}`);
    process.exit(1);
  }
  console.log(`✓ ${label}`);
}

const events: string[] = [];
type Handler = (event: unknown, ctx: unknown) => unknown;
const handlers = new Map<string, Handler[]>();
const providers: Array<{ id: string; config: any }> = [];

const pi = {
  on(event: string, handler: Handler) {
    events.push(event);
    handlers.set(event, [...(handlers.get(event) ?? []), handler]);
  },
  registerProvider(id: string, config: any) {
    providers.push({ id, config });
  },
} as any;

const register = (await import("../index.ts")).default;
assert(
  typeof register === "function",
  "index.ts exports a default registration function",
);

register(pi);

assert(
  providers.length === 1,
  "registration registers exactly one provider synchronously",
);
assert(providers[0].id === KIRO_ACP_PROVIDER, "the provider id is kiro-acp");

const config = providers[0].config;
assert(config.models.length > 0, "the provider ships fallback models");
assert(
  config.models.every((m: any) => typeof m.id === "string" && m.id),
  "every model has an id",
);
assert(
  typeof config.streamSimple === "function",
  "the provider exposes streamSimple",
);
assert(
  config.usage &&
    config.usage.id === KIRO_ACP_PROVIDER &&
    typeof config.usage.fetchUsage === "function",
  "the provider registers a usage fetcher for /usage",
);

for (const event of [
  "session_start",
  "turn_start",
  "message_start",
  "context",
  "session_shutdown",
]) {
  assert(events.includes(event), `the extension subscribes to ${event}`);
}

// /resume, /new, fork and branch change the omp session id without a new
// session_start; streams for the new id must still resolve this runtime.
const emit = async (event: string, sessionId: string) => {
  const ctx = { sessionManager: { getSessionId: () => sessionId } };
  for (const handler of handlers.get(event) ?? []) await handler({ type: event }, ctx);
};
const streamFor = (sessionId: string) => () =>
  config.streamSimple(config.models[0], { messages: [] }, { sessionId });
const resolveError = (run: () => unknown): string | undefined => {
  try {
    run();
    return undefined;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
};

await emit("session_start", "session-a");
for (const [event, sessionId] of [
  ["session_switch", "session-b"],
  ["session_branch", "session-c"],
] as const) {
  const previous = event === "session_switch" ? "session-a" : "session-b";
  await emit(event, sessionId);
  assert(
    resolveError(streamFor(previous))?.includes("No kiro-acp runtime registered"),
    `${event} releases the previous session id`,
  );
  assert(
    resolveError(streamFor(sessionId)) === undefined,
    `${event} binds the runtime to the new session id`,
  );
}

console.log("✓ all extension-load tests passed");
// Model discovery spawns kiro-cli in the background; nothing here waits on it.
process.exit(0);
