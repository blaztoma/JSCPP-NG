import { asResult } from "../interpreter";
import { CRuntime } from "../rt";
import * as common from "../shared/common";
import { PointeeVariable, PointerVariable, Variable, variables, Gen, MaybeUnboundVariable, ResultOrGen } from "../variables";

export = {
    load(rt: CRuntime) {
        common.regGlobalFuncs(rt, [
            {
                op: "iota",
                type: "!Arithmetic !Arithmetic FUNCTION VOID ( PTR ?0 PTR ?0 ?1 )",
                *default(rt, _types, ...args): Gen<"VOID"> {
                    const first = variables.asTrueIndexPointer(args[0]) ?? rt.raiseException("iota(): invalid first iterator");
                    const last = variables.asInitIndexPointer(args[1]) ?? rt.raiseException("iota(): invalid last iterator");
                    if (first.pointee !== last.pointee || first.index < 0 || last.index < first.index || last.index > first.pointee.values.length) rt.raiseException("iota(): invalid range");
                    const value = variables.clone(rt, args[2], "SELF", false);
                    for (let i = first.index; i < last.index; i++) {
                        const element = rt.unbound(variables.arrayMember(first.pointee, i) as MaybeUnboundVariable);
                        yield* rt.invokeCall(rt.getOpByParams("{global}", "o(_=_)", [element, value], []), [], element, value);
                        yield* rt.invokeCall(rt.getOpByParams("{global}", "o(++_)", [value], []), [], value);
                    }
                    return "VOID";
                }
            },
            {
                op: "accumulate",
                type: "!ParamObject !ParamObject FUNCTION ?1 ( PTR ?0 PTR ?0 ?1 )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<Variable> {
                    const [_first, _last, initial] = args as [PointerVariable<PointeeVariable>, PointerVariable<PointeeVariable>, Variable];
                    if (_first.t.pointee.sig === "FUNCTION" || _last.t.pointee.sig === "FUNCTION") {
                        rt.raiseException("accumulate(): Expected a pointer to an object variable");
                    }
                    const init = variables.clone(rt, initial, "SELF", false);
                    const first = variables.asTrueIndexPointer(_first) ?? rt.raiseException("find(): Expected 'first' to point to an element");
                    const last = variables.asInitIndexPointer(_last) ?? rt.raiseException("find(): Expected 'last' to point to an element");
                    if (first.pointee !== last.pointee) {
                        rt.raiseException("accumulate(): Expected 'first' and 'last' to point to an element of the same memory region");
                    }
                    if (first.index < 0 || last.index < first.index || last.index > first.pointee.values.length) rt.raiseException("accumulate(): invalid range");
                    for (let i = first.index; i < last.index; i++) {
                        const elem = rt.unbound(variables.arrayMember(first.pointee, i) as MaybeUnboundVariable);
                        const sum = yield* rt.invokeCall(rt.getOpByParams("{global}", "o(_+_)", [init, elem], []), [], init, elem);
                        if (sum === "VOID") rt.raiseException("accumulate(): addition returned void");
                        yield* rt.invokeCall(rt.getOpByParams("{global}", "o(_=_)", [init, sum], []), [], init, sum);
                    }
                    return init;
                }
            }
        ]);
    }
};

