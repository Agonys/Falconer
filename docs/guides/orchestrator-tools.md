# The orchestrator's tools

Exact names and call shapes, so a thread loads only these and searches for none. A keyword
`ToolSearch` pulls in large definitions that stay in the context for the rest of the thread.

## Load

When a request first needs them, by exact name:
`ToolSearch` with `select:mcp__taskora-fal__list_tickets,mcp__taskora-fal__get_ticket,…`

- Board: `mcp__taskora-fal__list_tickets`, `get_ticket`, `create_ticket`, `update_ticket`,
  `add_comment` (each with the `mcp__taskora-fal__` prefix).
- Workers: `mcp__t3-code__orchestrator_capabilities` (once, before the first `delegate_task`),
  `mcp__t3-code__delegate_task`.
- A correction: `mcp__t3-code__t3_thread_send`.
- The handover: `mcp__t3-code__t3_thread_launch`, `mcp__t3-code__t3_thread_organize`.

## Taskora calls

- **Tickets by status** (`list_tickets`): `{"project": "FAL", "status": "Todo"}`, one status a call.
- **One ticket with its comments** (`get_ticket`): `{"key": "FAL-12", "comments": true}`.
- **New ticket** (`create_ticket`): `project`, `title`, `description`, `status` (Backlog if left out).
- **Status, branch, worker thread** (`update_ticket`): `key`, `status`, `branch`, `threadLink`.
- **Comment** (`add_comment`): `key`, `body`.

## Starting a worker

`delegate_task` with `title`, `role: "implementation"`, `isolation: "worktree"`, `task` (the brief)
and `target`:
`{"providerInstanceId": "claudeAgent", "model": "claude-sonnet-5-6", "options": {"effort": "medium"}}`
