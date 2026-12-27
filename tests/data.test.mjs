import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const index = JSON.parse(readFileSync(join(ROOT, 'data', 'skills_index.json'), 'utf-8'));
const skillsDir = join(ROOT, 'data', 'skills');

test('index has unique ids and non-empty descriptions', () => {
    const ids = new Set(index.map(s => s.id));
    assert.equal(ids.size, index.length);
    assert.ok(index.every(s => typeof s.description === 'string' && s.description.length > 10));
});

test('bundled SKILL.md coverage is at least 98% of the index', () => {
    const withContent = index.filter(s => existsSync(join(skillsDir, s.id, 'SKILL.md')));
    const ratio = withContent.length / index.length;
    assert.ok(ratio >= 0.98, `only ${withContent.length}/${index.length} (${(ratio * 100).toFixed(1)}%) have bundled content`);
});

test('every bundled skill folder maps to an index entry and is not empty', () => {
    const ids = new Set(index.map(s => s.id));
    for (const dir of readdirSync(skillsDir)) {
        assert.ok(ids.has(dir), `orphan folder data/skills/${dir} has no index entry`);
        const file = join(skillsDir, dir, 'SKILL.md');
        assert.ok(existsSync(file), `missing SKILL.md in data/skills/${dir}`);
        assert.ok(statSync(file).size > 200, `suspiciously small SKILL.md in data/skills/${dir}`);
    }
});
