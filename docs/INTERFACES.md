# Interface contract

## DSH Host interface

Entry: `lib/index.js`

- exports `name = "cc-usage-sidebar"`;
- exports `apply(ctx)`;
- injects the `webServer` Cordis service;
- registers `GET /api/cc-usage/data`.

The route returns a JSON aggregate with these top-level fields:

| Field | Meaning |
| --- | --- |
| `ok` | Whether account data was obtained. |
| `user` | Command Code account summary when available. |
| `plan` | Subscription plan and status. |
| `credits` | Remaining/budget and rolling-window limits. |
| `usage` | Billing-period and local DSH session totals. |
| `catalog` | Model pricing/capability snapshot. |

The client treats missing credentials and upstream errors as panel state, not
as a reason to fail plugin startup.

## DSH browser interface

Entry: `lib/client.js`

Runtime module-table imports:

- `react`;
- `react/jsx-runtime`;
- `@deepseek-ai/dsh-client-store`;
- `@deepseek-ai/dsh-client-ui-primitives`.

Cordis services:

- `slots`;
- `locale`.

UI slots:

- `sidebar.footer.action` — launcher and credit badge;
- `shell.overlay` — usage overlay.

## External interfaces

- API base: `https://api.commandcode.ai`;
- credential sources, in order: `COMMANDCODE_API_KEY`, then
  `~/.commandcode/auth.json`;
- local sessions: DSH session JSONL files under the user's DSH home.

No API key is committed to this repository. Do not add diagnostics, auth files,
environment dumps, or session logs to releases.
