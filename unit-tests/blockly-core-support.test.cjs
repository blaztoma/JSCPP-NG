const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {run} = require('./helpers/run-runtime.cjs');
const {cases} = require('./fixtures/blockly-core/manifest.json');
for (const c of cases) test(`Blockly core: ${c.id}`, async () => {
    const source = fs.readFileSync(path.join(__dirname, 'fixtures/blockly-core', c.id + '.cpp'), 'utf8');
    const result = await run(source, c.input === undefined ? [] : [c.input]);
    assert.equal(result.exit, 0);
    assert.equal(result.output, c.expected);
});
const edges = require('./fixtures/blockly-core-edges.cjs');
for (const c of edges.cases) test(`Blockly core: ${c.id}`, async () => {
    const result = await run(c.source);
    assert.equal(result.exit, 0);
    assert.equal(result.output, c.expected);
});
for (const c of edges.rejected) test(`Blockly core rejects: ${c.id}`, async () => {
    await assert.rejects(run(c.source), c.error);
});
