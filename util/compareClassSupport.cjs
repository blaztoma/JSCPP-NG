// Run from a C++ developer shell: npm run class-native-check
// CXX may name cl.exe, g++, or clang++. Generated files stay in ignored lib/.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const cases = require('../unit-tests/fixtures/class-support-cases.cjs');
const { run } = require('../unit-tests/helpers/run-runtime.cjs');
const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, 'lib/class-native');
const compiler = process.env.CXX || (process.platform === 'win32' ? 'cl.exe' : 'g++');
const isMsvc = /(^|[/\\])cl(\.exe)?$/i.test(compiler);
const wrap = source => '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n' + source;
const programs = cases.map(([name, source, expected]) => ({ name, source: wrap(source), expected }));
for (const [name, expected] of [
    ['blockly-classes', 'Ona 11.20\nJonas 9.75\n'],
    ['blockly-structures', 'Ona 10.50\nJonas P. 9.00\n'],
    ['blockly-collections', '7 Ona 10000\n7 Jonas 10000\n5 Egle 5000\n']
]) programs.push({ name, source: fs.readFileSync(path.join(root, 'unit-tests/fixtures', name + '.cpp'), 'utf8'), expected });

(async () => {
    fs.mkdirSync(outputDir, { recursive: true });
    for (const [index, program] of programs.entries()) {
        const source = path.join(outputDir, `case-${index}.cpp`);
        const executable = path.join(outputDir, `case-${index}${process.platform === 'win32' ? '.exe' : ''}`);
        fs.writeFileSync(source, program.source);
        const args = isMsvc
            ? ['/nologo', '/EHsc', '/std:c++17', '/utf-8', source, `/Fe:${executable}`, `/Fo:${path.join(outputDir, `case-${index}.obj`)}`]
            : ['-std=c++17', source, '-o', executable];
        const compilation = spawnSync(compiler, args, { encoding: 'utf8', windowsHide: true, timeout: 60000 });
        if (compilation.error) throw compilation.error;
        assert.equal(compilation.status, 0, `${program.name}:\n${compilation.stdout}\n${compilation.stderr}`);
        const native = spawnSync(executable, [], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
        if (native.error) throw native.error;
        assert.equal(native.status, 0, `${program.name}: native exit status`);
        const nativeOutput = native.stdout.replace(/\r\n/g, '\n');
        const interpreted = await run(program.source);
        assert.equal(interpreted.exit, 0, `${program.name}: interpreter exit status`);
        assert.equal(nativeOutput, program.expected, `${program.name}: C++17 reference output`);
        assert.equal(interpreted.output, nativeOutput, `${program.name}: JSCPP vs C++17`);
        console.log(`PASS ${program.name}`);
    }
    console.log(`${programs.length} programs matched native C++17 output.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
