# Vendored: agentify-website skill

These folders are copied unchanged from the official Open Agentic Web Challenge repository:

- Source: https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website
- Commit: `5aa9057dbef821083660eedae26ed507f7c16784` (15 Dec 2026)
- License: Apache License 2.0 (`LICENSE`, and `runtime/LICENSE.txt`)

| Folder | Use in Credence |
| --- | --- |
| `runtime/` | The browser runtime. Each site in `sites/` carries an identical copy, because a static site must serve its own runtime. `npm run sync-runtime` copies it in, and `tests/runtime-sync.test.mjs` checks the copies match. |
| `scripts/` | `build_network.mjs` (HOCON to `.network.json`, with checks), `serve_site.mjs` (local server with CORS on public agent files), `check_partner.mjs` (cross-origin partner check). |
| `templates/` | Read by `build_network.mjs`, for example the bridge page it writes into each site. |

Do not edit these files. Upstream fixes go back to the official repository as pull requests;
to update, copy the folders again from a newer commit and change the commit above.
