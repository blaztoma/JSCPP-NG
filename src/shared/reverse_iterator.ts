import { CRuntime, MemberFactory, OpSignature } from "../rt";
import { ClassType, ClassVariable, MaybeUnboundVariable, Variable, variables } from "../variables";
import * as common from "./common";

// Store the forward base, so rend() never needs an invalid before-begin pointer.
export function reverseIterator(base: Variable, readonly = false): ClassVariable {
    return variables.class(variables.classType("reverse_iterator", [base.t], null), {
        _base: {...base, lvHolder: "SELF"} as Variable,
        _readonly: variables.arithmeticNum("BOOL", readonly ? 1 : 0, "SELF"),
    }, null);
}

export function defineReverseIterator(rt: CRuntime) {
    const sig = "CLASS reverse_iterator < PTR ?0 >";
    const prefix = "!ParamObject FUNCTION ";
    rt.defineStruct2("{global}", "reverse_iterator", {
        numTemplateArgs: 1,
        factory: ((type: ClassType) => {
            const pointer = variables.asPointerType(type.templateSpec[0]) ?? rt.raiseException("reverse_iterator: expected a pointer iterator type");
            return {
                _base: variables.uninitPointer(pointer.pointee, null, "SELF"),
                _readonly: variables.arithmeticNum("BOOL", 0, "SELF"),
            };
        }) as MemberFactory,
    }, ["_base", "_readonly"], {});
    function base(value: Variable) {
        return variables.asTrueIndexPointer((value as ClassVariable).members._base)
            ?? rt.raiseException("reverse_iterator: invalid base iterator");
    }
    function move(value: Variable, delta: number): void {
        const pointer = base(value), index = pointer.index - delta;
        if (index < 0 || index > pointer.pointee.values.length) rt.raiseException("reverse_iterator: index out of range");
        pointer.index = index;
    }
    common.regMemberFuncs(rt, "reverse_iterator", [{
        op: "base", type: `${prefix}PTR ?0 ( CLREF ${sig} )`,
        default(rt, _types, value) { return variables.clone(rt, base(value), null); },
    }]);
    common.regOps(rt, [
        {op: "o(*_)", type: `${prefix}LREF ?0 ( CLREF ${sig} )`,
            default(rt, _types, value) {
                const pointer = base(value);
                if (pointer.index <= 0) rt.raiseException("reverse_iterator: cannot dereference rend");
                const element = rt.unbound(variables.arrayMember(pointer.pointee, pointer.index - 1) as MaybeUnboundVariable);
                return rt.arithmeticValue((value as ClassVariable).members._readonly) ? {...element, isConst: true} as Variable : element;
            }},
        ...["++", "--"].flatMap(op => [false, true].map(postfix => ({
            op: `o(${postfix ? "_" + op : op + "_"})` as OpSignature,
            type: `${prefix}${postfix ? "" : "LREF "}${sig} ( LREF ${sig} )`,
            default(rt: CRuntime, _types: unknown, value: Variable): Variable {
                const before = variables.clone(rt, value, null);
                move(value, op === "++" ? 1 : -1);
                return postfix ? before : value;
            },
        }))),
        ...["+", "-"].map(op => ({
            op: `o(_${op}_)` as OpSignature, type: `${prefix}${sig} ( CLREF ${sig} I64 )`,
            default(rt: CRuntime, _types: unknown, value: Variable, amount: Variable): Variable {
                const result = variables.clone(rt, value, null);
                move(result, Number(rt.arithmeticValue(amount)) * (op === "+" ? 1 : -1));
                return result;
            },
        })),
        {op: "o(_-_)", type: `${prefix}I64 ( CLREF ${sig} CLREF ${sig} )`,
            default(rt, _types, lhs, rhs) {
                const a = base(lhs), b = base(rhs);
                if (a.pointee !== b.pointee) rt.raiseException("reverse_iterator: different memory regions");
                return variables.arithmeticBig("I64", BigInt(b.index - a.index), null);
            }},
        ...["==", "!=", "<", ">", "<=", ">="].map(op => ({
            op: `o(_${op}_)` as OpSignature, type: `${prefix}BOOL ( CLREF ${sig} CLREF ${sig} )`,
            default(rt: CRuntime, _types: unknown, lhs: Variable, rhs: Variable): Variable {
                const a = base(lhs), b = base(rhs);
                const equal = a.pointee === b.pointee && a.index === b.index;
                const result = op === "==" ? equal : op === "!=" ? !equal :
                    op === "<" ? a.index > b.index : op === ">" ? a.index < b.index : op === "<=" ? a.index >= b.index : a.index <= b.index;
                return variables.arithmeticNum("BOOL", result ? 1 : 0, null);
            },
        })),
    ]);
}
