# Credence

Federated, browser-run college agents for transfer-credit lookup, with client-side
transcripts and consent-gated cross-origin calls.

> Your transcript stays with you. The rules stay with the college. The answer happens in
> your browser.

Transfer students lose an estimated 43% of their credits
([GAO-17-574](https://www.gao.gov/products/gao-17-574)). The rules that decide what counts
belong to each college, change every catalogue year, and today live in PDFs, emails and
central databases that cover a small share of institutions.

Credence lets every college answer for itself. Each college publishes its own
transfer-credit agent network on its own site. The student's browser asks the colleges,
after a consent card for each, and sends only course codes. Each college's own code
decides what transfers and what counts toward the program.

## Status

Early prototype, built for the
[Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).
The Day 1 spike runs two sites locally. Both pass the official build check, the
cross-origin partner check and the draft Stage 1 conformance checker. See
[docs/spike-report.md](docs/spike-report.md).

All colleges, courses and transcripts in this repository are fictional demo data.

## How it works

| Piece | What it does |
| --- | --- |
| [`sites/credence-desk`](sites/credence-desk) | The student's desk. Parses the transcript in the page and gives agents course codes only. |
| [`sites/harbor-state`](sites/harbor-state) | A fictional college. Publishes its equivalency table and a `check_courses` read other sites can call. |
| [`tools/scripted-router.mjs`](tools/scripted-router.mjs) | A scripted, keyless model router for local end-to-end runs and egress audits. |
| [`vendor/agentify-website`](vendor/agentify-website) | The official browser runtime and build scripts, unchanged. |

More in [docs/architecture.md](docs/architecture.md).

## Run it locally

Requires Node.js 22 or newer.

```bash
npm test          # credit logic, transcript privacy, network rules
npm run build     # build the published network files
npm run serve     # college on http://127.0.0.1:8090, desk on http://localhost:8091
npm run router    # optional: keyless scripted router on http://[::1]:8099/v1
```

Open http://localhost:8091/, click **Use sample transcript**, and set ⚙ AI model settings
to your own LLM provider (or the scripted router). Ask: *"I want to major in computer
science. Which of my courses would count at Harbor State?"*

## License

Credence is released under the [MIT License](LICENSE). The vendored runtime and scripts in
`vendor/agentify-website/` and `sites/*/runtime/` remain under the Apache License 2.0;
see [NOTICE](NOTICE).
