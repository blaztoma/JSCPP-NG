import { asResult } from "../interpreter";
import { CRuntime } from "../rt";
import * as common from "../shared/common";
import { ClassType, ClassVariable, Gen, InitArithmeticNumVariable, Variable, variables } from "../variables";

export = {
    load(rt: CRuntime) {
        rt.include("string");
        const supported = ["I8", "U8", "I16", "U16", "I32", "U32", "I64", "U64", "F32", "F64", "BOOL", "CLASS string < >"];
        rt.defineStruct2("{global}", "optional", {numTemplateArgs: 1, *factory(type: ClassType) {
            const valueType = type.templateSpec[0];
            if (!supported.includes(variables.toStringSequence(rt, valueType, false, false).join(" "))) rt.raiseException("optional: unsupported value type");
            return {_engaged: variables.arithmeticNum("BOOL", 0, "SELF"), _value: yield* rt.defaultValue2(valueType, "SELF", true)};
        }}, ["_engaged", "_value"], {});
        rt.typeMap.optional.braceConstructor = true;
        rt.defineStruct("{global}", "nullopt_t", [], {});
        rt.addToNamespace("std", "nullopt", variables.class(variables.classType("nullopt_t", [], null), {}, "SELF", true), true);
        const engaged = (x: ClassVariable) => (x.members._engaged as InitArithmeticNumVariable).value !== 0;
        function set(x: ClassVariable, value?: Variable): ClassVariable {
            (x.members._engaged as InitArithmeticNumVariable).value = value ? 1 : 0;
            if (value) Object.assign(x.members._value, variables.clone(rt, value, "SELF", false));
            return x;
        }
        for (const sig of supported) {
            const valueType = {t: sig === "CLASS string < >" ? variables.classType("string", [], null) : {sig} as Variable["t"]};
            const type = variables.classType("optional", [valueType.t], null);
            const dst = `CLASS optional < ${sig} >`;
            for (const src of sig === "CLASS string < >" ? [sig, "PTR I8"] : [sig]) {
                rt.regFunc(function*(_rt, _types, ...args): Gen<Variable> {
                    const target = _types[0]?.sig === "CLASS" && _types[0].identifier === "optional" ? _types[0] : type;
                    const x = (yield* rt.defaultValue2(target, "SELF")) as ClassVariable;
                    const converted = rt.cast(target.templateSpec[0], rt.expectValue(args[0]));
                    return set(x, asResult(converted) ?? (yield* converted as Gen<Variable>));
                }, type, "o(_ctor)", rt.typeSignature(`FUNCTION ${dst} ( ${src ? src + " " : ""})`), [-1], null);
            }
        }
        for (const src of ["", "CLASS nullopt_t < >"]) rt.regFunc(function*(_rt, types): Gen<Variable> {
            return yield* rt.defaultValue2(types[0] as ClassType, "SELF");
        }, variables.classType("optional", [], null), "o(_ctor)", rt.typeSignature(`FUNCTION CLASS optional < > ( ${src ? src + " " : ""})`), [-1], null);
        // A converting optional constructor also accepts arithmetic values convertible to T.
        for (const dst of supported) {
            const conversions = rt.ct.implicit[`CLASS optional < ${dst} >`];
            if (dst !== "CLASS string < >") for (const src of supported.filter(x => x !== "CLASS string < >")) {
                conversions[src] = {domain: "optional", fnsig: `FUNCTION Return ( ${src} )`};
            }
            conversions["CLASS nullopt_t < >"] = {domain: "optional", fnsig: "FUNCTION Return ( CLASS nullopt_t < > )"};
        }
        common.regOps(rt, [
            {op: "o(!_)", type: "!ParamObject FUNCTION BOOL ( CLREF CLASS optional < ?0 > )",
                default: (_rt, _types, ...args) => variables.arithmeticNum("BOOL", engaged(args[0] as ClassVariable) ? 0 : 1, null)},
            {op: "o(_=_)", type: "!Arithmetic FUNCTION LREF CLASS optional < ?0 > ( LREF CLASS optional < ?0 > Arithmetic )",
                *default(_rt, _types, ...args): Gen<Variable> {
                    const x = args[0] as ClassVariable;
                    const converted = rt.cast(x.t.templateSpec[0], rt.expectValue(args[1]));
                    return set(x, asResult(converted) ?? (yield* converted as Gen<Variable>));
                }},
            ...["CLREF CLASS string < >", "PTR I8"].map(src => ({op: "o(_=_)" as const,
                type: `FUNCTION LREF CLASS optional < CLASS string < > > ( LREF CLASS optional < CLASS string < > > ${src} )`,
                *default(_rt: CRuntime, _types: unknown, ...args: Variable[]): Gen<Variable> {
                    const converted = rt.cast(variables.classType("string", [], null), rt.expectValue(args[1]));
                    return set(args[0] as ClassVariable, asResult(converted) ?? (yield* converted as Gen<Variable>));
                }})),
            {op: "o(_=_)", type: "!ParamObject FUNCTION LREF CLASS optional < ?0 > ( LREF CLASS optional < ?0 > CLREF CLASS optional < ?0 > )",
                isOverrideOf: "!Class FUNCTION ?0 ( LREF ?0 CLREF ?0 )",
                default: (_rt, _types, ...args) => set(args[0] as ClassVariable, engaged(args[1] as ClassVariable) ? (args[1] as ClassVariable).members._value : undefined)},
            {op: "o(_=_)", type: "!ParamObject FUNCTION LREF CLASS optional < ?0 > ( LREF CLASS optional < ?0 > CLASS nullopt_t < > )",
                default: (_rt, _types, ...args) => set(args[0] as ClassVariable)},
            ...[true, false].map(isConst => ({op: "o(*_)" as const,
                type: `!ParamObject FUNCTION ${isConst ? "CLREF" : "LREF"} ?0 ( ${isConst ? "CLREF" : "LREF"} CLASS optional < ?0 > )`,
                isOverrideOf: isConst ? undefined : "!ParamObject FUNCTION CLREF ?0 ( CLREF CLASS optional < ?0 > )",
                default: (_rt: CRuntime, _types: unknown, ...args: Variable[]) => {
                    const x = args[0] as ClassVariable;
                    if (!engaged(x)) rt.raiseException("optional: dereference of empty value");
                    return isConst ? {...x.members._value, isConst: true} as Variable : x.members._value;
                }})),
            {op: "o(_bool)", type: "!ParamObject FUNCTION BOOL ( CLREF CLASS optional < ?0 > )",
                default: (_rt, _types, ...args) => variables.arithmeticNum("BOOL", engaged(args[0] as ClassVariable) ? 1 : 0, null)},
            ...["o(_==_)", "o(_!=_)"].map(op => ({op: op as "o(_==_)" | "o(_!=_)",
                type: "!ParamObject FUNCTION BOOL ( CLREF CLASS optional < ?0 > CLREF CLASS optional < ?0 > )",
                *default(_rt: CRuntime, _types: unknown, ...args: Variable[]): Gen<Variable> {
                    const [a,b] = args as ClassVariable[];
                    let equal = engaged(a) === engaged(b);
                    if (equal && engaged(a)) {
                        const values = [a.members._value, b.members._value];
                        const result = yield* rt.invokeCall(rt.getOpByParams("{global}", "o(_==_)", values, []), [], ...values);
                        equal = rt.arithmeticNumValue2(result as InitArithmeticNumVariable) !== 0;
                    }
                    return variables.arithmeticNum("BOOL", (op === "o(_==_)" ? equal : !equal) ? 1 : 0, null);
                }}))
        ]);
        common.regMemberFuncs(rt, "optional", [
            {op: "has_value", type: "!ParamObject FUNCTION BOOL ( CLREF CLASS optional < ?0 > )",
                default: (_rt, _types, ...args) => variables.arithmeticNum("BOOL", engaged(args[0] as ClassVariable) ? 1 : 0, null)},
            {op: "reset", type: "!ParamObject FUNCTION VOID ( LREF CLASS optional < ?0 > )",
                default: (_rt, _types, ...args) => {set(args[0] as ClassVariable); return "VOID";}}
        ]);
    }
};
