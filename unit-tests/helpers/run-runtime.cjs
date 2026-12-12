const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const runtime = fs.readFileSync(process.env.JSCPP_RUNTIME || path.resolve(__dirname, '../../dist/JSCPP.js'), 'utf8');

function run(code, input = []) {
    const context = vm.createContext({ console, setTimeout, clearTimeout, setImmediate, clearImmediate, performance, document: {} });
    context.window = context;
    vm.runInContext(runtime, context);
    return new Promise((resolve, reject) => {
        let output = '', reads = 0;
        const timer = setTimeout(() => reject(Error('Execution timed out')), 8000);
        const fail = error => { clearTimeout(timer); reject(error); };
        try {
            context.JSCPP.run(code, async () => {
                if (reads >= input.length) throw Error('Unexpected input request');
                return input[reads++];
            }, {
                printStdin: false, eventLoopSteps: 1000, maxTimeout: 5000, stopExecutionCheck: () => false,
                stdio: {
                    write: text => { output += text; }, promiseError: fail,
                    finishCallback: exit => { clearTimeout(timer); resolve({ output, exit, reads }); }
                }
            });
        } catch (error) { fail(error); }
    });
}

module.exports = {run};
