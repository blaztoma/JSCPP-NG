const fs = require('node:fs');
const path = require('node:path');
const headers = '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <numeric>\n#include <optional>\n#include <cmath>\n#include <charconv>\n#include <fstream>\nusing namespace std;\n';
const cases = [];
const add = (id, body, expected, before = '', files = {}) => cases.push({id, source: headers + before + '\nint main(){' + body + '\n}', expected, files});
add('extrema-ranges', 'vector<int> a={9,2,2,8};auto b=a.begin()+1;auto e=a.end();cout<<(min_element(b,e)-a.begin())<<" "<<(max_element(b,e)-a.begin())<<" "<<(b-a.begin())<<" "<<(e-a.begin())<<" "<<(min_element(b,b)==b)<<" "<<(max_element(b,b)==b);', '1 3 1 4 1 1');
add('accumulate-conversions', 'vector<int>a={2,3};vector<bool>b={false,true,true};vector<long>c={2,3};vector<long long>d={2,3};double initial=0.5;cout<<accumulate(a.begin(),a.end(),initial)<<" "<<initial<<" "<<accumulate(b.begin(),b.end(),0)<<" "<<accumulate(b.begin(),b.end(),0.5)<<" "<<accumulate(c.begin(),c.end(),0.5)<<" "<<accumulate(d.begin(),d.end(),0.5);', '5.5 0.5 2 2.5 5.5 5.5');
add('accumulate-text-copy', 'vector<string>a={"a","b","c"};string init="prefix:";auto b=a.begin();cout<<accumulate(b,a.end(),init)<<" "<<init<<" "<<a[0]<<" "<<(b==a.begin());', 'prefix:abc prefix: a 1');
add('optional-zero-false-braces', 'optional<int>a{0};optional<bool>b{false};optional<double>c(2);optional<string>d{"hi"};optional<int>e{};cout<<a.has_value()<<" "<<*a<<" "<<b.has_value()<<" "<<*b<<" "<<*c<<" "<<*d<<" "<<e.has_value();', '1 0 1 0 2 hi 0');
add('optional-copy-reset', 'optional<string>a{string("abc")};optional<string>b=a;(*b)[0]=\'x\';optional<string>c;c=b;b.reset();cout<<*a<<" "<<*c<<" "<<b.has_value()<<" ";c=nullopt;cout<<(b==c)<<" "<<(b!=a);', 'abc xbc 0 1 1');
add('optional-struct-vector', 'A a;a.text=string("one");a.flag=false;vector<A>v={a};a.text=string("two");cout<<*v[0].text<<" "<<v[0].flag.has_value()<<" "<<*v[0].flag;', 'one 1 0', 'struct A{optional<string>text;optional<bool>flag;};');
add('optional-parameters-return', 'optional<double>x=make();cout<<*x<<" "<<read(4);', '3 4', 'optional<double>make(){return 3;}double read(optional<double>x){return *x;}');
add('optional-const-ref', 'optional<int>a{4};bump(a);cout<<read(a);', '5', 'void bump(optional<int>&a){(*a)++;}int read(const optional<int>&a){return *a;}');
add('nan-through-values', 'double n=NAN;vector<double>a={n,INFINITY,-INFINITY};optional<double>b=n;cout<<isnan(pass(a[0]))<<" "<<isnan(*b)<<" "<<isfinite(a[1])<<" "<<isinf(a[2])<<" "<<a[0]<<" "<<a[1]<<" "<<a[2];', '1 1 0 1 nan inf -inf', 'double pass(double x){return x;}');
add('sort-subrange-stability', 'vector<A>a={{9,0},{2,1},{1,2},{2,3},{8,4}};auto b=a.begin()+1;auto e=a.begin()+4;stable_sort(b,e,[](const A&a,const A&b){if(a.key!=b.key)return a.key<b.key;return false;});for(const A&x:a)cout<<x.id;cout<<" "<<(b-a.begin())<<" "<<(e-a.begin());', '02134 1 4', 'struct A{int key;int id;};');
add('auto-evaluated-once', 'auto a=next();const auto b=next();auto c=values();auto& d=c.at(0);d=7;cout<<a<<" "<<b<<" "<<calls<<" "<<c[0];', '1 2 3 7', 'int calls=0;int next(){return ++calls;}vector<int>values(){++calls;return {3};}');
add('string-prefix-nul-erase', 'string a="",b="a",c="ab";cout<<(a==b)<<" "<<(b==c)<<" "<<(b<c)<<" ";string s="a,b,c";auto it=s.erase(remove(s.begin(),s.end(),\',\'),s.end());cout<<s<<" "<<(it==s.end())<<" ";s.clear();s+=\'x\';cout<<s;', '0 0 1 abc 1 x');
add('string-byte-literals', 'string a="\\xEF\\xBB\\xBF";string b="﻿";string c="\\303\\251";cout<<a.size()<<" "<<(a==b)<<" "<<c.size()<<" "<<(c==string("é"))<<" "<<(int)(unsigned char)a[0];', '3 1 2 1 239');
add('string-iterator-copy', 'char b[]={\'a\',0,\'b\',\'c\'};string s(b,b+3);b[0]=\'x\';cout<<s.size()<<" "<<s[0]<<" "<<(int)s[1]<<" "<<s[2]<<" "<<s.find_first_of("bc")<<" "<<(s.find_first_of("b",3)==string::npos)<<" "<<(s.find_first_of("b",string::npos)==string::npos);', '3 a 0 b 2 1 1');
add('stream-reference-position', 'ifstream f("x",ios::binary);istream& in=f;char c;in.get(c);cout<<c<<" "<<next(in)<<" "<<f.get()<<" "<<f.peek()<<" "<<f.eof()<<" ";f.get(c);cout<<f.fail();', 'a 98 99 -1 1 1', 'int next(istream&f){return f.get();}', {x:'abc'});
add('stream-empty-and-ate', 'ifstream a("empty",ios::binary);cout<<a.peek()<<" "<<a.eof()<<" ";ifstream b("x",ios::binary|ios::ate);cout<<b.peek()<<" "<<b.eof();', '-1 1 -1 1', '', {empty:'', x:'abc'});
add('to-chars-buffer', 'char b[4]={\'x\',\'x\',\'x\',\'x\'};auto r=to_chars(b,b+3,123);cout<<(r.ptr-b)<<" "<<(r.ec==errc())<<" "<<string(b,r.ptr)<<" "<<b[3]<<" ";auto q=to_chars(b,b+2,123);cout<<(q.ptr==b+2)<<" "<<(q.ec==errc::value_too_large)<<" ";auto z=to_chars(b,b,0);cout<<(z.ptr==b)<<" "<<(z.ec==errc::value_too_large);', '3 1 123 x 1 1 1 1');
add('to-chars-integer-bases', 'char b[128];auto r=to_chars(b,b+128,-255,16);cout<<string(b,r.ptr)<<" ";auto q=to_chars(b,b+128,35,36);cout<<string(b,q.ptr)<<" ";long long n=-9223372036854775807;auto z=to_chars(b,b+128,n);cout<<string(b,z.ptr);', '-ff z -9223372036854775807');
add('to-chars-floating', 'vector<double>v={0.0,-0.0,1.0,0.1,1e-5,1e-4,1e6,1e16,1e20,1e21,1e100,1e-100,1.2345678901234567,1000000000000000128.0,5e-324,NAN,INFINITY,-INFINITY};for(double x:v){char b[128];auto r=to_chars(b,b+128,x);cout<<string(b,r.ptr)<<"\\n";}', undefined);

add('optional-held-reference', 'optional<int>a{1};int& r=*a;a=2;cout<<r<<" ";optional<string>b{string("one")};string& t=*b;b=string("two");cout<<t;', '2 two');
add('optional-long-types', 'optional<long>a{0};optional<long long>b{5000000000};vector<optional<long long>>v={b};b=7;cout<<a.has_value()<<" "<<*a<<" "<<*v[0]<<" "<<*b;', '1 0 5000000000 7');
add('to-chars-float32', 'vector<float>v={0.1,1.234567,1e-30,1e30};for(float x:v){char b[128];auto r=to_chars(b,b+128,x);cout<<string(b,r.ptr)<<"\\n";}', undefined);
// Deterministic bit patterns exercise shortest output across binary64 exponents.
let seed=0x9e3779b97f4a7c15n;const values=[];const bits=Buffer.alloc(8);
for(let i=0;i<200;i++){seed=BigInt.asUintN(64,seed*6364136223846793005n+1442695040888963407n);bits.writeBigUInt64LE(seed);const n=bits.readDoubleLE();if(Number.isFinite(n))values.push(n.toExponential(17));}
add('to-chars-binary64-sample', `vector<double>v={${values.join(',')}};for(double x:v){char b[128];auto r=to_chars(b,b+128,x);cout<<string(b,r.ptr)<<"\\n";}`, undefined);

const source = id => fs.readFileSync(path.join(__dirname, 'tables', id + '.cpp'), 'utf8');
for (const n of [0,1,100,1000]) {
    let data='City,Kind,Value\n';const counts=[];
    for(let i=0;i<n;i++){const k=i%5;data+=`G${k},K,${i}\n`;counts[k]=(counts[k]||0)+1;}
    cases.push({id:`group-scale-${n}`,source:source('group-count'),files:{'data.csv':data},expected:'City\tKind\tResult\n'+counts.map((v,k)=>`G${k}\tK\t${v}\n`).join('')});
}
cases.push({id:'csv-full-multiline-crlf',source:source('csv-full-basic'),files:{'data.csv':'\uFEFFActive,Score,Age,Name\r\nTrue,1.5,20,"A, B"\r\nFalse,2,21,"C""D\nE"'},expected:'Name\tAge\tScore\tActive\nA, B\t20\t1.5\tTrue\nC"D\nE\t21\t2\tFalse\n'});
cases.push({id:'csv-nullable-trailing-fields',source:source('nullable-dropna'),files:{'data.csv':'Miestas,Preke,Kiekis\nVilnius,Knyga,4\nKaunas,Knyga\nVilnius,,3\n'},expected:'Miestas\tPreke\tKiekis\nVilnius\tKnyga\t4\nVilnius\t\t3\n'});
for (const groups of [20,100]) {
    const n=groups===20?1000:100;
    let data='City,Kind,Value\n';
    for(let i=0;i<n;i++)data+=`G${i%groups},K,${i}\n`;
    cases.push({id:`group-scale-${n}-groups-${groups}`,source:source('group-count'),files:{'data.csv':data},expected:'City\tKind\tResult\n'+Array.from({length:groups},(_,k)=>`G${k}\tK\t${n/groups}\n`).join('')});
}
cases.push({id:'nullable-sort-ascending',source:source('nullable-sort').replace('(*a.Miestas) > (*b.Miestas)', '(*a.Miestas) < (*b.Miestas)'),files:require('./tables/manifest.json').cases.find(c=>c.id==='nullable-sort').files,expected:undefined});
const nativeOutputs = require('./tables-native-outputs.json');
for(const c of cases) if(c.expected === undefined && c.id in nativeOutputs) c.expected=nativeOutputs[c.id];
module.exports = {cases, headers};
