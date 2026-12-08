import { expect, test } from "bun:test";
import {
  syncChatPage,
  type ChatAdapter,
  type ChatDelta,
  type ChatSyncStore,
} from "../src/index";

function fixture(delta: ChatDelta) {
  const empty = async () => ({ items: [], nextCursor: null });
  const adapter: ChatAdapter = {
    account: { provider: "fixture", connectionId: "A" },
    listConversations: empty,
    listMessages: empty,
    readChanges: async () => delta,
  };
  let checkpoint: string | null = null;
  const store: ChatSyncStore = {
    getCheckpoint: async () => checkpoint,
    commit: async (_, expected, page) => {
      if (expected !== checkpoint) return false;
      checkpoint = page.nextCheckpoint;
      return true;
    },
  };
  return { adapter, store };
}

test("two workers starting at the same checkpoint commit only once", async () => {
  const { adapter, store } = fixture({
    kind: "page",
    changes: [],
    nextCheckpoint: "A",
  });
  expect(
    await Promise.all([
      syncChatPage(adapter, store),
      syncChatPage(adapter, store),
    ]),
  ).toEqual(["applied", "conflict"]);
  expect(await syncChatPage(adapter, store)).toBe("unchanged");
});
test("an expired feed preserves the stored checkpoint", async () => {
  const { adapter, store } = fixture({ kind: "expired" });
  expect(await syncChatPage(adapter, store)).toBe("expired");
  expect(await store.getCheckpoint(adapter.account)).toBeNull();
});
test("same checkpoint with changes is rejected", async () => {
  const { adapter, store } = fixture({
    kind: "page",
    nextCheckpoint: "A",
    changes: [{ kind: "delete", conversationId: "r", messageId: "m" }],
  });
  expect(await syncChatPage(adapter, store)).toBe("applied");
  await expect(syncChatPage(adapter, store)).rejects.toThrow(
    "without advancing",
  );
});
