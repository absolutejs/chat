// All provider IDs and cursors are opaque, case-sensitive strings.
export interface ChatConversation {
  id: string;
  title?: string;
}

export interface ChatMessage {
  conversationId: string;
  id: string;
  senderId?: string;
  sentAt: Date;
  /** May be absent for attachments and other non-text messages. */
  text?: string;
}

export interface ChatPage<T> {
  items: readonly T[];
  /** Null when the currently available history is exhausted. */
  nextCursor: string | null;
}

export type ChatChange =
  | { kind: "upsert"; message: ChatMessage }
  | { kind: "delete"; conversationId: string; messageId: string };

export type ChatDelta =
  | { kind: "expired" }
  | { kind: "page"; changes: readonly ChatChange[]; nextCheckpoint: string };

export interface ChatAccount {
  provider: string;
  /** Host-assigned ID unique to this linked account across tenants. */
  connectionId: string;
}

/** An adapter instance is already bound to one authorized account. */
export interface ChatAdapter {
  readonly account: Readonly<ChatAccount>;
  listConversations(cursor: string | null): Promise<ChatPage<ChatConversation>>;
  listMessages(
    conversationId: string,
    cursor: string | null,
  ): Promise<ChatPage<ChatMessage>>;
  /** When available, null starts the provider's incremental feed. */
  readChanges?(checkpoint: string | null): Promise<ChatDelta>;
}

export interface ChatSyncStore {
  getCheckpoint(account: ChatAccount): Promise<string | null>;
  /** Atomically apply the changes and advance only if expectedCheckpoint still matches. */
  commit(
    account: ChatAccount,
    expectedCheckpoint: string | null,
    page: Extract<ChatDelta, { kind: "page" }>,
  ): Promise<boolean>;
}
