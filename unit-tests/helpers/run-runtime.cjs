const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const runtime = fs.readFileSync(process.env.JSCPP_RUNTIME || path.resolve(__dirname, '../../dist/JSCPP.js'), 'utf8');

function run(code, input = [], options = {}) {
    const context = vm.createContext({ console, setTimeout, clearTimeout, setImmediate, clearImmediate, performance, document: {} });
    context.window = context;
    vm.runInContext(runtime, context);
    return new Promise((resolve, reject) => {
        let output = '', reads = 0;
        let stopped = false;
        const timer = setTimeout(() => fail(Error('Execution timed out')), options.timeout || 8000);
        const fail = error => { stopped = true; clearTimeout(timer); reject(error); };
        const data = {...options.files};
        try {
            context.JSCPP.run(code, async () => {
                if (reads >= input.length) throw Error('Unexpected input request');
                return input[reads++];
            }, {
                printStdin: false, eventLoopSteps: 1000, maxTimeout: 5000,
                ...options,
                stopExecutionCheck: () => stopped || (options.stopExecutionCheck?.() ?? false),
                fstream: {open(_context, name) {
                    let open = name in data;
                    return {name, is_open: () => open, read: () => open ? data[name] : undefined,
                        clear: () => {data[name] = '';}, write: s => {if (open) data[name] += s;},
                        close: () => {open = false;}};
                }},
                stdio: {
                    write: text => { output += text; if(output.length > 1000000) throw Error('Output limit'); }, promiseError: fail,
                    finishCallback: exit => { stopped = true; clearTimeout(timer); resolve({ output, exit, reads }); }
                }
            });
        } catch (error) { fail(error); }
    });
}

module.exports = {run};
