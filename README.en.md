# VPA · AI Governance Toolkit

[Português](README.md) · v0.1.0 · Portuguese user interface

A local, single-user workspace based on Christianne Pimenta’s Ver, Pesar, Agir approach. Inventory AI systems, prioritize reviews and record human decisions. No AI service, API key or account is required.

## Quick start

Open `docs/index.html` with the other files in the same folder or run `node server.js` with Node.js 22 and visit http://127.0.0.1:8080. Select **Explorar 3 exemplos** and open **Triagem de currículos**. Saving a sample adds a copy to your personal inventory.

1. **Ver** — describe the system, owner, team, model, purpose and data sources.
2. **Pesar** — rate autonomy, decision type, data sensitivity, scale, reversibility and affected groups. Saving requires a name, owner and all six ratings.
3. **ARA e AIES** — document risk drivers, controls, tests, residual risk, affected groups, benefits, alternatives and redress.
4. **Agir** — record the decision, reviewer, evidence, follow-up action, owner, due date, status, next review and monitoring results.

Search and priority filters apply to Excel and print exports. Select **Salvar PDF** and save as PDF in the browser print dialog. Summary counts cover the full active dataset. JSON backup always exports the personal inventory. Import appends records and can introduce duplicates.

## Review priority

Each response scores 0–2 in display order. A total of 0–3 gives low priority, 4–7 medium and 8–12 high. A 2 on decision type, data, reversibility or affected groups overrides the total to high. These experimental thresholds in `docs/model.js` await author validation. They do not establish regulatory compliance or determine whether to deploy a system.

## API and deployment

Run `node --test` to check the rules and API. Build with `docker build -t vpa .` and run with `docker run --rm -p 127.0.0.1:8080:8080 vpa`. GET /api/v1/dimensions lists options. POST /api/v1/assess accepts JSON such as `{"values":[0,2,0,0,0,0]}` and returns `{"score":2,"flags":["Tipo de decisão"],"priority":"Alta"}`. Invalid input returns 400 and oversized bodies return 413. The API does not store records. GitHub Pages can serve the static UI from main → /docs without the API.

## Data handling and license

Records stay in browser storage for the current origin. Back up before changing browsers, moving files or clearing site data. No built-in encryption, authentication, revision history or synchronization. Use synthetic examples only. Keep backups out of Git and do not expose the API publicly without access controls.

Original code is licensed under [Apache-2.0](LICENSE). Books, course materials, trademarks and third-party systems are excluded. [fflate 0.8.4](docs/fflate-LICENSE.txt) is MIT licensed. See [contributing](CONTRIBUTING.md) and [reference links](README.md#referências-para-consulta).
