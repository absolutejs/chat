// Package-owned offline checks. Only static call metadata is inspected.
const targets = [{ from: "@absolutejs/chat", name: "syncChatPage" }];
function inspect(input, { absent, unknown }) {
  function chat(r) {
    if (!r.call.objectLiteral?.("$self")) return;
    r.text("account.connectionId");
    r.text("account.provider");
    r.callback("listConversations");
    r.callback("listMessages");
    r.callback("readChanges", true);
    if (r.get("readChanges") === absent)
      r.warnings.add(
        "This adapter will return unsupported for incremental sync",
      );
  }
  chat(input);
}
export default {
  contract: 1,
  check(context) {
    if (!context.reviewSource)
      return [
        {
          id: "source",
          label: "chat diagnostics",
          status: "skip",
          detail: "Use Doctor 0.147.0 or later for package source checks.",
        },
      ];
    return context.reviewSource(targets, inspect);
  },
};
