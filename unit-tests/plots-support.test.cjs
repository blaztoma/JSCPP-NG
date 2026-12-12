const {test}=require('node:test'),assert=require('node:assert/strict');
const {run}=require('./helpers/run-runtime.cjs');
const header='#include <matplot/matplot.h>\n#include <vector>\n#include <string>\n#include <iostream>\nusing namespace std;\n';
const code=body=>header+'int main(){'+body+'return 0;}';
const json=x=>JSON.parse(JSON.stringify(x));
async function execute(body,extra={}){const events=[];const result=await run(code(body),[],{plots:{onEvent:e=>{events.push(json(e));},...extra}});return {events,result};}
test('three figures, heterogeneous arithmetic lists, copied data, handles and categories',async()=>{
 const {events}=await execute(`vector<matplot::figure_handle> fs;matplot::figure_handle f;
 if(!f) f=matplot::figure(true);fs.push_back(f);matplot::hold(true);
 vector<int> x={0,1,2};vector<double> y={1.5,2.5,3.5};matplot::plot(x,y);y[0]=99;
 matplot::scatter(x,y);matplot::title("Temperatūra");matplot::grid(true);
 matplot::xticks(vector<double>{0,1,2});matplot::xticklabels(vector<string>{"A","B","C"});
 f=matplot::figure(true);fs.push_back(f);matplot::bar(x,y)->bar_width(0.5);
 f=matplot::figure(true);fs.push_back(f);matplot::scatter(vector<bool>{false,true},vector<long long>{5,7});
 for(auto item:fs)item->draw();matplot::wait();`);
 assert.deepEqual(events.map(x=>x.type),['draw','draw','draw','show']);
 const figs=events.at(-1).figures;assert.equal(figs.length,3);assert.equal(figs[0].title,'Temperatūra');assert.equal(figs[0].grid,true);
 assert.deepEqual(figs[0].series[0].y,[1.5,2.5,3.5]);assert.deepEqual(figs[0].series[1].y,[99,2.5,3.5]);
 assert.deepEqual(figs[0].xticklabels,['A','B','C']);assert.equal(figs[1].series[0].width,.5);assert.deepEqual(figs[2].series[0].x,[0,1]);
});
test('dynamic label getters return independent Unicode strings',async()=>{
 const {result}=await execute('matplot::xticklabels(vector<string>{"Ąžuolas","B"});auto names=matplot::gca()->xticklabels();names[0]="X";cout<<matplot::gca()->xticklabels()[0];');
 assert.equal(result.output,'Ąžuolas');
});
test('fill and shared series color; repeated and negative bar positions',async()=>{
 const {events}=await execute('matplot::figure(true);matplot::hold(true);auto c=matplot::gca()->get_color_and_bump();for(int i=0;i<2;++i)matplot::fill(vector<double>{-.4,.4,.4,-.4},vector<double>{0,0,-2,-2})->color(c);matplot::show();');
 const s=events[0].figures[0].series;assert.equal(s.length,2);assert.equal(s[0].color,s[1].color);assert.deepEqual(s[0].y,[0,0,-2,-2]);
});
test('show snapshots, repeated show, independent runs and hold(false)',async()=>{
 const {events}=await execute('vector<int>x={1},y={2};matplot::plot(x,y);matplot::show();matplot::plot(x,vector<int>{7});matplot::show();');
 assert.equal(events[0].figures[0].series.length,1);assert.deepEqual(events[0].figures[0].series[0].y,[2]);assert.deepEqual(events[1].figures[0].series[0].y,[7]);
 assert.deepEqual((await execute('matplot::show();')).events[0].figures,[]);
});
test('empty arrays, single point, and handle reselection',async()=>{
 const {events}=await execute('auto a=matplot::figure(true);matplot::plot(vector<int>{},vector<int>{});auto b=matplot::figure(true);matplot::scatter(vector<int>{1},vector<int>{2});matplot::figure(a);matplot::title("First");matplot::show();');
 assert.equal(events[0].figures[0].title,'First');assert.equal(events[0].figures[0].series[0].x.length,0);assert.deepEqual(events[0].figures[1].series[0].x,[1]);
});
test('save awaits host acknowledgement before the next C++ statement',async()=>{
 const order=[];const result=await run(code('matplot::plot(vector<int>{1},vector<int>{2});matplot::save("graph.svg");matplot::title("After save");matplot::show();'),[],{plots:{onEvent:async event=>{order.push(event.type);if(event.type==='save'){assert.equal(event.figure.title,'');await new Promise(r=>setTimeout(r,25));order.push('saved');}else assert.equal(event.figures[0].title,'After save');}}});
 assert.equal(result.exit,0);assert.deepEqual(order,['save','saved','show']);
});
test('async host rejection is reported',async()=>{await assert.rejects(run(code('matplot::show();'),[],{plots:{onEvent:async()=>{throw Error('render failed');}}}),/render failed/);});
test('stop while awaiting renderer does not execute later C++',async()=>{let stopped=false;await assert.rejects(run(code('matplot::show();cout<<"late";'),[],{stopExecutionCheck:()=>stopped,plots:{onEvent:()=>new Promise(()=>{setTimeout(()=>{stopped=true;},10);})}}),/terminated/);});
for(const [name,body,options,error]of [
 ['length mismatch','matplot::plot(vector<int>{1},vector<int>{});',{},/equal lengths/],
 ['empty handle','matplot::figure_handle f;f->draw();',{},/empty figure handle/],
 ['point limit','matplot::plot(vector<int>{1,2},vector<int>{1,2});',{maxPoints:1},/point limit/],
 ['figure limit','matplot::figure();matplot::figure();',{maxFigures:1},/figure limit/],
 ['export format','matplot::save("x.pdf");',{},/PNG and SVG/],
 ['bar width','matplot::bar(vector<int>{1},vector<int>{2})->bar_width(-1);',{},/positive/]
])test('rejects '+name,async()=>assert.rejects(execute(body,options),error));
test('unconnected graphics host fails clearly',async()=>assert.rejects(run(code('matplot::show();')),/host is not connected/));
test('ordinary programs still work without graphics',async()=>assert.equal((await run('#include <iostream>\nint main(){std::cout<<42;return 0;}')).output,'42'));
test('replacing a figure series reuses its point budget',async()=>{
 const {events}=await execute('matplot::plot(vector<int>{1,2},vector<int>{3,4});matplot::plot(vector<int>{1,2},vector<int>{5,6});matplot::show();',{maxPoints:2});
 assert.deepEqual(events[0].figures[0].series[0].y,[5,6]);
});
test('a rejected host promise without an error value still fails',async()=>{
 await assert.rejects(run(code('matplot::show();'),[],{plots:{onEvent:()=>Promise.reject()}}),/matplot: undefined/);
});
test('iota uses independent accumulator, converts to double elements and preserves subrange',async()=>{
 const result=await run('#include <numeric>\n#include <vector>\n#include <iostream>\nint main(){std::vector<double> x={9,9,9,9};int n=2;std::iota(x.begin()+1,x.end()-1,n);std::iota(x.end(),x.end(),0);for(auto v:x)std::cout<<v<<" ";std::cout<<n;return 0;}');
 assert.equal(result.output,'9 2 3 9 2');
});
