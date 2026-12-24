# The orchestrator's tools

Exact names and call shapes, so a new thread loads only these and searches for none. A keyword
`ToolSearch` pulls in large definitions that stay in the context all day.

## Load

One call, at the start:

`ToolSearch` with `max_results: 10` and the query
`select:mcp__linear-server__ListIssues,mcp__linear-server__RetrieveEntities,mcp__linear-server__UpdateIssue,mcp__linear-server__PostComment,mcp__t3-code__orchestrator_capabilities,mcp__t3-code__delegate_task`

Only when needed, by name the same way:

- `mcp__linear-server__CreateIssue`: a new ticket.
- `mcp__t3-code__t3_thread_send`: a correction to a worker.
- `mcp__t3-code__t3_thread_launch`, `mcp__t3-code__t3_thread_organize`: the handover.

## Linear calls

- **Todo and In Progress titles** (`ListIssues`):
  - `view`: `{"type": "All"}`
  - `filter`: `{"status": {"$is": ["Todo", "In Progress"]}}`
  - `select`: `{"identifier": true, "title": true, "status": true}`
- **One issue with its comments** (`RetrieveEntities`):
  - `entities`: `[{"type": "Issue", "id": "FAL-12"}]`
  - `selectByType`: `{"Issue": {"title": true, "description": true, "comments": {"select": {"body": true, "createdAt": true}}}}`
- **Status** (`UpdateIssue`): `issue: {"id": "<uuid>"}`, `state: {"name": "In Progress"}`. The uuid
  is the `id` that `RetrieveEntities` or `ListIssues` returns, not `FAL-12`.
- **Comment** (`PostComment`): `target: {"type": "Issue", "id": "<uuid>"}`, `body`.

## Starting a worker

`delegate_task` with `title`, `role: "implementation"`, `isolation: "worktree"`, `task` (the brief)
and `target`:
`{"providerInstanceId": "claudeAgent", "model": "claude-sonnet-5-6", "options": {"effort": "medium"}}`
