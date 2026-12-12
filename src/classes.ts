import { asResult, Interpreter, XCompoundStatement, XDirectDeclarator, XInitializerArray, XInitializerExpr, XParameterTypeList, XStructMember } from "./interpreter";
import { CRuntime, MemberMap } from "./rt";
import { ClassType, ClassVariable, Gen, MaybeLeftCV, ObjectType, Variable, variables } from "./variables";

type Access = "public" | "private" | "protected";
type MemberInitializer = { name: string, args: any[] | null, initializer: XInitializerArray | null };
type Constructor = { type: "ConstructorDefinition", name: string, params: XParameterTypeList, initializers: MemberInitializer[], body: XCompoundStatement };
type Method = { type: "MemberFunctionDefinition", spec: string[], declarator: XDirectDeclarator, isConst: boolean, body: XCompoundStatement | null };
export type ClassDeclaration = {
    type: "ClassDeclaration", kind: "class" | "struct", name: string,
    members: (XStructMember | Constructor | Method | { type: "AccessSpecifier", access: Access })[]
};
type Field = { name: string, type: ObjectType, isConst: boolean, initializer: XInitializerExpr | XInitializerArray | null };

/** Register source-defined classes using the same overload table as library types. */
export function* defineClass(interp: Interpreter, node: ClassDeclaration): Gen<void> {
    const rt = interp.rt;
    if (node.name in rt.typeMap) rt.raiseException(`Redefinition of class '${node.name}'`);
    const type = variables.classType(node.name, [], null);
    const fields: Field[] = [];
    const fieldAccess: Record<string, Access> = {};
    const functions: { member: Constructor | Method, access: Access }[] = [];
    let access: Access = node.kind === "class" ? "private" : "public";

    function* initialize(object: ClassVariable, initializers: MemberInitializer[] = [], zero = false): Gen<void> {
        const byName = new Map<string, MemberInitializer>();
        for (const init of initializers) {
            if (!fields.some(field => field.name === init.name)) rt.raiseException(`Unknown member initializer '${init.name}'`);
            if (byName.has(init.name)) rt.raiseException(`Duplicate member initializer '${init.name}'`);
            byName.set(init.name, init);
        }
        // C++ initializes members in declaration order, regardless of initializer-list order.
        for (const field of fields) {
            const init = byName.get(field.name);
            const expr = init?.initializer ?? field.initializer;
            let value: Variable;
            if (init?.args) {
                const args: Variable[] = [];
                for (const arg of init.args) args.push(rt.unbound(yield* interp.visit(interp, arg)));
                if (field.type.sig === "CLASS") value = yield* construct(rt, field.type, args);
                else if (args.length === 0) value = yield* rt.defaultValue2(field.type, "SELF", true);
                else if (args.length === 1) value = yield* convert(rt, field.type, args[0]);
                else value = rt.raiseException(`Too many initializers for '${field.name}'`);
            } else if (expr) {
                value = yield* evaluateInitializer(interp, field.type, expr);
            } else {
                value = yield* rt.defaultValue2(field.type, "SELF", zero);
            }
            // Freshly constructed subobjects retain their identity (including pointers to this).
            if (value.t.sig === "CLASS" && rt.typeMap[rt.domainString(value.t)]?.sourceClass && (init?.args || !expr || value.lvHolder === null)) {
                (value as any).lvHolder = "SELF";
                (value as any).isConst = field.isConst;
                object.members[field.name] = value;
            } else object.members[field.name] = variables.clone(rt, value, "SELF", field.isConst, true);
        }
    }

    // Install the type before resolving members so pointers to the class itself work.
    rt.defineStruct2("{global}", node.name, {
        numTemplateArgs: 0,
        *factory(): Gen<MemberMap> {
            const object = variables.class(type, {}, "SELF");
            yield* withObjectScope(rt, object, function*() { yield* initialize(object); });
            return object.members;
        }
    }, [], {});
    const domain = rt.typeMap[node.name];
    domain.sourceClass = { aggregate: true, fieldAccess, fieldTypes: {} };

    for (const member of node.members) {
        if (member.type === "AccessSpecifier") { access = member.access; continue; }
        if (member.type !== "StructMember") {
            functions.push({ member, access });
            if (member.type === "ConstructorDefinition") domain.sourceClass.aggregate = false;
            continue;
        }
        if (member.MemberType.includes("static")) rt.raiseException("Static data members are not yet supported");
        for (const dec of member.Declarators) {
            if (dec.Declarator.Reference) rt.raiseException("Reference data members are not yet supported");
            const basetype = rt.simpleType(member.MemberType);
            const result = yield* interp.visit(interp, dec.Declarator, { basetype });
            if (fields.some(field => field.name === result.name)) rt.raiseException(`Duplicate member '${result.name}'`);
            if (variables.typesEqual(result.type.t, type)) rt.raiseException(`Class '${node.name}' cannot contain itself by value`);
            domain.sourceClass.fieldTypes![result.name] = result.type.t;
            fields.push({ name: result.name, type: result.type.t, isConst: member.MemberType.includes("const"), initializer: dec.Initializers });
            fieldAccess[result.name] = access;
            domain.dataMemberNames.push(result.name);
            if (access !== "public") domain.sourceClass.aggregate = false;
        }
    }

    for (const entry of functions) {
        const { member } = entry;
        const isConstructor = member.type === "ConstructorDefinition";
        if (isConstructor && member.name !== node.name) rt.raiseException(`Constructor name must be '${node.name}'`);
        if (!isConstructor && member.spec.includes("static")) rt.raiseException("Static member functions are not yet supported");
        const name = isConstructor ? "o(_ctor)" : (member.declarator.left as { Identifier: string }).Identifier;
        if (name in fieldAccess) rt.raiseException(`Duplicate member '${name}'`);
        const params = isConstructor ? member.params : (member.declarator.right as { ParameterTypeList: XParameterTypeList }).ParameterTypeList;
        const defaults = params.ParameterList.map(param => param.Declarator?.type === "InitDeclarator" ? param.Declarator.Initializers : null);
        const firstDefault = defaults.findIndex(value => value !== null);
        const required = firstDefault < 0 ? defaults.length : firstDefault;
        if (defaults.slice(required).some(value => value === null)) rt.raiseException("All default arguments must be at the end of the parameter list");
        const plainParams = { ...params, ParameterList: params.ParameterList.map(param => ({
            ...param, Declarator: param.Declarator?.type === "InitDeclarator" ? { ...param.Declarator, Initializers: null } : param.Declarator
        })) };
        const parsed: { argTypes: MaybeLeftCV<ObjectType>[], argNames: (string | null)[] } = yield* interp.visit(interp, plainParams, {});
        if (params.varargs) rt.raiseException("Variadic members are not yet supported");
        const types = parsed.argTypes;
        const names = parsed.argNames;
        if (isConstructor && types.length && variables.typesEqual(types[0].t, type)) {
            rt.raiseException("User-defined copy constructors are not yet supported");
        }
        let returnType = isConstructor ? { t: type, lvHolder: null } : interp.buildRecursivePointerType(rt, member.declarator.Pointer, rt.simpleType(member.spec), 0);
        if (!isConstructor && member.declarator.Reference && returnType !== "VOID") returnType = { ...returnType, lvHolder: "SELF" };
        const body = member.body;
        if (body === null) rt.raiseException("Out-of-class member definitions are not yet supported; define the body inside the class");

        for (let count = required; count <= types.length; count++) {
            const paramTypes = types.slice(0, count);
            const isConst = !isConstructor && member.isConst;
            const signature = rt.createFunctionTypeSignature("{global}", returnType,
                isConstructor ? paramTypes : [{ t: type, lvHolder: "SELF", isConst }, ...paramTypes]);
            rt.regFunc(function*(_rt, _templates, ...args): Gen<Variable | "VOID"> {
                const receiver = isConstructor ? variables.class(type, {}, "SELF") : args.shift() as ClassVariable;
                const object = isConst ? { ...receiver, isConst: true } as ClassVariable : receiver;
                // Default expressions belong to the declaration's scope and run at each call.
                const callerScope = rt.scope;
                rt.scope = [callerScope[0]];
                try {
                    while (args.length < types.length) {
                        args.push(rt.unbound(yield* interp.visit(interp, defaults[args.length], { typeHint: types[args.length].t })));
                    }
                } finally { rt.scope = callerScope; }
                return yield* withObjectScope(rt, object, function*(): Gen<Variable | "VOID"> {
                    for (let i = 0; i < types.length; i++) {
                        const name = names[i] ?? rt.raiseException("Member parameters must have names");
                        const source = args[i];
                        const converted = yield* convert(rt, types[i].t, source);
                        rt.defVar(name, types[i].lvHolder === null ? variables.clone(rt, converted, "SELF", types[i].isConst)
                            : types[i].isConst ? { ...converted, isConst: true } as Variable : converted);
                    }
                    if (isConstructor) yield* initialize(object, member.initializers);
                    const result = yield* interp.run(body, interp.source, { scope: "function" });
                    if (isConstructor || returnType === "VOID") {
                        if (Array.isArray(result) && result[0] === "return" && result[1]) rt.raiseException("A constructor or void method cannot return a value");
                        return isConstructor ? object : "VOID";
                    }
                    if (!Array.isArray(result) || result[0] !== "return" || !result[1]) rt.raiseException("Non-void method must return a value");
                    const value = rt.expectValue(result[1]);
                    if (returnType.lvHolder !== null) {
                        if (value.lvHolder === null || !variables.typesEqual(value.t, returnType.t)) rt.raiseException("Invalid reference return");
                        return value;
                    }
                    return variables.clone(rt, yield* convert(rt, returnType.t, value), null, false);
                });
            }, type, name, signature, [], null);
            domain.functionsByID[domain.functionsByID.length - 1].access = { owner: type, visibility: entry.access, name: isConstructor ? node.name : name };
        }
    }

    if (!functions.some(entry => entry.member.type === "ConstructorDefinition")) {
        domain.sourceClass.defaultInitialize = function*(zero): Gen<ClassVariable> {
            const object = variables.class(type, {}, "SELF");
            yield* withObjectScope(rt, object, function*() { yield* initialize(object, [], zero); });
            return object;
        };
        rt.regFunc(() => domain.sourceClass!.defaultInitialize!(false), type, "o(_ctor)",
            rt.createFunctionTypeSignature("{global}", { t: type, lvHolder: null }, []), [], null);
    }
    // The implicit copy constructor does not require a default constructor.
    rt.regFunc((_rt, _templates, source) => variables.clone(rt, source, null, false, true), type, "o(_ctor)",
        rt.createFunctionTypeSignature("{global}", { t: type, lvHolder: null }, [{ t: type, lvHolder: "SELF", isConst: true }]), [], null);

    // A source aggregate still uses the normal list-initialization path, but must
    // evaluate default member initializers separately for each new instance.
    domain.sourceClass.initializeValues = function*(values): Gen<ClassVariable> {
        if (values.length > fields.length) rt.raiseException(`Too many initializers for '${node.name}'`);
        const object = variables.class(type, {}, "SELF");
        yield* withObjectScope(rt, object, function*() {
            for (let i = 0; i < fields.length; i++) {
                const field = fields[i];
                let value: Variable;
                if (i < values.length) value = yield* convert(rt, field.type, values[i]);
                else if (field.initializer) value = yield* evaluateInitializer(interp, field.type, field.initializer);
                else value = yield* rt.defaultValue2(field.type, "SELF", true);
                object.members[field.name] = variables.clone(rt, value, "SELF", field.isConst, true);
            }
        });
        return object;
    };
    (domain.sourceClass as SourceClassInfo).initializeAggregate = function*(items): Gen<ClassVariable> {
        if (items.length > fields.length) rt.raiseException(`Too many initializers for '${node.name}'`);
        const values: Variable[] = [];
        for (let i = 0; i < items.length; i++) values.push(yield* evaluateInitializer(interp, fields[i].type, items[i]));
        return yield* domain.sourceClass!.initializeValues!(values);
    };
    if (domain.sourceClass.aggregate) {
        const prototype = variables.classType("__list_prototype", fields.map(field => field.type), null);
        rt.ct.list[node.name].src.push(variables.toStringSequence(rt, prototype, false, false));
    }
}

export type SourceClassInfo = { aggregate: boolean, fieldAccess: Record<string, Access>, initializeAggregate: (items: (XInitializerExpr | XInitializerArray)[]) => Gen<ClassVariable> };

function* withObjectScope<T>(rt: CRuntime, object: ClassVariable, body: () => Gen<T>): Gen<T> {
    const savedScope = rt.scope;
    const savedDepth = rt.debug.depth;
    rt.scope = [savedScope[0]];
    rt.enterScope(`function ${object.t.identifier}`);
    rt.scope[rt.scope.length - 1].thisObject = object;
    rt.defVar("this", variables.directPointer(object, "SELF", true));
    try { return yield* body(); }
    finally { rt.scope = savedScope; rt.debug.depth = savedDepth; }
}

export function* construct(rt: CRuntime, type: ClassType, args: Variable[]): Gen<Variable> {
    const sourceClass = rt.typeMap[rt.domainString(type)].sourceClass;
    if (args.length === 0 && sourceClass?.defaultInitialize) {
        const object = yield* sourceClass.defaultInitialize(true);
        (object as any).lvHolder = null;
        return object;
    }
    if (!sourceClass && args.length === 1 && variables.typesEqual(args[0].t, type)) {
        return variables.clone(rt, args[0], null, false, true);
    }
    const signature = variables.toStringSequence(rt, type, false, false);
    const templates = rt.typeMap[rt.domainString(type)].sourceClass ? [] : [signature];
    const result = yield* rt.invokeCall(rt.getFuncByParams(type, "o(_ctor)", args, templates), templates.length ? [type] : [], ...args);
    if (result === "VOID") rt.raiseException("Constructor must produce an object");
    const object = rt.unbound(result);
    (object as any).lvHolder = null;
    return object;
}

function* evaluateInitializer(interp: Interpreter, type: ObjectType, expr: XInitializerExpr | XInitializerArray): Gen<Variable> {
    const rt = interp.rt;
    if (expr.type === "Initializer_array" && type.sig !== "CLASS" && !(type.sig === "PTR" && type.sizeConstraint !== null)) {
        if (expr.Initializers.length > 1) rt.raiseException("Too many initializers for a scalar member");
        if (expr.Initializers.length === 0) return yield* rt.defaultValue2(type, "SELF", true);
        return yield* evaluateInitializer(interp, type, expr.Initializers[0]);
    }
    return yield* convert(rt, type, rt.unbound(yield* interp.visit(interp, expr, { typeHint: type })));
}

function* convert(rt: CRuntime, type: ObjectType, value: Variable): Gen<Variable> {
    if (variables.typesEqual(type, value.t)) return value;
    const result = rt.cast(type, rt.expectValue(value));
    return asResult(result) ?? (yield* result as Gen<Variable>);
}
