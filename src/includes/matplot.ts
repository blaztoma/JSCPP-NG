import {CRuntime} from '../rt';
import * as common from '../shared/common';
import {PlotEvent, PlotFigure, PlotSeries} from '../shared/plot-types';
import {VectorVariable} from '../shared/vector';
import {StringVariable} from '../shared/string_utils';
import {ArithmeticNumVariable, CFunction, ClassVariable, Gen, MaybeUnboundVariable, ObjectType, Variable, variables} from '../variables';

/** Matplot++ subset emitted by Blockly. No DOM, Plotly or source rewriting here. */
export = {
    load(rt: CRuntime) {
        rt.include('string'); rt.include('vector');
        const handleName = '__matplot_handle';
        rt.defineStruct('{global}', handleName, [
            {name: '_figure', variable: variables.arithmeticNum('I32', 0, 'SELF')},
            {name: '_series', variable: variables.arithmeticNum('I32', -1, 'SELF')}
        ], {});
        const handleType = variables.classType(handleName, [], null);
        const H = `CLASS ${handleName} < >`;
        for (const alias of ['figure_handle', 'axes_handle', 'line_handle', 'bars_handle']) {
            rt.typedefs['matplot::' + alias] = {t: handleType, lvHolder: null};
            rt.typedefs[alias] = {t: handleType, lvHolder: null};
        }
        rt.addToNamespace('matplot', 'automatic', variables.arithmeticNum('I32', 0, 'SELF', true));
        const figures = new Map<number, PlotFigure & {hold: boolean; colorIndex: number}>();
        let current = 0, nextSeries = 1, totalPoints = 0;
        const limitFigures = rt.config.plots?.maxFigures ?? 64;
        const limitPoints = rt.config.plots?.maxPoints ?? 250000;
        const id = (v: Variable, key = '_figure') => rt.arithmeticNumValue2((v as ClassVariable).members[key] as ArithmeticNumVariable);
        const handle = (figure: number, series = -1) => variables.class(handleType, {
            _figure: variables.arithmeticNum('I32', figure, 'SELF'), _series: variables.arithmeticNum('I32', series, 'SELF')
        }, null);
        function figure() {
            if (!current) createFigure();
            return figures.get(current)!;
        }
        function byHandle(v: Variable) {
            return figures.get(id(v)) ?? rt.raiseException('matplot: invalid or empty figure handle');
        }
        function createFigure() {
            if (figures.size >= limitFigures) rt.raiseException('matplot: figure limit exceeded');
            current = figures.size + 1;
            figures.set(current, {id: current, title: '', xlabel: '', ylabel: '', grid: false,
                xticks: [], yticks: [], xticklabels: [], yticklabels: [], series: [], hold: false, colorIndex: 0});
            return handle(current);
        }
        function snapshot(f: PlotFigure): PlotFigure {
            return {id: f.id, title: f.title, xlabel: f.xlabel, ylabel: f.ylabel, grid: f.grid,
                xticks: f.xticks.slice(), yticks: f.yticks.slice(), xticklabels: f.xticklabels.slice(), yticklabels: f.yticklabels.slice(),
                series: f.series.map(s => ({...s, x: s.x.slice(), y: s.y.slice()}))};
        }
        function* publish(event: PlotEvent): Gen<'VOID'> {
            if (!rt.config.plots?.onEvent) rt.raiseException('matplot: graphics host is not connected');
            const result = rt.config.plots.onEvent(event);
            if (result && typeof result.then === 'function') {
                let ready = false, failed = false, failure: unknown;
                Promise.resolve(result).then(() => {ready = true;}, error => {failure = error; failed = true; ready = true;});
                while (!ready) yield;
                if (failed) rt.raiseException('matplot: ' + (failure instanceof Error ? failure.message : String(failure)));
            }
            return 'VOID';
        }
        function items(v: Variable): Variable[] {
            const x = v as VectorVariable<Variable>;
            const size = rt.arithmeticNumValue2(x.members._sz);
            if (size > limitPoints) rt.raiseException('matplot: point limit exceeded');
            return Array.from({length: size}, (_, i) => rt.unbound(variables.arrayMember(x.members._ptr.pointee, x.members._ptr.index + i) as MaybeUnboundVariable));
        }
        const numbers = (v: Variable) => items(v).map(x => Number(rt.arithmeticValue(x)));
        const string = (v: Variable) => {
            const s = v as StringVariable;
            const pointer = variables.asTrueIndexPointerOfElem(s.members._ptr, variables.uninitArithmeticNum('I8', null)) ?? rt.raiseException('matplot: invalid string');
            return rt.getStringFromCharArray(pointer, rt.arithmeticNumValue2(s.members._size));
        };
        function vector(values: (string | number)[], element: ObjectType): ClassVariable {
            const memory = variables.arrayMemory<Variable>(element, []);
            for (const value of values) {
                let entry: Variable;
                if (typeof value === 'string') {
                    const bytes = rt.getCharArrayFromString(value);
                    entry = variables.class(element as typeof handleType, {_ptr: bytes,
                        _size: variables.arithmeticNum('I32', bytes.pointee.values.length - 1, 'SELF')}, null);
                } else entry = variables.arithmeticNum('F64', value, null);
                memory.values.push(variables.clone(rt, entry, {array: memory, index: memory.values.length}, false));
            }
            return variables.class(variables.classType('vector', [element], null), {
                _ptr: variables.indexPointer(memory, 0, false, 'SELF'), _sz: variables.arithmeticNum('I32', values.length, 'SELF'),
                _cap: variables.arithmeticNum('I32', values.length, 'SELF')}, null);
        }
        const reg = (name: string, type: string, fn: CFunction) => rt.regFunc(fn, '{global}', 'matplot::' + name, rt.typeSignature(type.replace(/\s+/g, ' ')), [], null);
        const member = (name: string, type: string, fn: CFunction) => rt.regFunc(fn, handleType, name, rt.typeSignature(type), [], null);
        common.regOps(rt, [
            {op: 'o(_->_)', type: `FUNCTION PTR ${H} ( CLREF ${H} )`, default(_rt, _types, ...args) {byHandle(args[0]); return variables.directPointer(args[0] as ClassVariable, null);}},
            {op: 'o(_bool)', type: `FUNCTION BOOL ( CLREF ${H} )`, default: (_rt, _types, ...a) => variables.arithmeticNum('BOOL', id(a[0]) ? 1 : 0, null)},
            {op: 'o(!_)', type: `FUNCTION BOOL ( CLREF ${H} )`, default: (_rt, _types, ...a) => variables.arithmeticNum('BOOL', id(a[0]) ? 0 : 1, null)}
        ]);
        for (const params of ['', 'BOOL']) reg('figure', `FUNCTION ${H} ( ${params} )`, () => createFigure());
        reg('figure', `FUNCTION ${H} ( CLREF ${H} )`, (_rt, _types, ...args) => {current = byHandle(args[0]).id; return handle(current);});
        reg('gcf', `FUNCTION ${H} ( )`, () => handle(figure().id));
        reg('gca', `FUNCTION ${H} ( )`, () => handle(figure().id, -2));
        reg('hold', 'FUNCTION VOID ( BOOL )', (_rt, _types, ...a) => {figure().hold = !!rt.arithmeticValue(a[0]); return 'VOID';});
        reg('grid', 'FUNCTION VOID ( BOOL )', (_rt, _types, ...a) => {figure().grid = !!rt.arithmeticValue(a[0]); return 'VOID';});
        reg('axis', 'FUNCTION VOID ( I32 )', () => {figure(); return 'VOID';});
        for (const key of ['title', 'xlabel', 'ylabel'] as const) reg(key, 'FUNCTION VOID ( CLREF CLASS string < > )', (_rt, _types, ...a) => {figure()[key] = string(a[0]); return 'VOID';});
        for (const key of ['xticks', 'yticks', 'xticklabels', 'yticklabels'] as const) {
            const labels = key.endsWith('labels'), elem: ObjectType = labels ? variables.classType('string', [], null) : {sig: 'F64'};
            const returnType = labels ? 'CLASS vector < CLASS string < > >' : 'CLASS vector < F64 >';
            reg(key, `FUNCTION VOID ( CLREF ${returnType} )`, (_rt, _types, ...a) => {
                if (labels) (figure()[key] as string[]) = items(a[0]).map(string);
                else (figure()[key] as number[]) = numbers(a[0]);
                return 'VOID';
            });
            member(key, `FUNCTION ${returnType} ( CLREF ${H} )`, (_rt, _types, ...a) => vector(byHandle(a[0])[key], elem));
        }
        function add(type: PlotSeries['type'], x: number[], y: number[]) {
            if (x.length !== y.length) rt.raiseException('matplot: X and Y must have equal lengths');
            const f = figure();
            const removed = f.hold ? 0 : f.series.reduce((n, s) => n + s.x.length, 0);
            if (totalPoints - removed + x.length > limitPoints) rt.raiseException('matplot: point limit exceeded');
            if (!f.hold) {totalPoints -= removed; f.series = []; f.colorIndex = 0;}
            let gap = x.length > 1 ? x.slice(1).reduce((min, value, i) => Math.min(min, value - x[i]), Infinity) : 1;
            if (!(gap > 0) || !Number.isFinite(gap)) gap = 1;
            const s = {id: nextSeries++, type, x, y, color: f.colorIndex++, width: 0.8 * gap};
            totalPoints += x.length; f.series.push(s);
            return handle(f.id, s.id);
        }
        for (const [name, type] of [['plot', 'line'], ['scatter', 'scatter'], ['bar', 'bar'], ['fill', 'fill']] as const) {
            reg(name, `!Arithmetic !Arithmetic FUNCTION ${H} ( CLREF CLASS vector < ?0 > CLREF CLASS vector < ?1 > )`,
                (_rt, _types, ...a) => add(type, numbers(a[0]), numbers(a[1])));
        }
        member('get_color_and_bump', `FUNCTION I32 ( CLREF ${H} )`, (_rt, _types, ...a) => variables.arithmeticNum('I32', byHandle(a[0]).colorIndex++, null));
        for (const property of ['color', 'bar_width'] as const) {
            member(property, `FUNCTION ${H} ( CLREF ${H} ${property === 'color' ? 'I32' : 'F64'} )`, (_rt, _types, ...a) => {
                const f = byHandle(a[0]), s = f.series.find(s => s.id === id(a[0], '_series'));
                if (!s) rt.raiseException('matplot: series handle required');
                const value = Number(rt.arithmeticValue(a[1]));
                if (property === 'color') s.color = value;
                else {
                    if (!(value > 0) || !Number.isFinite(value)) rt.raiseException('matplot: bar width must be positive');
                    const gap = s.x.length > 1 ? s.x.slice(1).reduce((min, x, i) => Math.min(min, x - s.x[i]), Infinity) : 1;
                    s.width = value * (gap > 0 ? gap : 1);
                }
                return handle(f.id, s.id);
            });
        }
        member('draw', `FUNCTION VOID ( CLREF ${H} )`, function*(_rt, _types, ...a) {return yield* publish({type: 'draw', figure: snapshot(byHandle(a[0]))});});
        const show: CFunction = function*() {return yield* publish({type: 'show', figures: [...figures.values()].map(snapshot)});};
        reg('show', 'FUNCTION VOID ( )', show);
        reg('wait', 'FUNCTION VOID ( )', show);
        reg('save', 'FUNCTION BOOL ( CLREF CLASS string < > )', function*(_rt, _types, ...a): Gen<Variable> {
            const path = string(a[0]);
            if (!/\.(png|svg)$/i.test(path)) rt.raiseException('matplot: this host supports PNG and SVG export');
            yield* publish({type: 'save', figure: snapshot(figure()), path});
            return variables.arithmeticNum('BOOL', 1, null);
        });
    }
};
