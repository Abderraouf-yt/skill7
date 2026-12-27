<p align="center">
  <img src="./assets/logo.svg" alt="Skill7 Logo" width="120" height="120" />
</p>

<h1 align="center">Skill7</h1>
<p align="center"><em>Expert Skills for AI Agents</em></p>

<p align="center">
  <strong>634 AI development skills with their SKILL.md bodies bundled — over MCP (stdio)</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/skill7"><img src="https://img.shields.io/npm/v/skill7?style=for-the-badge&logo=npm&color=cb3837" alt="npm"></a>
  <a href="https://abderraouf-yt.github.io/skill7"><img src="https://img.shields.io/badge/🔗_Live_Demo-View_Skills-violet?style=for-the-badge" alt="Demo"></a>
  <a href="https://github.com/Abderraouf-yt/skill7/releases"><img src="https://img.shields.io/github/v/release/Abderraouf-yt/skill7?style=for-the-badge&logo=github&logoColor=white&color=7c3aed" alt="Release"></a>
  <a href="https://github.com/Abderraouf-yt/skill7/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge" alt="License"></a>
  <a href="https://github.com/Abderraouf-yt/skill7/stargazers"><img src="https://img.shields.io/github/stars/Abderraouf-yt/skill7?style=for-the-badge&logo=github&color=f59e0b" alt="Stars"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> •
  <a href="#what-it-does">What It Does</a> •
  <a href="#tools">Tools</a> •
  <a href="#catalog-notes">Catalog Notes</a> •
  <a href="#project-structure">Project Structure</a>
</p>

---

## What It Does

skill7 is an MCP server that answers three questions for an agent:

1. **What skill fits this task?** — `search_skills` / `suggest_workflow` / the `auto_skill` prompt.
2. **What is inside it?** — `get_skill_content` returns the bundled `SKILL.md` body (625 of 634 entries; the other 9 are metadata-only).
3. **What exists at all?** — `list_skills`, `get_categories`, and the `skill://catalog` / `skill://categories` resources.

Content is **bundled in the package** (`data/skills/<id>/SKILL.md`) — `get_skill_content` works fully offline after install. No sibling clone needed.

---

## Quick Start

```bash
# Use with any MCP client (stdio)
npx -y skill7

# or from source
git clone https://github.com/Abderraouf-yt/skill7.git && cd skill7
npm install && npm run build
npm run setup:claude   # also: setup:gemini, setup:cursor, setup:all
```

Manual MCP client config:

```json
{
  "mcpServers": {
    "skill7": { "command": "npx", "args": ["-y", "skill7"] }
  }
}
```

> **Transport status:** stdio is the supported transport today. The HTTP/SSE server (`MCP_TRANSPORT=http`) is not yet functional — only `GET /health` works. Do not deploy the Docker image as a remote server until the HTTP transport is fixed.

---

## Tools

| Tool | What it returns |
|---|---|
| `list_skills` | Paginated catalog rows (`category`, `limit`, `offset`; returns `has_more` / `next_offset`) |
| `get_skill` | One full catalog row (by id or name) |
| `search_skills` | Keyword scoring over name (×5), category (×3), path (×2), description (×1) |
| `get_categories` | Categories with counts |
| `suggest_workflow` | Up to 5 skills for a goal, each with an action label (`test`, `design`, `audit`, `debug`, `deploy`, `plan`, `apply`, `implement`) and a reason |
| `get_skill_content` | The full `SKILL.md` body of a skill (bundled) |

**Prompts:** `auto_skill` (task → top 3 matching skills with their content), `skill_workflow` (goal → step list).
**Resources:** `skill://catalog`, `skill://categories`.

`get_skill_content` returns `isError: true` and the metadata when a skill has no bundled body — it never pretends to have content.

---

## Catalog Notes

634 entries: 625 have a bundled `SKILL.md` body; 9 are metadata-only (`automate-whatsapp`, `culture-index`, `docx-official`, `observe-whatsapp`, `pdf-official`, `pptx-official`, `research-engineer`, `vercel-deploy-claimable`, `xlsx-official`).

**Categories are not yet reclassified.** 623 of 634 entries are `uncategorized`, 10 `game-development`, 1 `app-builder`. The website infers categories at render time for display only — the MCP server serves what is in the index.

Skill bodies are reproduced from the Agentic Awesome Skills collection at a pinned commit; see [NOTICE](NOTICE) for the source, commit and licence. Each `SKILL.md` keeps its own frontmatter (`risk`, `source`). A skill is not reviewed or endorsed by this project — read its `risk` before running it.

---

## Project Structure

```
skill7/
├── src/index.ts             # MCP server (stdio)
├── data/skills_index.json   # 634-entry catalog
├── data/skills/<id>/SKILL.md# bundled skill bodies (625)
├── tests/                   # node:test conformance + data tests
├── scripts/setup.js         # MCP client configurator
├── docs/                    # Next.js showcase site (GitHub Pages)
├── Dockerfile
└── NOTICE                   # third-party skill provenance
```

---

## Development

```bash
npm install
npm run dev      # tsx src/index.ts
npm run build    # tsc
npm test         # node --test tests/*.test.mjs (builds first)
```

**Adding or updating skills:** edit `data/skills_index.json`, add `data/skills/<id>/SKILL.md`, then run `npm test` — the data test fails on orphan folders or missing bodies.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT — see [LICENSE](LICENSE). Bundled skill content: see [NOTICE](NOTICE).

---

<p align="center">
  <strong>Built for developers who ship.</strong>
</p>

<p align="center">
  <a href="https://github.com/Abderraouf-yt/skill7">⭐ Star this repo</a> •
  <a href="https://github.com/Abderraouf-yt/skill7/issues">Report Bug</a> •
  <a href="https://github.com/Abderraouf-yt/skill7/issues">Request Feature</a>
</p>
