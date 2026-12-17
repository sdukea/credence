# Credence: Day 1 validation spike (16 Dec 2026)

**Verdict: the architecture works.** All four local checks pass:
- a cross-origin peer network load;
- a bridge read executed on the college's own origin;
- consent before contact;
- the PR #224 Stage 1 checker.

Three GO 1 items are still open. Each needs something only the team can provide: a real model key, public hosting, and registrar answers.

## What was built (the project was called WillItCount at the time; now Credence)

| Site | Origin (local) | Contents |
|---|---|---|
| `sites/harbor-state/` | `http://127.0.0.1:8090` | Fictional college. Its `harbor_state_credit` network has one agent. `js/credit-rules.js` is a deterministic equivalency table and program audit. A bridge read `check_courses` is shared with `"*"` (public catalogue data). |
| `sites/credence-desk/` | `http://localhost:8091` | Student desk. Its `credence_desk` network (then `willitcount_desk`) calls the college by its exact network URL. The transcript is parsed in the page (`js/transcript.js`). The only read the model gets, `get_transcript_courses`, returns codes, titles and credits. **The model never receives the name, student ID or grades.** |
| `tools/scripted-router.mjs` | `http://[::1]:8099/v1` | A scripted OpenAI-compatible router. It needs no key and logs every model request for the egress audit. |

Both sites use the official agentify runtime, unmodified. They were built with the official `build_network.mjs`.

## Results

| Check | Result | Evidence |
|---|---|---|
| `build_network.mjs --check`, both sites | **OK** | Only a "no cruse block" warning, deferred to the core build |
| `check_partner.mjs` college from desk origin | **OK** | "can be called from http://localhost:8091"; bridge and `bridge-actions.js` load |
| `check_partner.mjs` desk, any origin | **OK** | |
| **PR #224 `check_site.mjs --local-site`**, both sites | **PASS** (26 checks) | Only S2 HTTPS WARN, expected on loopback. P1/P3/P5/P6 page checks pass in headless Chrome. No real model request was made, since no key was set. |
| End-to-end in a real browser | **Works** | Desk → consent card → peer manifest, network and links fetched from 127.0.0.1:8090 → bridge frame on the college origin → `check_courses` `status: succeeded` → result back in the desk chat |
| Nothing sent before consent | **Verified** | The college server log had no requests until Allow |
| Decline fails closed | **Verified** | 0 requests reached the college after Decline. The desk said it had not asked. |
| Name, ID and grades never sent to a model or the college | **Verified** | 5 router requests: "Jordan", "Rivera", "N00482913" and grade patterns are absent. The college got only static GETs. |
| Key isolation | **Verified** | All model calls, including the peer's, went to the caller's router from the desk's origin. The college received no Authorization header and no cookies. |

## Findings to carry into the core build

1. **The consent card truncates the request at 140 characters.** A 12-course list appears cut off ("…NCC HIST 110,"), but the college receives all of it.
   - Fix: show our own full "what will be sent" panel, and/or send shorter requests (one batch per subject).
   - Possibly an upstream PR.
2. **The request text is written by the model.** Privacy holds today because the model never sees personal data: *privacy by construction*. That is a stronger story than an egress filter.
   - Keep it as a design rule: **no personal field ever enters a model-visible tool result.**
3. **The college returns rich JSON, and the desk's final answer needs real summarising.**
   - Use CRUSE tables in the core build.
   - Make a deterministic `compare_results` local action build the comparison table, so small models only narrate.
4. **The bridge frame loaded twice per call.** That's harmless, but check it when 3–4 colleges run per message (limit: 4 partner calls, 1 per partner).
5. **Partner fetches have no timeout** (a known runtime gap). Add a timeout before the multi-college demo.

## GO 1 status (target 19 Dec)

| Criterion | Status | Who |
|---|---|---|
| Cross-origin peer call with bridge read | ✅ Done locally | — |
| Stage 1 checker passes | ✅ Locally. Must be re-run on HTTPS hosts. | — |
| ≥80% success on `alibaba/qwen3.8-flash` | ⏳ Needs a real key. Run 20 scripted prompts on the BYOK path. | Team (key with spending cap) |
| Two public HTTPS origins | ⏳ Needs a hosting account (Cloudflare Pages or GitHub Pages; avoid Vercel Hobby quota 402s) | Team |
| Registrar validation (3–5 conversations) | ⏳ Not started. Draft questions below. | Team |

## How to rerun locally

```bash
npm run serve     # Harbor State on http://127.0.0.1:8090, desk on http://localhost:8091
npm run router    # scripted model router on http://[::1]:8099/v1
```

Open http://localhost:8091/ and set ⚙ AI model settings to router `http://[::1]:8099/v1`
with any key, or use a real Otari key and model.

## Registrar and advisor questions (for the 3–5 conversations)

1. Roughly how many "will this course transfer?" questions do you get per term, and through which channels?
2. Is your transfer equivalency table public? In what format (web page, PDF, CSV, a vendor such as Transferology)?
3. How often does it change, and who owns "counts toward the major" decisions: the registrar or departments?
4. Would you publish a static folder (no server, no student data) that answers those questions from your own table, if it cut the emails?
5. What would stop you: legal review, accuracy liability, IT approval, vendor contracts?
