const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const runtime = fs.readFileSync(process.env.JSCPP_RUNTIME || path.resolve(__dirname, '../dist/JSCPP.js'), 'utf8');

function run(code, inputFiles) {
    const files = { ...inputFiles };
    const context = vm.createContext({ console, setTimeout, clearTimeout, setImmediate, clearImmediate, performance, document: {} });
    context.window = context;
    vm.runInContext(runtime, context);
    return new Promise((resolve, reject) => {
        let output = '';
        const timeout = setTimeout(() => reject(Error('Execution timed out')), 15000);
        const fail = error => { clearTimeout(timeout); reject(error); };
        try {
            context.JSCPP.run(code, async () => { throw Error('Unexpected console input'); }, {
                printStdin: false,
                eventLoopSteps: 1000,
                maxTimeout: 10000,
                stopExecutionCheck: () => false,
                fstream: {
                    open(_context, name) {
                        let open = Object.hasOwn(files, name);
                        return {
                            name,
                            is_open: () => open,
                            read: () => files[name],
                            clear: () => { files[name] = ''; },
                            write: data => { files[name] += data; },
                            close: () => { open = false; },
                        };
                    },
                },
                stdio: {
                    write: text => { output += text; },
                    promiseError: fail,
                    finishCallback: exit => { clearTimeout(timeout); resolve({ output, exit, files }); },
                },
            });
        } catch (error) { fail(error); }
    });
}

const cpp = body => '#include <iostream>\n#include <fstream>\n#include <string>\nusing namespace std;\n' + body;

for (const ending of ['', '\n', '\r\n', ' \t\r\n']) {
    test(`ifstream: mixed record extraction stops at EOF (${JSON.stringify(ending)})`, async () => {
        const result = await run(cpp(`
int main() {
    ifstream fin("input.txt");
    char conference = '?'; string first, last; double points = 0; int position = 0, count = 0;
    while (fin >> conference >> first >> last >> points >> position) {
        cout << conference << " " << first << " " << last << " " << points << " " << position << endl;
        count++;
    }
    fin >> first >> points >> conference;
    cout << count << " " << fin.eof() << " " << fin.fail() << " " << !fin << " " << first << " " << points << " " << conference << endl;
    return 0;
}`), { 'input.txt': 'V James Harden 35.7 1\nR Trae Young 29.2 1' + ending });
        assert.equal(result.exit, 0);
        assert.equal(result.output, 'V James Harden 35.7 1\nR Trae Young 29.2 1\n2 1 1 1 Trae 29.2 R\n');
    });
}

for (const input of ['', ' \t\r\n']) {
    test(`ifstream: empty input fails without changing string (${JSON.stringify(input)})`, async () => {
        const result = await run(cpp(`int main() {
            ifstream fin("input.txt"); string value = "unchanged"; char c = '?'; int n = 42;
            fin >> c >> value >> n;
            cout << fin.eof() << " " << fin.fail() << " " << value << " " << c << " " << n << endl;
            return 0;
        }`), { 'input.txt': input });
        assert.equal(result.output, '1 1 unchanged ? 42\n');
    });
}

test('ifstream: final string is successful, next extraction fails without changing it', async () => {
    const result = await run(cpp(`int main() {
        ifstream fin("input.txt"); string value;
        fin >> value;
        cout << value << " " << fin.eof() << " " << fin.fail() << " " << !fin << endl;
        fin >> value;
        cout << value << " " << fin.eof() << " " << fin.fail() << " " << !fin << endl;
        return 0;
    }`), { 'input.txt': 'Jonas' });
    assert.equal(result.output, 'Jonas 1 0 0\nJonas 1 1 1\n');
});

test('ifstream: failed numeric extraction blocks subsequent string and numeric extraction', async () => {
    const result = await run(cpp(`int main() {
        ifstream fin("input.txt"); int invalid = 0, number = 42; string word = "unchanged"; char c = '?';
        fin >> invalid >> word >> number >> c;
        cout << fin.fail() << " " << fin.eof() << " " << word << " " << number << " " << c << endl;
        return 0;
    }`), { 'input.txt': 'oops next 7 Z' });
    assert.equal(result.output, '1 0 unchanged 42 ?\n');
});

test('ifstream: extraction from an unopened file does not access the empty buffer', async () => {
    const result = await run(cpp(`int main() {
        ifstream fin("missing.txt"); string word = "unchanged";
        fin >> word;
        cout << fin.is_open() << " " << fin.fail() << " " << word << endl;
        return 0;
    }`), {});
    assert.equal(result.output, '0 1 unchanged\n');
});

test('ifstream: incomplete last record is not accepted', async () => {
    const result = await run(cpp(`int main() {
        ifstream fin("input.txt"); char conference; string first, last; int count = 0;
        while (fin >> conference >> first >> last) { count++; }
        cout << count << " " << fin.eof() << " " << fin.fail() << endl;
        return 0;
    }`), { 'input.txt': 'V James Harden\nR Trae' });
    assert.equal(result.output, '1 1 1\n');
});

const allStarCode = fs.readFileSync(path.join(__dirname, 'fixtures/all-star-game.cpp'), 'utf8');
// Original solution and all six cases from the user's 2026-11-28 SCORM package.
const allStarCases = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/all-star-game.json'), 'utf8'));
for (const sample of allStarCases) {
    test(`all-star game: original solution with SCORM ${sample.id}`, async () => {
        const result = await run(allStarCode, { 'zaidejai_data.txt': sample.input, 'zaidejai_res.txt': '' });
        assert.equal(result.exit, 0);
        assert.equal(result.files['zaidejai_res.txt'].replace(/\r\n/g, '\n').trimEnd(), sample.output.replace(/\r\n/g, '\n').trimEnd());
    });
}
