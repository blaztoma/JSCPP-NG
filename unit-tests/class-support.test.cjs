const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {run} = require('./helpers/run-runtime.cjs');
const cpp = body => '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n' + body;


test('unchanged Blockly class example', async () => {
    const code = fs.readFileSync(path.join(__dirname, 'fixtures/blockly-classes.cpp'), 'utf8');
    assert.deepEqual(await run(code), { output: 'Ona 11.20\nJonas 9.75\n', exit: 0, reads: 0 });
});

test('unchanged Blockly struct example', async () => {
    const code = fs.readFileSync(path.join(__dirname, 'fixtures/blockly-structures.cpp'), 'utf8');
    assert.deepEqual(await run(code), { output: 'Ona 10.50\nJonas P. 9.00\n', exit: 0, reads: 0 });
});

test('unchanged Blockly nested collections example', async () => {
    const code = fs.readFileSync(path.join(__dirname, 'fixtures/blockly-collections.cpp'), 'utf8');
    assert.deepEqual(await run(code), { output: '7 Ona 10000\n7 Jonas 10000\n5 Egle 5000\n', exit: 0, reads: 0 });
});

const cases = require('./fixtures/class-support-cases.cjs');
for (const [name, source, output] of cases) test(name, async () => {
    const result = await run(cpp(source));
    assert.equal(result.exit, 0);
    assert.equal(result.output, output);
});

const failures = [
    ['private by default', 'class A{int x=1;};int main(){A a;return a.x;}', /private/],
    ['private method', 'class A{int secret(){return 1;}public:A(){}};int main(){A a;return a.secret();}', /private/],
    ['private constructor', 'class A{A(){}};int main(){A a;return 0;}', /private/],
    ['private constructor via implicit conversion', 'class A{A(int n){}};void use(A a){}int main(){use(1);return 0;}', /private/],
    ['const method cannot mutate fields', 'class A{int x=0;public:void bad()const{x++;}};int main(){A a;a.bad();return 0;}', /matching|const/i],
    ['const object cannot call mutable method', 'struct A{void bad(){}};int main(){const A a;a.bad();return 0;}', /matching|const/i],
    ['missing default constructor', 'struct A{A(int n){}};int main(){A a;return 0;}', /matching.*ctor/s],
    ['duplicate initializer', 'struct A{int n;A():n(1),n(2){}};int main(){A a;return 0;}', /Duplicate member initializer/],
    ['unknown initializer', 'struct A{A():missing(1){}};int main(){A a;return 0;}', /Unknown member initializer/],
    ['outside function does not inherit member access', 'class A{int n=1;public:int get(int (*reader)(A)){return reader(*this);}};int read(A a){return a.n;}int main(){A a;return a.get(&read);}', /private/],
    ['uninitialized member reads fail', 'struct A{int n;};int main(){A a;return a.n;}', /initiali[sz]ed/i],
    ['const data members stay const after copying', 'struct A{const int n=1;};int main(){A a;A b=a;b.n=2;return 0;}', /matching|const/i],
    ['copy assignment rejects const data members', 'struct A{const int n=1;};int main(){A a;A b;b=a;return 0;}', /Copy assignment is deleted/],
    ['nonaggregate cannot bypass private fields with braces', 'class A{int n;};int main(){A a{2};return 0;}', /matching/],
    ['outside function cannot read caller locals', 'int read(){return hidden;}struct A{int call(){int hidden=8;return read();}};int main(){A a;return a.call();}', /does not exist/],
];
for (const [name, source, pattern] of failures) test(name, async () => {
    await assert.rejects(run(cpp(source)), pattern);
});

test('constructors and methods can suspend for input', async () => {
    const result = await run(cpp('class A{int n;public:A(){cin>>n;}int read(){int x;cin>>x;return n+x;}};int main(){A a;cout<<a.read()<<endl;return 0;}'), ['5', '7']);
    assert.deepEqual(result, { output: '12\n', exit: 0, reads: 2 });
});
