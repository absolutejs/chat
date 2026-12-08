export type * from "./contracts.js";
import type { ChatAdapter, ChatSyncStore } from "./contracts.js";

/** Read and commit one batch. The host controls retries and the history available on resync. */
export async function syncChatPage(
  adapter: ChatAdapter,
  store: ChatSyncStore,
): Promise<"unsupported" | "expired" | "applied" | "unchanged" | "conflict"> {
  if (!adapter.readChanges) return "unsupported";
  const checkpoint = await store.getCheckpoint(adapter.account);
  const page = await adapter.readChanges(checkpoint);
  if (page.kind === "expired") return "expired";
  if (page.nextCheckpoint === checkpoint) {
    if (page.changes.length)
      throw new Error(
        "Chat adapter returned changes without advancing the checkpoint",
      );
    return "unchanged";
  }
  return (await store.commit(adapter.account, checkpoint, page))
    ? "applied"
    : "conflict";
}
