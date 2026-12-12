import { defineStringStream, registerStringBuffer, setStringBuffer } from "../shared/sstream_output";
import { CRuntime } from "../rt";
import { StringVariable } from "../shared/string_utils";
import * as ios_base from "../shared/ios_base";
import * as common from "../shared/common";
import * as utf8 from "../utf8";
import { AbstractVariable, ArithmeticBigVariable, ArithmeticNumVariable, ClassType, InitArithmeticBigVariable, InitArithmeticNumVariable, InitIndexPointerVariable, InitPointerVariable, MaybeLeft, Variable, variables } from "../variables";

type IStringStreamValue = ios_base.IStreamValue;
type IStringStreamVariable = AbstractVariable<ios_base.OStreamType, IStringStreamValue>;

export = {
    load(rt: CRuntime) {
        rt.include("iostream");

        if (!rt.varAlreadyDefined("endl")) {
            const endl = rt.getCharArrayFromString("\n");
            rt.addToNamespace("std", "endl", endl, true);
        }

        for (const structName of ["istringstream", "stringstream", "ostringstream"]) {
            const charType = variables.arithmeticNumType("I8");
            const members = [
                {
                    name: "buf",
                    variable: variables.indexPointer<ArithmeticNumVariable>(variables.arrayMemory<ArithmeticNumVariable>(charType, []), 0, false, "SELF")
                },
                {
                    name: "fd",
                    variable: variables.uninitArithmeticNum("I32", "SELF"),
                },
                {
                    name: "eofbit",
                    variable: variables.arithmeticNum("BOOL", 0, "SELF"),
                },
                {
                    name: "badbit",
                    variable: variables.arithmeticNum("BOOL", 0, "SELF"),
                },
                {
                    name: "failbit",
                    variable: variables.arithmeticNum("BOOL", 0, "SELF"),
                },
            ];
            if (structName === "istringstream") {
                rt.defineStruct("{global}", structName, members, {});
                registerStringBuffer(rt, structName);
            } else defineStringStream(rt, structName, members);


            const whitespaceChars = [0, 9, 10, 11, 12, 13, 32];

            const inputHandlers: common.OpHandler[] = [
                {
                    op: "o(!_)",
                    type: `FUNCTION BOOL ( LREF CLASS ${structName} < > )`,
                    default(_rt: CRuntime, _templateTypes, ...args: Variable[]): InitArithmeticNumVariable {
                        const [_this] = args as [IStringStreamVariable];
                        const failbit = _this.members.failbit.value;
                        const badbit = _this.members.badbit.value;
                        return variables.arithmeticNum("BOOL", failbit | badbit, null);
                    }
                },
                {
                    op: "o(_bool)",
                    type: `FUNCTION BOOL ( LREF CLASS ${structName} < > )`,
                    default(_rt: CRuntime, _templateTypes, ...args: Variable[]): ArithmeticNumVariable {
                        const [_this] = args as [IStringStreamVariable];
                        const failbit = _this.members.failbit.value;
                        const badbit = _this.members.badbit.value;
                        return variables.arithmeticNum("BOOL", (failbit !== 0 || badbit !== 0) ? 0 : 1, null);
                    }
                },
                {
                    op: "o(_>>_)",
                    type: `FUNCTION LREF CLASS ${structName} < > ( LREF CLASS ${structName} < > LREF Arithmetic )`,
                    default(_rt: CRuntime, _templateTypes, ...args: Variable[]): IStringStreamVariable {
                        const [l, r] = args as [IStringStreamVariable, ArithmeticNumVariable | ArithmeticBigVariable];
                        // TODO: this and istream functions share equal code. Merge into a single shared function
                        const buf = l.members.buf;
                        const eofbit = l.members.eofbit;
                        const failbit = l.members.failbit;
                        //const badbit = l.members.badbit;
                        if (eofbit.value || failbit.value || l.members.badbit.value) {
                            failbit.value = 1;
                            return l;
                        }
                        let char: number;
                        while (true) {
                            if (buf.pointee.values.length - 1 <= buf.index) {
                                failbit.value = 1;
                                eofbit.value = 1;
                                return l;
                            }
                            char = rt.arithmeticNumValue2(variables.arrayMember(buf.pointee, buf.index));
                            if (!(whitespaceChars.includes(char))) {
                                break;
                            }
                            buf.index++;
                        }
                        if (r.t.sig === "I8") {
                            variables.arithmeticNumAssign(rt, r as ArithmeticNumVariable, char);
                            buf.index++;
                        } else {
                            let wordValues: number[] = [];
                            while (!(whitespaceChars.includes(char))) {
                                wordValues.push(char);
                                buf.index++;
                                if (buf.pointee.values.length - 1 <= buf.index) {
                                    eofbit.value = 1;
                                    break;
                                }
                                char = rt.arithmeticNumValue2(variables.arrayMember(buf.pointee, buf.index));
                                if (failbit.value === 1) {
                                    return l;
                                }
                            }
                            if (wordValues.length === 0) {
                                failbit.value = 1;
                                return l;
                            }
                            const wordString = utf8.fromUtf8CharArray(new Uint8Array(wordValues));
                            if (r.t.sig in variables.arithmeticNumSig) {
                                const num = Number.parseFloat(wordString);
                                if (Number.isNaN(num)) {
                                    l.members.failbit.value = 1;
                                    return l;
                                }
                                variables.arithmeticNumAssign(rt, r as ArithmeticNumVariable, num);
                            } else {
                                let num: bigint;
                                try {
                                    num = BigInt(wordString);
                                } catch (e) {
                                    l.members.failbit.value = 1;
                                    return l;
                                }
                                variables.arithmeticBigAssign(rt, r as ArithmeticBigVariable, num);
                            }
                        }
                        rt.adjustArithmeticAnyValue((r as InitArithmeticNumVariable | InitArithmeticBigVariable));
                        return l;
                    },
                },
                {
                    op: "o(_>>_)",
                    type: `FUNCTION LREF CLASS ${structName} < > ( LREF CLASS ${structName} < > LREF CLASS string < > )`,
                    default(rt: CRuntime, _templateTypes, ...args: Variable[]): IStringStreamVariable {
                        const [l, r] = args as [IStringStreamVariable, StringVariable];
                        const eofbit = l.members.eofbit;
                        const failbit = l.members.failbit;
                        const buf = l.members.buf;
                        if (failbit.value || l.members.badbit.value || eofbit.value) { failbit.value = 1; return l; }
                        let char: InitArithmeticNumVariable;
                        while (true) {
                            char = rt.expectValue(variables.arrayMember(buf.pointee, buf.index)) as InitArithmeticNumVariable;
                            if (char.value === 0) {
                                eofbit.value = 1;
                                failbit.value = 1;
                                return l;
                            }
                            if (!(whitespaceChars.includes(char.value))) {
                                break;
                            }
                            variables.indexPointerAssignIndex(rt, buf, buf.index + 1);
                        }

                        let i = 0;
                        const memory = variables.arrayMemory<ArithmeticNumVariable>(variables.arithmeticNumType("I8"), []);
                        while (!(whitespaceChars.includes(char.value))) {
                            memory.values.push(variables.arithmeticNum("I8", char.value, { array: memory, index: i }));
                            variables.indexPointerAssignIndex(rt, buf, buf.index + 1);
                            char = rt.expectValue(variables.arrayMember(buf.pointee, buf.index)) as InitArithmeticNumVariable;
                            i++;
                            if (char.value === 0) {
                                eofbit.value = 1;
                                break;
                            }
                        }
                        memory.values.push(variables.arithmeticNum("I8", 0, { array: memory, index: i }));

                        variables.indexPointerAssign(rt, r.members._ptr, memory, 0);
                        r.members._size.value = i;

                        if (i === 0) {
                            failbit.value = 1;
                            return l;
                        }

                        return l;
                    }
                }
            ];
            if (structName !== "ostringstream") common.regOps(rt, inputHandlers.filter(handler => structName === "istringstream" || !["o(!_)", "o(_bool)"].includes(handler.op)));

            const thisType = (rt.simpleType([`${structName}`]) as MaybeLeft<ClassType>).t;

            for (const argument of ["", "PTR I8", "CLREF CLASS string < >"]) {
                rt.regFunc((rt, _types, value) => {
                    const result = rt.defaultValue(thisType, "SELF") as IStringStreamVariable;
                    setStringBuffer(rt, result, value ?? rt.getCharArrayFromString(""));
                    return result;
                }, thisType, "o(_ctor)", rt.typeSignature(`FUNCTION CLASS ${structName} < > ( ${argument ? argument + " " : ""})`), [-1], null);
            }

            function _getline(rt: CRuntime, stream: IStringStreamVariable, output: InitPointerVariable<ArithmeticNumVariable>, _count: ArithmeticNumVariable, _delim: ArithmeticNumVariable): IStringStreamVariable {
                const buffer = stream.members.buf, count = rt.arithmeticNumValue(_count), delimiter = rt.arithmeticNumValue(_delim);
                const target = variables.asTrueIndexPointerOfElem(output, variables.uninitArithmeticNum("I8", null)) ?? rt.raiseException("sstream::getline: invalid buffer");
                let size = 0, consumedDelimiter = false;
                if (stream.members.failbit.value || stream.members.badbit.value || stream.members.eofbit.value) stream.members.failbit.value = 1;
                else while (true) {
                    if (buffer.index >= buffer.pointee.values.length - 1) { stream.members.eofbit.value = 1; break; }
                    const byte = rt.arithmeticNumValue2(buffer.pointee.values[buffer.index]);
                    if (byte === delimiter) { buffer.index++; consumedDelimiter = true; break; }
                    if (size >= count - 1) { stream.members.failbit.value = 1; break; }
                    variables.arithmeticNumAssign(rt, variables.arrayMember(target.pointee, target.index + size) as ArithmeticNumVariable, byte);
                    size++; buffer.index++;
                }
                if (count > 0) variables.arithmeticNumAssign(rt, variables.arrayMember(target.pointee, target.index + size) as ArithmeticNumVariable, 0);
                if (!consumedDelimiter && size === 0) stream.members.failbit.value = 1;
                return stream;
            }
            function _getlineStr(rt: CRuntime, l: IStringStreamVariable, s: StringVariable, _delim: ArithmeticNumVariable): void {
                if (l.members.failbit.value || l.members.badbit.value || l.members.eofbit.value) { l.members.failbit.value = 1; return; }
                let b = l.members.buf;
                const delim = rt.arithmeticValue(_delim);
                const i8type = s.members._ptr.t.pointee;
                if (b.index >= b.pointee.values.length - 1) {
                    l.members.eofbit.value = 1;
                    l.members.failbit.value = 1;
                    return;
                }
                let cnt = 0;
                const memory = variables.arrayMemory<ArithmeticNumVariable>(i8type, []);
                while (true) {
                    const bi = rt.arithmeticNumValue2(variables.arrayMember(b.pointee, b.index));
                    if (b.index >= b.pointee.values.length - 1 || bi === delim) {
                        if (b.index >= b.pointee.values.length - 1) l.members.eofbit.value = 1;
                        else variables.indexPointerAssignIndex(rt, b, b.index + 1);
                        break;
                    }
                    memory.values.push(variables.arithmeticNum(i8type.sig, bi, { array: memory, index: cnt }));
                    variables.indexPointerAssignIndex(rt, b, b.index + 1);
                    cnt++;
                }
                memory.values.push(variables.arithmeticNum(i8type.sig, 0, { array: memory, index: cnt }));
                if (cnt === 0 && l.members.eofbit.value) {
                    variables.arithmeticNumAssign(rt, l.members.failbit, 1);
                }
                variables.indexPointerAssign(rt, s.members._ptr, memory, 0);
                s.members._size.value = cnt;
            }
            if (structName !== "ostringstream") common.regMemberFuncs(rt, `${structName}`, [
                {
                    op: "get",
                    type: `FUNCTION I32 ( LREF CLASS ${structName} < > )`,
                    default(rt: CRuntime, _templateTypes, ...args: Variable[]): InitArithmeticNumVariable {
                        const [l] = args as [IStringStreamVariable];
                        let b = l.members.buf;
                        if (b.pointee.values.length - 1 <= b.index) {
                            l.members.eofbit.value = 1;
                            l.members.failbit.value = 1;
                            return variables.arithmeticNum("I32", -1, null);
                        }
                        const top = variables.arrayMember(b.pointee, b.index);
                        variables.indexPointerAssignIndex(rt, l.members.buf, l.members.buf.index + 1);
                        const retv = variables.arithmeticNum("I32", rt.arithmeticNumValue2(top), null, false);
                        rt.adjustArithmeticNumValue(retv);
                        return retv;
                    }
                },
                {
                    op: "getline",
                    type: `FUNCTION LREF CLASS ${structName} < > ( LREF CLASS ${structName} < > PTR I8 I32 I8 )`,
                    default(rt: CRuntime, _templateTypes, ...args: Variable[]): IStringStreamVariable {
                        const [l, _s, _count, _delim] = args as [IStringStreamVariable, InitPointerVariable<ArithmeticNumVariable>, ArithmeticNumVariable, ArithmeticNumVariable];
                        return _getline(rt, l, _s, _count, _delim);
                    }
                },
                {
                    op: "getline",
                    type: `FUNCTION LREF CLASS ${structName} < > ( LREF CLASS ${structName} < > PTR I8 I32 )`,
                    default(rt: CRuntime, _templateTypes, ...args: Variable[]): IStringStreamVariable {
                        const [l, _s, _count] = args as [IStringStreamVariable, InitPointerVariable<ArithmeticNumVariable>, ArithmeticNumVariable];
                        return _getline(rt, l, _s, _count, variables.arithmeticNum("I8", 10, "SELF"));
                    }
                },
            ]);

            if (structName !== "ostringstream") common.regGlobalFuncs(rt, [
                {
                    op: "getline",
                    type: `FUNCTION LREF CLASS ${structName} < > ( LREF CLASS ${structName} < > LREF CLASS string < > I8 )`,
                    default(rt: CRuntime, _templateTypes, ...args: Variable[]): IStringStreamVariable {
                        const [input, str, delim] = args as [IStringStreamVariable, StringVariable, ArithmeticNumVariable];
                        _getlineStr(rt, input, str, delim);
                        return input;
                    }
                },
                {
                    op: "getline",
                    type: `FUNCTION LREF CLASS ${structName} < > ( LREF CLASS ${structName} < > LREF CLASS string < > )`,
                    default(rt: CRuntime, _templateTypes, ...args: Variable[]): IStringStreamVariable {
                        const [input, str] = args as [IStringStreamVariable, StringVariable];
                        _getlineStr(rt, input, str, variables.arithmeticNum("I8", 10, null));
                        return input;
                    }
                },
            ]);
        }
    }
};



