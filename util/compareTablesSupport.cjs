// Frozen, unchanged Blockly programs plus independent boundary cases.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const {run}=require('../unit-tests/helpers/run-runtime.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'lib/tables-native');
function compilerEnvironment(){
    if(process.env.CXX)return {command:process.env.CXX,env:process.env};
    if(process.platform!=='win32')return {command:'g++',env:process.env};
    const vswhere=path.join(process.env['ProgramFiles(x86)'],'Microsoft Visual Studio/Installer/vswhere.exe');
    const installation=cp.execFileSync(vswhere,['-latest','-products','*','-requires','Microsoft.VisualStudio.Component.VC.Tools.x86.x64','-property','installationPath'],{encoding:'utf8',windowsHide:true}).trim();
    const batch=path.join(installation,'VC/Auxiliary/Build/vcvars64.bat');
    const output=cp.execFileSync(process.env.ComSpec,['/d','/s','/c',`""${batch}" >nul && set"`],{encoding:'utf8',windowsVerbatimArguments:true,windowsHide:true});
    const env={...process.env};for(const line of output.split(/\r?\n/)){const i=line.indexOf('=');if(i>0)env[line.slice(0,i)]=line.slice(i+1);}
    const version=fs.readdirSync(path.join(installation,'VC/Tools/MSVC')).sort().at(-1);
    return {command:path.join(installation,'VC/Tools/MSVC',version,'bin/Hostx64/x64/cl.exe'),env};
}
const programs=require('../unit-tests/fixtures/tables/manifest.json').cases.map(c=>({...c,source:fs.readFileSync(path.join(root,'unit-tests/fixtures/tables',c.id+'.cpp'),'utf8')})).concat(require('../unit-tests/fixtures/tables-edge-cases.cjs').cases);
async function main(){
    const compiler=compilerEnvironment(),isMsvc=/(^|[/\\])cl(\.exe)?$/i.test(compiler.command),results=[];
    const selected=process.argv[2]?new RegExp(process.argv[2]):null;
    fs.mkdirSync(out,{recursive:true});
    for(const c of programs.filter(c=>!selected||selected.test(c.id))){
        const dir=path.join(out,c.id);fs.mkdirSync(dir,{recursive:true});
        const source=path.join(dir,'program.cpp'),exe=path.join(dir,process.platform==='win32'?'program.exe':'program');fs.writeFileSync(source,c.source);
        for(const[name,data]of Object.entries(c.files||{}))fs.writeFileSync(path.join(dir,name),data);
        const args=isMsvc?['/nologo','/std:c++17','/EHsc','/utf-8',source,'/Fe:'+exe,'/Fo:'+path.join(dir,'program.obj')]:['-std=c++17',source,'-o',exe];
        const compilation=cp.spawnSync(compiler.command,args,{cwd:dir,env:compiler.env,encoding:'utf8',windowsHide:true,timeout:60000});
        let native;
        if(compilation.status!==0)native={status:'compile-error',error:compilation.error?.message||compilation.stdout+compilation.stderr};
        else{const r=cp.spawnSync(exe,[],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:20000});native={status:r.status===0?'ok':'exit',exit:r.status,output:r.stdout.replaceAll('\r\n','\n'),error:r.error?.message||r.stderr||undefined};}
        let jscpp;const started=performance.now();
        try{jscpp={status:'ok',...await run(c.source,[],{files:c.files,maxTimeout:20000,timeout:25000})};}catch(e){jscpp={status:'error',error:e.message};}
        const match=native.status==='ok'&&jscpp.status==='ok'&&jscpp.exit===0&&native.output===jscpp.output&&(c.expected===undefined||native.output===c.expected);
        results.push({id:c.id,native,jscpp,match,elapsedMs:Math.round(performance.now()-started)});
        console.log(`${match?'PASS':'FAIL'} ${c.id}${match?'':' '+JSON.stringify({native,jscpp,expected:c.expected})}`);
    }
    const nativeRejects=[];
    if(!selected)for(const[id,body]of [
        ['const-vector-at','const vector<int>a={1};a.at(0)=2;'],
        ['const-optional','const optional<int>a{1};*a=2;'],
        ['optional-invalid-type','optional<int>a; a=string("bad");'],
        ['lambda-conflicting-returns','auto f=[](int x){if(x)return true;return 0;};'],
        ['lambda-void-value-returns','auto f=[](int x){if(x)return;return true;};']
    ]){
        const source=path.join(out,'reject-'+id+'.cpp');
        fs.writeFileSync(source,require('../unit-tests/fixtures/tables-edge-cases.cjs').headers+'int main(){'+body+'}');
        const args=isMsvc?['/nologo','/std:c++17','/EHsc','/utf-8','/c',source,'/Fo:'+path.join(out,'reject-'+id+'.obj')]:['-std=c++17','-fsyntax-only',source];
        const r=cp.spawnSync(compiler.command,args,{cwd:out,env:compiler.env,encoding:'utf8',windowsHide:true,timeout:60000});
        let error;try{await run(fs.readFileSync(source,'utf8'));}catch(e){error=e.message;}
        const match=r.status!==null&&r.status!==0&&!!error;
        nativeRejects.push({id,match,nativeStatus:r.status,jscppError:error});
        console.log(`${match?'PASS':'FAIL'} rejected ${id}`);
    }
    const report={runtimeSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/JSCPP.js'))).digest('hex'),compiler:compiler.command,results,nativeRejects};
    fs.writeFileSync(path.join(out,selected?'selected-report.json':'report.json'),JSON.stringify(report,null,2)+'\n');
    console.log(`${results.filter(r=>r.match).length}/${results.length} matched C++17 and recorded expectations.`);
    if(results.some(r=>!r.match)||nativeRejects.some(r=>!r.match))process.exitCode=1;
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={compilerEnvironment};
