const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {run} = require('./helpers/run-runtime.cjs');
const {cases} = require('./fixtures/tables/manifest.json');
for (const c of cases) test(`tables: ${c.id}`, async () => {
    const source = fs.readFileSync(path.join(__dirname, 'fixtures/tables', c.id + '.cpp'), 'utf8');
    const result = await run(source, [], {files: c.files});
    assert.equal(result.exit, 0);
    assert.equal(result.output, c.expected);
});
