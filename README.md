# @absolutejs/chat

Read conversations and available message history from a linked chat account. Each provider adapter owns authorization, session recovery, and the mapping from provider-specific records to messages. History page cursors and incremental checkpoints are separate and scoped to the connection and operation that issued them.

For an adapter with incremental updates, call `syncChatPage(adapter, store)`. The store commits message changes and the checkpoint in one transaction, keyed by provider and connection. On conflict, read again. On expiration, the host chooses how much history to recover and establishes a fresh checkpoint using the provider's recovery semantics. Providers with history access alone can omit incremental updates. The host controls access, persistence, and deletion.

This package supplies the contracts and sync operation. Provider implementations belong in chat-adapters.

## Health

This package holds the adapter contract and `syncChatPage`, and records
nothing itself. Health is recorded where adapters are used:
`@absolutejs/sync-pack-chat` records every adapter call as a `chat.provider.*`
source in `@absolutejs/sync/health`, and its history store under
`sync_pack_stores`. Adapters should throw errors with a `status` (the HTTP
status a failure means, 0 when the provider couldn't be reached or didn't
answer) and a `cause`, as `@absolutejs/chat-matrix` 0.1.3 and
`@absolutejs/chat-slack` 0.1.4 do, so a refused token reads as credentials and
an outage as down. Give every request a deadline.
