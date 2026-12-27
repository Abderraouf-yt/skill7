import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SERVER = join(ROOT, 'dist', 'index.js');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf-8'));

let server;
let buffer = '';
let stderr = '';
let nextId = 1;
let initResult;
const pending = new Map();

function send(method, params) {
    const id = nextId++;
    const msg = { jsonrpc: '2.0', id, method };
    if (params !== undefined) msg.params = params;
    server.stdin.write(JSON.stringify(msg) + '\n');
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            pending.delete(id);
            reject(new Error(`timeout waiting for ${method}`));
        }, 15000);
        pending.set(id, { resolve: (m) => { clearTimeout(timer); resolve(m); } });
    });
}

function notify(method, params) {
    server.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
}

function callTool(name, args = {}) {
    return send('tools/call', { name, arguments: args });
}

function textOf(res) {
    assert.ok(res.result, `expected result, got ${JSON.stringify(res.error)}`);
    return res.result.content[0].text;
}

before(async () => {
    server = spawn(process.execPath, [SERVER], { stdio: ['pipe', 'pipe', 'pipe'] });
    server.stderr.on('data', d => { stderr += d.toString(); });
    server.stdout.on('data', d => {
        buffer += d.toString();
        let i;
        while ((i = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, i).trim();
            buffer = buffer.slice(i + 1);
            if (!line) continue;
            let msg;
            try { msg = JSON.parse(line); } catch { continue; }
            if (msg.id !== undefined && pending.has(msg.id)) {
                const { resolve } = pending.get(msg.id);
                pending.delete(msg.id);
                resolve(msg);
            }
        }
    });
    const init = await send('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'skill7-tests', version: '1.0.0' },
    });
    assert.ok(init.result, `initialize failed: ${stderr}`);
    initResult = init.result;
    notify('notifications/initialized');
});

after(() => {
    if (server) server.kill();
});

test('initialize reports the package version', () => {
    assert.equal(initResult.serverInfo.name, 'skill7');
    assert.equal(initResult.serverInfo.version, pkg.version);
});

test('tools/list exposes the 6 documented tools', async () => {
    const res = await send('tools/list', {});
    const names = res.result.tools.map(t => t.name).sort();
    assert.deepEqual(names, ['get_categories', 'get_skill', 'get_skill_content', 'list_skills', 'search_skills', 'suggest_workflow']);
});

test('resources/list has correct uri and name for catalog and categories', async () => {
    const res = await send('resources/list', {});
    const byName = Object.fromEntries(res.result.resources.map(r => [r.name, r.uri]));
    assert.equal(byName.catalog, 'skill://catalog');
    assert.equal(byName.categories, 'skill://categories');
    for (const r of res.result.resources) {
        assert.match(r.uri, /^skill:\/\/[a-z]+$/, `uri looks swapped: ${JSON.stringify(r)}`);
    }
});

test('get_skill_content returns the bundled SKILL.md body', async () => {
    const res = await callTool('get_skill_content', { skillId: 'react-best-practices' });
    const text = textOf(res);
    assert.ok(text.length > 500, `expected a real SKILL.md, got ${text.length} chars`);
    assert.match(text, /^---\n|\n# /, 'content should look like a SKILL.md document');
    assert.ok(!res.result.isError);
});

test('get_skill_content returns isError for an unknown skill', async () => {
    const res = await callTool('get_skill_content', { skillId: 'does-not-exist' });
    assert.equal(res.result.isError, true);
});

test('search_skills returns matches for a multi-word query', async () => {
    const res = await callTool('search_skills', { query: 'react performance', limit: 5 });
    const data = JSON.parse(textOf(res));
    assert.ok(data.count > 0);
    assert.ok(data.skills.some(s => s.id.includes('react')));
});

test('suggest_workflow does not label every step test when the goal mentions tests', async () => {
    const res = await callTool('suggest_workflow', { goal: 'build a secure react app with tests' });
    const data = JSON.parse(textOf(res));
    assert.ok(data.steps.length > 0);
    const actions = new Set(data.steps.map(s => s.action));
    assert.ok(actions.size > 1, `all actions collapsed to ${[...actions].join(',')}`);
});

test('get_categories and list_skills paginate', async () => {
    const cats = JSON.parse(textOf(await callTool('get_categories')));
    assert.equal(cats.totalSkills, 634);
    const page = JSON.parse(textOf(await callTool('list_skills', { limit: 5, offset: 0 })));
    assert.equal(page.count, 5);
    assert.equal(page.has_more, true);
    assert.equal(page.next_offset, 5);
});
