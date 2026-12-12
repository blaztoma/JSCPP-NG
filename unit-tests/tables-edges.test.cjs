const {test} = require('node:test');
const assert = require('node:assert/strict');
const {run} = require('./helpers/run-runtime.cjs');
const {cases,headers} = require('./fixtures/tables-edge-cases.cjs');
for(const c of cases) if(c.expected!==undefined) test(`tables edge: ${c.id}`,async()=>{
    const result=await run(c.source,[],{files:c.files,maxTimeout:20000,timeout:25000});
    assert.equal(result.exit,0);assert.equal(result.output,c.expected);
});
const failures=[
    ['vector-at-end','vector<int>a={1};cout<<a.at(1);',/out of range/],
    ['vector-at-negative','vector<int>a={1};cout<<a.at(-1);',/out of range/],
    ['vector-at-const','const vector<int>a={1};a.at(0)=2;',/const|matching/],
    ['optional-empty-deref','optional<int>a;cout<<*a;',/empty value/],
    ['optional-const-deref','const optional<int>a{2};*a=3;',/const|matching/],
    ['optional-inconsistent-type','optional<int>a; a=string("bad");',/matching|Cast/],
    ['lambda-conflicting-returns','auto f=[](int x){if(x)return true;return 0;};',/inconsistent return types/],
    ['lambda-void-value-returns','auto f=[](int x){if(x)return;return true;};',/inconsistent return types/],
    ['pointer-unrelated','int a[1];int b[1];cout<<(a-b);',/different memory regions/],
    ['extrema-reversed-range','vector<int>a={1,2};min_element(a.end(),a.begin());',/invalid range/],
    ['to-chars-reversed','char b[4];to_chars(b+3,b,1);',/invalid buffer range/],
    ['to-chars-invalid-base','char b[4];to_chars(b,b+4,1,1);',/base/],
    ['byte-escape-range','string s="\\x123";',/out of range/],
];
for(const[id,body,pattern]of failures)test(`tables reject: ${id}`,async()=>assert.rejects(run(headers+'int main(){'+body+'}'),pattern));
test('sort comparator respects step limit',async()=>assert.rejects(run(headers+'int main(){vector<int>a={2,1};stable_sort(a.begin(),a.end(),[](const int&a,const int&b)->bool{while(true){}return a<b;});}',[],{maxExecutionSteps:2000}),/step limit/));
test('sort comparator respects manual stop',async()=>{
    let checks=0;
    await assert.rejects(run(headers+'int main(){vector<int>a={2,1};stable_sort(a.begin(),a.end(),[](const int&a,const int&b)->bool{while(true){}return a<b;});}',[],{stopExecutionCheck:()=>++checks>2000}),/terminated manually/);
});

test('sort comparator respects elapsed time limit',async()=>assert.rejects(run(headers+'int main(){vector<int>a={2,1};stable_sort(a.begin(),a.end(),[](const int&a,const int&b)->bool{while(true){}return a<b;});}',[],{maxTimeout:20}),/Time limit exceeded/));
