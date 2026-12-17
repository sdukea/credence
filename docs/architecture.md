# Architecture

Credence follows the Open Agentic Web MVP specification (Profile 0.3). There is no server
and no central database: every site is a static folder, and all agents run in the
student's browser.

```
 student's browser
 ┌──────────────────────────────────────────────────────────────────┐
 │  credence-desk page (origin A)                                   │
 │   transcript ──► js/transcript.js (name, ID, grades stay here)   │
 │                     │ codes, titles, credits only                │
 │                     ▼                                            │
 │   credence_desk network ── transfer_advisor (front agent)        │
 │        │  consent card per college origin                        │
 │        ▼                                                         │
 │   harbor_state_credit network  (fetched from origin B, run here) │
 │        │  website_check_courses                                  │
 │        ▼                                                         │
 │   hidden bridge frame on origin B ──► js/credit-rules.js         │
 └──────────────────────────────────────────────────────────────────┘
        │ model calls (desk and college agents)
        ▼
   the student's chosen LLM router (BYOK), never the college
```

## Sites

| Site | Role | Network | Grounded capability |
| --- | --- | --- | --- |
| `sites/credence-desk` | Caller: the student's desk | `credence_desk`, front agent `transfer_advisor` | Local read `get_transcript_courses` |
| `sites/harbor-state` | Peer: a college (fictional) | `harbor_state_credit`, front agent `harbor_state_credit_desk` | Bridge read `check_courses`, shared with `"*"` because it returns only public catalogue data |

## Rules the design keeps

- **The college decides.** Equivalency and program rules are code on the college's own
  origin (`js/credit-rules.js`). The model only routes and explains.
- **Privacy by construction.** No personal field ever enters a model-visible tool result,
  so the model cannot put one in a request to a college. Only course codes leave the tab.
- **Consent before contact.** The runtime shows a card naming the college's origin and the
  request before it fetches anything from that college; declining sends nothing.
- **Key isolation.** College agents run on the student's router and key; the college gets
  only public file requests, with no Authorization header and no cookies.
- **Fail closed.** A declined, unreachable or invalid college is reported as not answered.

## Build and check

`npm run build` resolves each site's `.hocon` into its published `.network.json`, bridge
page and discovery files with the official `build_network.mjs`. `npm test` checks the
credit logic, transcript privacy, network rules and runtime copies. The official
cross-origin check is `vendor/agentify-website/scripts/check_partner.mjs`.
