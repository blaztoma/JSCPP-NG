const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'), crypto = require('node:crypto');
const {run} = require('../unit-tests/helpers/run-runtime.cjs');
const {compilerEnvironment} = require('./compareTablesSupport.cjs');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'lib/blockly-core-native');
const nativeEnabled = process.argv.includes('--native');
const filter = process.argv.find((arg, i) => i > 1 && !arg.startsWith('--'));
async function main() {
    const compiler = nativeEnabled ? compilerEnvironment() : null;
    const isMsvc = compiler && /(^|[/\\])cl(\.exe)?$/i.test(compiler.command);
    const results = [];
    fs.mkdirSync(out, {recursive: true});
    const programs = require('../unit-tests/fixtures/blockly-core/manifest.json').cases.map(c => ({...c, source: fs.readFileSync(path.join(root, 'unit-tests/fixtures/blockly-core', c.id + '.cpp'), 'utf8')}));
    const edges = path.join(root, 'unit-tests/fixtures/blockly-core-edges.cjs');
    if (fs.existsSync(edges)) programs.push(...require(edges).cases);
    for (const c of programs.filter(c => !filter || new RegExp(filter).test(c.id))) {
        let native;
        if (compiler) {
            const dir = path.join(out, c.id); fs.mkdirSync(dir, {recursive: true});
            const source = path.join(dir, 'program.cpp'), exe = path.join(dir, process.platform === 'win32' ? 'program.exe' : 'program');
            fs.writeFileSync(source, c.source);
            const args = isMsvc ? ['/nologo','/std:c++17','/EHsc','/utf-8',source,'/Fe:' + exe,'/Fo:' + path.join(dir,'program.obj')] : ['-std=c++17',source,'-o',exe];
            const build = cp.spawnSync(compiler.command, args, {cwd: dir, env: compiler.env, encoding: 'utf8', windowsHide: true, timeout: 60000});
            if (build.status !== 0) native = {status: 'compile-error', error: build.error?.message || build.stdout + build.stderr};
            else {
                const r = cp.spawnSync(exe, [], {cwd: dir, encoding: 'utf8', input: c.input || '', windowsHide: true, timeout: 10000});
                native = {status: r.status === 0 ? 'ok' : 'error', exit: r.status, output: r.stdout.replaceAll('\r\n', '\n'), error: r.error?.message || r.stderr};
            }
        }
        let jscpp;
        try { jscpp = {status: 'ok', ...await run(c.source, c.input === undefined ? [] : [c.input])}; }
        catch (e) { jscpp = {status: 'error', error: e.message}; }
        const match = jscpp.status === 'ok' && jscpp.exit === 0 && jscpp.output === c.expected && (!compiler || native.status === 'ok' && native.output === c.expected);
        results.push({id: c.id, match, expected: c.expected, jscpp, native});
        if (!match || nativeEnabled) console.log(`${match ? 'PASS' : 'FAIL'} ${c.id} ${match ? '' : (jscpp.error || JSON.stringify({actual: jscpp.output, expected: c.expected, native})).slice(0,250)}`);
    }
    const report = {runtimeSha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/JSCPP.js'))).digest('hex'), compiler: compiler?.command, results};
    fs.writeFileSync(path.join(out, nativeEnabled ? 'native-report.json' : 'report.json'), JSON.stringify(report,null,2));
    console.log(`${results.filter(r => r.match).length}/${results.length} passed`);
    if (results.some(r => !r.match)) process.exitCode = 1;
}
main().catch(e => { console.error(e); process.exitCode = 1; });
