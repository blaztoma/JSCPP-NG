import { InitializerListVariable } from "../initializer_list";
import { reverseIterator } from "../shared/reverse_iterator";
import { asResult } from "../interpreter";
import { CRuntime, MemberFactory, TypeMappingFunction } from "../rt";
import * as common from "../shared/common";
import { InitIndexPointerVariable, Variable, variables, InitArithmeticVariable, Gen, MaybeUnboundVariable, ObjectType, InitValue, AbstractVariable, AbstractTemplatedClassType, ArithmeticVariable, PointerVariable, InitArithmeticNumVariable, ArithmeticNumVariable, TrueIndexPointerVariable } from "../variables";

interface VectorType<T extends ObjectType> extends AbstractTemplatedClassType<null, [T]> {
    readonly identifier: "vector",
}

type VectorVariable<T extends Variable> = AbstractVariable<VectorType<T["t"]>, VectorValue<T>>;

interface VectorValue<T extends Variable> extends InitValue<VectorVariable<T>> {
    members: {
        "_ptr": TrueIndexPointerVariable<T>,
        "_sz": InitArithmeticNumVariable,
        "_cap": InitArithmeticNumVariable,
    }
}

export = {
    load(rt: CRuntime) {
        rt.include("cstddef");
        rt.include("iterator");
        const vectorSig: string[] = "!ParamObject CLASS vector < ?0 >".split(" ");
        rt.defineStruct2("{global}", "vector", {
            numTemplateArgs: 1, factory: function(dataItem: VectorType<ObjectType>) {
                return {
                    _ptr: variables.indexPointer<Variable>(variables.arrayMemory<Variable>(dataItem.templateSpec[0], []), 0, false, "SELF"),
                    _sz: variables.arithmeticNum("I32", 0, "SELF"),
                    _cap: variables.arithmeticNum("I32", 0, "SELF"),
                }
            } as MemberFactory
        }, ["_ptr", "_sz", "_cap"], {
            ["value_type"]: [{ src: vectorSig, dst: ["?0"] }],
            ["iterator"]: [{ src: vectorSig, dst: ["PTR", "?0"] }],
            ["const_iterator"]: [{ src: vectorSig, dst: ["PTR", "?0"] }],
            ["pointer"]: [{ src: vectorSig, dst: ["PTR", "?0"] }],
            ["reference"]: [{ src: vectorSig, dst: ["LREF", "?0"] }],
        });

        rt.typeMap.vector.ownedArrayMembers = ["_ptr"];
        rt.ct.list.vector.initializerListConstructor = true;

        const ctorHandlers: common.OpHandler[] = [
            {
                op: "o(_ctor)",
                type: "!ParamObject FUNCTION CLASS vector < ?0 > ( CLASS initializer_list < ?0 > )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<VectorVariable<Variable>> {
                    const [list] = args as [InitializerListVariable<ArithmeticVariable>];
                    const thisType = variables.classType("vector", list.t.templateSpec, null) as VectorType<ObjectType>;
                    const vec = (yield* rt.defaultValue2(thisType, "SELF")) as VectorVariable<Variable>;
                    const listmem = list.members._values.pointee;
                    const memory = variables.arrayMemory<Variable>(thisType.templateSpec[0], []);
                    for (let i = 0; i < listmem.values.length; i++) {
                        memory.values.push(variables.clone(rt, rt.unbound(variables.arrayMember(listmem, i) as MaybeUnboundVariable), { array: memory, index: i }, false, true));
                    }
                    vec.members._ptr.pointee = memory;
                    vec.members._cap.value = listmem.values.length;
                    vec.members._sz.value = listmem.values.length;
                    return vec;
                }
            },
            {
                op: "o(_ctor)",
                type: "!ParamObject FUNCTION CLASS vector < ?0 > ( PTR ?0 PTR ?0 )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<VectorVariable<Variable>> {
                    const [_begin, _end] = args as [PointerVariable<Variable>, PointerVariable<Variable>];
                    const begin = variables.asTrueIndexPointer(_begin) ?? rt.raiseException("vector constructor: expected valid begin iterator");
                    const end = variables.asTrueIndexPointer(_end) ?? rt.raiseException("vector constructor: expected valid end iterator");

                    if (begin.pointee !== end.pointee) {
                        rt.raiseException("vector constructor: iterators must point to same memory region");
                    }

                    const elementType = begin.pointee.objectType;
                    const thisType = variables.classType("vector", [elementType], null) as VectorType<ObjectType>;
                    const vec = (yield* rt.defaultValue2(thisType, "SELF")) as VectorVariable<Variable>;

                    const elementCount = end.index - begin.index;
                    if (elementCount > 0) {
                        const memory = variables.arrayMemory<Variable>(elementType, []);

                        // Kopijuoti elementus iš iteratorių diapazono
                        for (let i = 0; i < elementCount; i++) {
                            const sourceElement = rt.unbound(variables.arrayMember(begin.pointee, begin.index + i) as MaybeUnboundVariable);
                            memory.values.push(variables.clone(rt, sourceElement, { array: memory, index: i }, false, true));
                        }

                        vec.members._ptr.pointee = memory;
                        vec.members._cap.value = elementCount;
                        vec.members._sz.value = elementCount;
                    }

                    return vec;
                }
            },
            {
                op: "o(_ctor)",
                type: "!ParamObject FUNCTION CLASS vector < ?0 > ( I32 )",
                *default(rt: CRuntime, templateTypes, count: InitArithmeticNumVariable): Gen<VectorVariable<Variable>> {
                    // NOTE: This constructor is marked as explicit in standard C++
                    const thisType = variables.classType("vector", [(templateTypes[0] as VectorType<ObjectType>).templateSpec[0]], null) as VectorType<ObjectType>;
                    const vec = (yield* rt.defaultValue2(thisType, "SELF")) as VectorVariable<Variable>;
                    yield* _grow(rt, vec, count.value, true);
                    // Proceed. _grow fills the array with default members already.
                    return vec;
                }
            },
            {
                op: "o(_ctor)",
                type: "!ParamObject FUNCTION CLASS vector < ?0 > ( I32 CLREF ?0 )",
                *default(rt: CRuntime, templateTypes, count: InitArithmeticNumVariable, value: Variable): Gen<VectorVariable<Variable>> {
                    const type = templateTypes[0] as VectorType<ObjectType>;
                    if (count.value < 0) rt.raiseException("vector: negative size");
                    const vec = yield* rt.defaultValue2(type, "SELF") as Gen<VectorVariable<Variable>>;
                    yield* _grow(rt, vec, count.value);
                    const memory = vec.members._ptr.pointee;
                    for (let i = 0; i < count.value; i++) memory.values[i] = variables.clone(rt, value, {array: memory, index: i}, false, true);
                    return vec;
                }
            }
        ];

        rt.explicitListInitTable["vector"] = ((vec: VectorType<ObjectType>) => vec.templateSpec[0]) as TypeMappingFunction;
        for (const ctorHandler of ctorHandlers) {
            rt.regFunc(ctorHandler.default, variables.classType("vector", [], null), ctorHandler.op, rt.typeSignature(ctorHandler.type), [-1], null);
        }

        function* _grow(rt: CRuntime, vec: VectorVariable<Variable>, amount: number, initialize = false): Gen<void> {
            const _sz: number = vec.members._sz.value;
            const _cap: number = vec.members._cap.value;
            if (_sz + amount > _cap) {
                let newcap = Math.max(vec.members._cap.value * 2, 8);
                while (_sz + amount > newcap) {
                    newcap *= 2;
                }
                const _pointeeType: ObjectType = vec.members._ptr.t.pointee;
                const newMemory = variables.arrayMemory<Variable>(_pointeeType, []);
                for (let i = 0; i < _sz; i++) {
                    newMemory.values.push(variables.clone(rt, rt.unbound(variables.arrayMember(vec.members._ptr.pointee, i) as MaybeUnboundVariable), { array: newMemory, index: i }, false, true));
                }
                vec.members._ptr.pointee = newMemory;
                vec.members._cap.value = newcap;
            }
            // Capacity is raw storage. Only size construction creates new objects;
            // push_back/insert will copy their supplied values into the new slots.
            if (initialize) {
                const memory = vec.members._ptr.pointee;
                for (let i = _sz; i < _sz + amount; i++) {
                    memory.values[i] = yield* rt.defaultValue2(memory.objectType, { array: memory, index: i }, true);
                }
            }
            vec.members._sz.value += amount;

        }
        common.regOps(rt, [
            {
                op: "o(_[_])",
                type: "!ParamObject FUNCTION LREF ?0 ( CLREF CLASS vector < ?0 > I32 )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): Variable {
                    const [l, _idx] = args as [VectorVariable<Variable>, ArithmeticNumVariable];
                    const idx = rt.arithmeticValue(_idx) as number;
                    if (idx < 0 || idx >= l.members._sz.value) {
                        rt.raiseException("vector::operator[]: index out of range error");
                    }
                    return variables.arrayMember(l.members._ptr.pointee, l.members._ptr.index + idx) as ArithmeticVariable;
                }
            },
        ]);
        common.regMemberFuncs(rt, "vector", [
            {
                op: "assign", type: "!ParamObject FUNCTION VOID ( LREF CLASS vector < ?0 > PTR ?0 PTR ?0 )",
                default(rt, _types, ...args) {
                    const vec = args[0] as VectorVariable<Variable>;
                    const first = variables.asTrueIndexPointer(args[1]) ?? rt.raiseException("vector::assign: invalid first iterator");
                    const last = variables.asTrueIndexPointer(args[2]) ?? rt.raiseException("vector::assign: invalid last iterator");
                    if (first.pointee !== last.pointee || first.index < 0 || last.index < first.index || last.index > first.pointee.values.length) rt.raiseException("vector::assign: invalid range");
                    const memory = variables.arrayMemory<Variable>(vec.t.templateSpec[0], []);
                    for (let i = first.index; i < last.index; i++) memory.values.push(variables.clone(rt,
                        rt.unbound(variables.arrayMember(first.pointee, i) as MaybeUnboundVariable), {array: memory, index: i - first.index}, false, true));
                    vec.members._ptr = variables.indexPointer(memory, 0, false, "SELF");
                    vec.members._sz.value = vec.members._cap.value = memory.values.length;
                    return "VOID";
                }
            },
            ...["rbegin", "rend"].flatMap(op => [true, false].map(isConst => ({
                op, type: `!ParamObject FUNCTION CLASS reverse_iterator < PTR ?0 > ( ${isConst ? "CLREF" : "LREF"} CLASS vector < ?0 > )`,
                isOverrideOf: isConst ? undefined : "!ParamObject FUNCTION CLASS reverse_iterator < PTR ?0 > ( CLREF CLASS vector < ?0 > )",
                default(rt: CRuntime, _types: unknown, ...args: Variable[]): Variable {
                    const vec = args[0] as VectorVariable<Variable>;
                    const pointer = variables.indexPointer(vec.members._ptr.pointee,
                        vec.members._ptr.index + (op === "rbegin" ? vec.members._sz.value : 0), false, null);
                    return reverseIterator(pointer, isConst);
                }
            }))),
            ...[true, false].map(isConst => ({op: "at",
                type: `!ParamObject FUNCTION ${isConst ? "CLREF" : "LREF"} ?0 ( ${isConst ? "CLREF" : "LREF"} CLASS vector < ?0 > I32 )`,
                isOverrideOf: isConst ? undefined : "!ParamObject FUNCTION CLREF ?0 ( CLREF CLASS vector < ?0 > I32 )",
                default(rt: CRuntime, _types: unknown, ...args: Variable[]): Variable {
                    const vec = args[0] as VectorVariable<Variable>;
                    const index = rt.arithmeticNumValue2(args[1] as ArithmeticNumVariable);
                    if (index < 0 || index >= vec.members._sz.value) rt.raiseException("vector::at(): index out of range");
                    const value = rt.unbound(variables.arrayMember(vec.members._ptr.pointee, vec.members._ptr.index + index) as MaybeUnboundVariable);
                    return isConst ? {...value, isConst: true} as Variable : value;
                }})),
            {
                op: "begin",
                type: "!ParamObject FUNCTION PTR ?0 ( CLREF CLASS vector < ?0 > )",
                default(_rt: CRuntime, _templateTypes, ...args: Variable[]): InitIndexPointerVariable<Variable> {
                    const [vec] = args as [VectorVariable<Variable>];
                    return variables.indexPointer(vec.members._ptr.pointee, vec.members._ptr.index, false, null, false);
                }
            },
            {
                op: "end",
                type: "!ParamObject FUNCTION PTR ?0 ( CLREF CLASS vector < ?0 > )",
                default(_rt: CRuntime, _templateTypes, ...args: Variable[]): InitIndexPointerVariable<Variable> {
                    const [vec] = args as [VectorVariable<Variable>];
                    return variables.indexPointer(vec.members._ptr.pointee, vec.members._ptr.index + vec.members._sz.value, false, null, false);
                }
            },
            {
                op: "push_back",
                type: "!ParamObject FUNCTION VOID ( LREF CLASS vector < ?0 > CLREF ?0 )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<"VOID"> {
                    const [vec, tail] = args as [VectorVariable<Variable>, Variable];
                    yield* _grow(rt, vec, 1);
                    const index = vec.members._ptr.index + vec.members._sz.value - 1;
                    vec.members._ptr.pointee.values[index] = variables.clone(rt, tail, { index, array: vec.members._ptr.pointee }, false, true);
                    return "VOID";
                }
            },
            {
                op: "resize",
                type: "!ParamObject FUNCTION VOID ( LREF CLASS vector < ?0 > I32 CLREF ?0 )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<"VOID"> {
                    const [vec, _size, tail] = args as [VectorVariable<Variable>, ArithmeticNumVariable, Variable];
                    const size = rt.arithmeticValue(_size) as number;
                    const oldSize = vec.members._sz.value;
                    if (size <= oldSize) {
                        vec.members._sz.value = size;
                    } else {
                        yield* _grow(rt, vec, size - oldSize);
                        for (let index = oldSize; index < size; index++) {
                            vec.members._ptr.pointee.values[index] = variables.clone(rt, tail, { index, array: vec.members._ptr.pointee }, false, true);
                        }
                    }
                    return "VOID";
                }
            },
            {
                op: "pop_back",
                type: "!ParamObject FUNCTION VOID ( LREF CLASS vector < ?0 > )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): "VOID" {
                    const [vec] = args as [VectorVariable<Variable>];
                    if (vec.members._sz.value === 0) {
                        rt.raiseException("vector::pop_back(): vector is empty");
                    }
                    vec.members._sz.value--;
                    return "VOID";
                }
            },
            {
                op: "size",
                type: "!ParamObject FUNCTION I32 ( CLREF CLASS vector < ?0 > )",
                default(_rt: CRuntime, _templateTypes, ...args: Variable[]): InitArithmeticNumVariable {
                    const [vec] = args as [VectorVariable<Variable>];
                    return variables.arithmeticNum("I32", vec.members._sz.value, null, false);
                }
            },
            {
                op: "empty",
                type: "!ParamObject FUNCTION BOOL ( CLREF CLASS vector < ?0 > )",
                default(_rt: CRuntime, _templateTypes, ...args: Variable[]): InitArithmeticVariable {
                    const [vec] = args as [VectorVariable<Variable>];
                    return variables.arithmeticNum("BOOL", (vec.members._sz.value === 0) ? 1 : 0, null, false);
                }
            },
            {
                op: "erase",
                type: "!ParamObject FUNCTION PTR ?0 ( LREF CLASS vector < ?0 > PTR ?0 )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): InitIndexPointerVariable<Variable> {
                    const [vec, _pos] = args as [VectorVariable<Variable>, PointerVariable<Variable>];
                    const pos = variables.asInitIndexPointer(_pos) ?? rt.raiseException("vector::erase(): expected 'pos' to point to the vector element");
                    if (pos.pointee !== vec.members._ptr.pointee) {
                        rt.raiseException("vector::erase(): expected 'pos' to point to the vector element");
                    }
                    const _sz: number = --vec.members._sz.value;
                    for (let i = pos.index; i < _sz; i++) {
                        const lvHolder = pos.pointee.values[i].lvHolder;
                        pos.pointee.values[i] = { 
                            ...pos.pointee.values[i + 1],
                            lvHolder, 
                        } as Variable;
                    }
                    return pos;
                }
            },
            {
                op: "insert",
                type: "!ParamObject FUNCTION PTR ?0 ( LREF CLASS vector < ?0 > PTR ?0 CLREF ?0 )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<InitIndexPointerVariable<Variable>> {
                    const [vec, _pos, tail] = args as [VectorVariable<Variable>, PointerVariable<Variable>, Variable];
                    const pos = variables.asInitIndexPointer(_pos) ?? rt.raiseException("vector::insert(): expected 'pos' to point to the vector element");
                    if (pos.pointee !== vec.members._ptr.pointee) {
                        rt.raiseException("vector::insert(): expected 'pos' to point to the vector element");
                    }
                    const oldptr = variables.indexPointer(vec.members._ptr.pointee, vec.members._ptr.index, false, null);
                    yield* _grow(rt, vec, 1);
                    const newpos = variables.indexPointer(vec.members._ptr.pointee, vec.members._ptr.index + (pos.index - oldptr.index), false, null);
                    const pointee = vec.members._ptr.pointee;
                    newpos.pointee = pointee;
                    const _sz: number = vec.members._sz.value;
                    for (let i = _sz - 2; i >= Math.max(newpos.index, 0); i--) {
                        pointee.values[i + 1] = pointee.values[i];
                        (pointee.values[i + 1] as any).lvHolder.index = i + 1;
                    }
                    pointee.values[newpos.index] = variables.clone(rt, tail, { index: newpos.index, array: pointee }, false, true);
                    /*pointee.values.forEach((x, i) => {
                        if (x.lvHolder !== null && x.lvHolder !== "SELF" && x.lvHolder.index !== i) {
                            rt.raiseException("vector::insert(): Bad indexing (internal error)");
                        }
                    })*/
                    return newpos;
                }
            },
            {
                op: "insert",
                type: "!ParamObject FUNCTION PTR ?0 ( LREF CLASS vector < ?0 > PTR ?0 CLREF CLASS initializer_list < ?0 > )",
                *default(rt: CRuntime, _templateTypes, ...args: Variable[]): Gen<InitIndexPointerVariable<Variable>> {
                    const [vec, _pos, tail] = args as [VectorVariable<Variable>, PointerVariable<Variable>, InitializerListVariable<Variable>];
                    const pos = variables.asInitIndexPointer(_pos) ?? rt.raiseException("vector::insert(): expected 'pos' to point to the vector element");
                    if (pos.pointee !== vec.members._ptr.pointee) {
                        rt.raiseException("vector::insert(): expected 'pos' to point to the vector element");
                    }
                    const tailPointee = tail.members._values.pointee;
                    const tailSize = tailPointee.values.length;
                    yield* _grow(rt, vec, tailSize);
                    const pointee = vec.members._ptr.pointee;
                    pos.pointee = pointee;
                    const _sz: number = vec.members._sz.value;
                    for (let i = _sz - 1; i - tailSize >= Math.max(pos.index, 0); i--) {
                        const lvHolder = { array: pointee, index: i };
                        pointee.values[i] = { 
                            ...pointee.values[i - tailSize],
                            lvHolder
                        } as Variable;
                    }
                    for (let i = 0; i < tailSize; i++) {
                        pointee.values[pos.index + i] = variables.clone(rt, rt.unbound(variables.arrayMember(tailPointee, i) as MaybeUnboundVariable), { index: pos.index + i, array: pointee }, false, true);
                    }
                    return pos;
                }
            },
            {
                op: "erase",
                type: "!ParamObject FUNCTION PTR ?0 ( LREF CLASS vector < ?0 > PTR ?0 PTR ?0 )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): InitIndexPointerVariable<Variable> {
                    const [vec, _first, _last] = args as [VectorVariable<Variable>, PointerVariable<Variable>, PointerVariable<Variable>];
                    const first = variables.asInitIndexPointer(_first) ?? rt.raiseException("vector::erase(): expected 'first' to point to the vector element");
                    const last = variables.asInitIndexPointer(_last) ?? rt.raiseException("vector::erase(): expected 'last' to point to the vector element");
                    if (first.pointee !== vec.members._ptr.pointee) {
                        rt.raiseException("vector::erase(): expected 'first' to point to the vector element");
                    }
                    if (last.pointee !== vec.members._ptr.pointee) {
                        rt.raiseException("vector::erase(): expected 'last' to point to the vector element");
                    }
                    const diff = Math.max(0, last.index - first.index);
                    const _sz: number = (vec.members._sz.value -= diff);
                    for (let i = first.index; i < _sz; i++) {
                        const lvHolder = first.pointee.values[i].lvHolder;
                        first.pointee.values[i] = { 
                            ...first.pointee.values[i + diff],
                            lvHolder,
                        } as Variable;
                    }
                    return first;
                }
            },
            {
                op: "clear",
                type: "!ParamObject FUNCTION VOID ( LREF CLASS vector < ?0 > )",
                default(_rt: CRuntime, _templateTypes, ...args: Variable[]): "VOID" {
                    const [vec] = args as [VectorVariable<Variable>];
                    vec.members._sz.value = 0;
                    return "VOID";
                }
            },
            {
                op: "back",
                type: "!ParamObject FUNCTION CLREF ?0 ( CLREF CLASS vector < ?0 > )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): Variable {
                    const [vec] = args as [VectorVariable<Variable>];
                    const sz = vec.members._sz.value;
                    if (sz === 0) {
                        rt.raiseException("vector::back(): vector is empty");
                    }
                    const value = rt.unbound(variables.arrayMember(vec.members._ptr.pointee, vec.members._ptr.index + sz - 1) as MaybeUnboundVariable);
                    return {...value, isConst: true} as Variable;
                }
            },
            {
                op: "back",
                type: "!ParamObject FUNCTION LREF ?0 ( LREF CLASS vector < ?0 > )",
                isOverrideOf: "!ParamObject FUNCTION CLREF ?0 ( CLREF CLASS vector < ?0 > )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): Variable {
                    const [vec] = args as [VectorVariable<Variable>];
                    const sz = vec.members._sz.value;
                    if (sz === 0) {
                        rt.raiseException("vector::back(): vector is empty");
                    }
                    return variables.arrayMember(vec.members._ptr.pointee, vec.members._ptr.index + sz - 1) as Variable;
                }
            },
            {
                op: "front",
                type: "!ParamObject FUNCTION CLREF ?0 ( CLREF CLASS vector < ?0 > )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): Variable {
                    const [vec] = args as [VectorVariable<Variable>];
                    if (vec.members._sz.value === 0) {
                        rt.raiseException("vector::front(): vector is empty");
                    }
                    const value = rt.unbound(variables.arrayMember(vec.members._ptr.pointee, vec.members._ptr.index) as MaybeUnboundVariable);
                    return {...value, isConst: true} as Variable;
                }
            },
            {
                op: "front",
                type: "!ParamObject FUNCTION LREF ?0 ( LREF CLASS vector < ?0 > )",
                isOverrideOf: "!ParamObject FUNCTION CLREF ?0 ( CLREF CLASS vector < ?0 > )",
                default(rt: CRuntime, _templateTypes, ...args: Variable[]): Variable {
                    const [vec] = args as [VectorVariable<Variable>];
                    if (vec.members._sz.value === 0) {
                        rt.raiseException("vector::front(): vector is empty");
                    }
                    return variables.arrayMember(vec.members._ptr.pointee, vec.members._ptr.index) as Variable;
                }
            },
        ])
    }
};

