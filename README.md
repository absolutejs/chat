# @absolutejs/chat

Read conversations and available message history from a linked chat account. Each provider adapter owns authorization, session recovery, and the mapping from provider-specific records to messages. History page cursors and incremental checkpoints are separate and scoped to the connection and operation that issued them.

For an adapter with incremental updates, call `syncChatPage(adapter, store)`. The store commits message changes and the checkpoint in one transaction, keyed by provider and connection. On conflict, read again. On expiration, the host chooses how much history to recover and establishes a fresh checkpoint using the provider's recovery semantics. Providers with history access alone can omit incremental updates. The host controls access, persistence, and deletion.

This package supplies the contracts and sync operation. Provider implementations belong in chat-adapters.
