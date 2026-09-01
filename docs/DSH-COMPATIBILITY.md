# DSH compatibility

This file records compatibility as tested facts. A version not listed here is
unsupported until the complete startup checklist passes.

| Plugin | DSH Desktop | DSH package line | Status | Notes |
| --- | --- | --- | --- | --- |
| 0.1.0 | before 2.0.4 | rc-era client runtime | historical | Imported `@deepseek-ai/dsh-client-runtime/client`. |
| 0.1.1 | 2.0.4 | 0.1.2-alpha.1 | verified | Uses `@deepseek-ai/dsh-client-store`; renderer cold start completed. |

## Version-sensitive boundaries

The browser bundle depends on these DSH contracts:

- module-table entry `@deepseek-ai/dsh-client-store`;
- Cordis client services `slots` and `locale`;
- slot declarations `sidebar.footer.action` and `shell.overlay`;
- client packages listed in `package.json#dsh.client.inject`;
- browser loader protocol `window.__ModuleLoader__.load(...)`.

The Host bundle depends on:

- Cordis service `webServer`;
- `webServer.get(path, handler)` route registration;
- readable DSH session JSONL files under the configured DSH home.

## Upgrade procedure

Do not widen a supported version range from source inspection alone.

1. Install the candidate DSH version in a disposable profile.
2. Run `npm test` in this repository.
3. Apply the plugin bundle and verify configuration resolution.
4. Cold-start the real Desktop/Web client; a dry run is insufficient.
5. Confirm both UI slots render and `/api/cc-usage/data` returns JSON.
6. Test without an API key: the panel must still open and show catalog data.
7. Test with an API key: refresh account usage and check upstream errors degrade inside the panel.
8. Record the exact DSH Desktop and package versions in the table above.

If an interface moves, isolate the change in the smallest possible adapter or
bundle boundary. Non-critical usage functionality must never abort renderer
startup.
