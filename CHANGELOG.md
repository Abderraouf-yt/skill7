# Changelog

## [2.1.0] - 2026-12-27

### Fixed
- **Bundled SKILL.md bodies** — `data/skills/<id>/SKILL.md` for 625 of 634 entries; `get_skill_content` and `auto_skill` now return real skill content offline (previously metadata only).
- `resources/list` — `catalog` and `categories` are registered with the correct name/uri order (`skill://catalog`, `skill://categories`).
- `suggest_workflow` — the action label is derived per skill instead of from the goal (a goal containing "test" no longer labels every step `test`).
- Server version now comes from `package.json` (was hard-coded to `2.0.0` / `1.0.0`).
- `get_skill_content` returns `isError: true` when no body is bundled instead of a misleading success payload.

### Added
- `tests/` — node:test conformance suite (stdio JSON-RPC) and data integrity tests; `npm test` script; CI runs `npm test`.
- `LICENSE` (MIT) and `NOTICE` (third-party skill provenance).

### Docs
- README rewritten to match verified behaviour: removed the non-existent category table, fixed broken characters, documented the bundled content and the HTTP transport status.
- CHANGELOG entries for 1.1.0 and 2.0.0 were never written; see git history for those.

## [1.0.0] - 2026-02-06

### Added
- Initial release
- 6 MCP tools: list_skills, search_skills, get_skill, get_categories, suggest_workflow, get_skill_content
- 2 MCP Prompts: `auto_skill` (Auto-Detection) and `skill_workflow`
- Keyword-proximity search scoring (name ×5, category ×3, path ×2, description ×1)
- Dual transport: stdio (local) and HTTP/SSE (cloud)
- Docker support with multi-stage build
- One-click setup for Gemini CLI, Claude, Cursor, VS Code, Copilot
- 634 skills from the skill7 skill database
