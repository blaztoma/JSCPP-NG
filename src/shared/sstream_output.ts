import { CRuntime, MemberObject } from "../rt";
import { defineOstream } from "./ios_base_impl";
import * as common from "./common";
import { StringVariable } from "./string_utils";
import { ArithmeticNumVariable, ClassVariable, InitArithmeticNumVariable, TrueIndexPointerVariable, Variable, variables } from "../variables";

type Stream = ClassVariable & {members: {
    buf: TrueIndexPointerVariable<ArithmeticNumVariable>,
    _put: InitArithmeticNumVariable,
}};

export function defineStringStream(rt: CRuntime, name: string, inputMembers: MemberObject[]) {
    (rt.ct.referenceBases ??= {})[name] = ["ostream"];
    const members = inputMembers.filter(m => !["fd", "eofbit", "failbit", "badbit", "boolalpha"].includes(m.name));
    if (!members.some(m => m.name === "buf")) members.push({name: "buf", variable: rt.getCharArrayFromString("")});
    members.push({name: "_put", variable: variables.arithmeticNum("I32", 0, "SELF")});
    defineOstream(rt, name, members, (rt, stream, buffer, length) => {
        const s = stream as unknown as Stream;
        if (stream.members.failbit.value || stream.members.badbit.value) return;
        const memory = s.members.buf.pointee;
        for (let i = 0; i < length.value; i++) {
            const index = s.members._put.value++;
            memory.values[index] = variables.arithmeticNum("I8", Number(rt.arithmeticValue(buffer.pointee.values[buffer.index + i])), {array: memory, index});
        }
        const end = Math.max(s.members._put.value, memory.values.length - 1);
        memory.values[end] = variables.arithmeticNum("I8", 0, {array: memory, index: end});
    });
    registerStringBuffer(rt, name);
}

export function registerStringBuffer(rt: CRuntime, name: string) {
    const sig = `CLASS ${name} < >`;
    rt.typeMap[name].ownedArrayMembers = ["buf"];
    common.regMemberFuncs(rt, name, [
        {op: "str", type: `FUNCTION CLASS string < > ( CLREF ${sig} )`,
            default(rt, _types, value) {
                const stream = value as Stream, result = rt.defaultValue(variables.classType("string", [], null), null) as StringVariable;
                const memory = variables.arrayMemory<ArithmeticNumVariable>({sig: "I8"}, []);
                stream.members.buf.pointee.values.forEach((v, index) => memory.values.push(variables.clone(rt, v, {array: memory, index})));
                if (!memory.values.length) memory.values.push(variables.arithmeticNum("I8", 0, {array: memory, index: 0}));
                result.members._ptr = variables.indexPointer(memory, 0, false, "SELF");
                result.members._size.value = memory.values.length - 1;
                return result;
            }},
        ...["PTR I8", "CLREF CLASS string < >"].map(argument => ({
            op: "str", type: `FUNCTION VOID ( LREF ${sig} ${argument} )`,
            default(rt: CRuntime, _types: unknown, value: Variable, text: Variable): "VOID" {
                setStringBuffer(rt, value, text);
                return "VOID";
            }
        })),
        ...["eof", "fail", "bad", "good"].map(op => ({
            op, type: `FUNCTION BOOL ( CLREF ${sig} )`,
            default(rt: CRuntime, _types: unknown, value: Variable): Variable {
                const m = (value as ClassVariable).members;
                const eof = rt.arithmeticValue(m.eofbit), bad = rt.arithmeticValue(m.badbit), fail = rt.arithmeticValue(m.failbit);
                const result = op === "eof" ? eof : op === "bad" ? bad : op === "fail" ? fail || bad : !(eof || fail || bad);
                return variables.arithmeticNum("BOOL", result ? 1 : 0, null);
            }
        })),
        {op: "clear", type: `FUNCTION VOID ( LREF ${sig} )`, default(rt, _types, value) {
            const m = (value as ClassVariable).members;
            for (const flag of ["eofbit", "badbit", "failbit"]) variables.arithmeticNumAssign(rt, m[flag] as ArithmeticNumVariable, 0);
            return "VOID";
        }},
    ]);
}

export function setStringBuffer(rt: CRuntime, value: Variable, text: Variable): void {
    const stream = value as Stream, str = variables.asClass(text) as StringVariable | null;
    const ptr = variables.asTrueIndexPointer(str ? str.members._ptr : text) ?? rt.raiseException("sstream: invalid text");
    const memory = variables.arrayMemory<ArithmeticNumVariable>({sig: "I8"}, []);
    for (let i = 0; str ? i < str.members._size.value : Number(rt.arithmeticValue(ptr.pointee.values[ptr.index + i])) !== 0; i++) {
        memory.values.push(variables.clone(rt, ptr.pointee.values[ptr.index + i] as ArithmeticNumVariable, {array: memory, index: i}, false));
    }
    memory.values.push(variables.arithmeticNum("I8", 0, {array: memory, index: memory.values.length}));
    stream.members.buf = variables.indexPointer(memory, 0, false, "SELF");
    if (stream.members._put) stream.members._put.value = 0;
}
