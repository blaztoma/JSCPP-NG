import { CRuntime, FunctionCallInstance } from "./rt";
import { resolveTypeId } from "./interpreter";
import { parseToObjectType } from "./typecheck";
import { ArithmeticType, MaybeLeftCV, ObjectType, variables } from "./variables";

// Deduce without executing the body: even unvisited return branches participate.
// Unsupported expression forms require an explicit trailing return type.
export function deduceLambdaReturn(rt: CRuntime, body: object, names: (string | null)[], types: MaybeLeftCV<ObjectType>[]): MaybeLeftCV<ObjectType> | "VOID" {
    const scopes = [new Map(names.map((name, i) => [name, types[i].t]))];
    function returnType(fn: FunctionCallInstance): ObjectType {
        const sig = fn.target.type, start = sig.indexOf("FUNCTION") + 1;
        const returns = sig.slice(start, sig.indexOf("(", start)).flatMap(t => t.startsWith("?") ? fn.actions.templateTypes[Number(t.slice(1))] : [t]);
        const type = parseToObjectType(rt.parser, returns.filter(t => t !== "LREF" && t !== "CLREF"));
        if (type && type.sig !== "FUNCTION") return type;
        return rt.raiseException("Lambda return type deduction: unsupported function return type");
    }
    function expression(node: any): ObjectType {
        switch (node.type) {
            case "CastExpression": {
                const type = resolveTypeId(rt, node.TypeName);
                if (type !== "VOID" && type !== "AUTO") return type.t;
                break;
            }
            case "ConstantExpression": case "ParenthesesExpression": return expression(node.Expression);
            case "BooleanConstant": return {sig: "BOOL"};
            case "DecimalFloatConstant": case "HexFloatConstant": case "FloatConstant": return {sig: "F64"};
            case "OctalConstant": case "HexConstant": return {sig: "I32"};
            case "DecimalConstant": return {sig: BigInt(node.value) > 2147483647n ? "I64" : "I32"};
            case "CharacterConstant": return {sig: "I8"};
            case "IdentifierExpression": {
                for (let i = scopes.length - 1; i >= 0; i--) {
                    const type = scopes[i].get(node.Identifier);
                    if (type) return type;
                }
                break;
            }
            case "PostfixExpression_MemberAccess": {
                const object = expression(node.Expression);
                if (object.sig === "CLASS") {
                    const type = rt.typeMap[rt.domainString(object)]?.sourceClass?.fieldTypes?.[node.member];
                    if (type) return type;
                }
                break;
            }
            case "PostfixExpression_MethodInvocation": {
                const member = node.Expression;
                if (member.type === "IdentifierExpression") {
                    const params = node.args.map(expression).map((t: ObjectType) => ({t, lvHolder: "SELF" as const, isConst: false}));
                    return returnType(rt.getFuncByParams("{global}", member.Identifier, params, []));
                }
                if (member.type !== "PostfixExpression_MemberAccess") break;
                const object = expression(member.Expression);
                if (object.sig !== "CLASS") break;
                const params = [object, ...node.args.map(expression)].map(t => ({t, lvHolder: "SELF" as const, isConst: true}));
                const fn = rt.getFuncByParams(object, member.member, params, []);
                return returnType(fn);
            }
            case "LogicalANDExpression": case "LogicalORExpression": return {sig: "BOOL"};
            case "UnaryExpression":
                if (node.op === "!") return {sig: "BOOL"};
                if (["+", "-", "~"].includes(node.op)) {
                    const type = expression(node.Expression);
                    if (type.sig in variables.arithmeticProperties) return rt.promoteNumeric(type as ArithmeticType, {sig: "I32"});
                }
                break;
            case "BinOpExpression":
                if (["==", "!=", "<", ">", "<=", ">=", "&&", "||"].includes(node.op)) return {sig: "BOOL"};
                if (["+", "-", "*", "/", "%", "&", "|", "^", "<<", ">>"].includes(node.op)) {
                    const left = expression(node.left), right = expression(node.right);
                    if (left.sig in variables.arithmeticProperties && right.sig in variables.arithmeticProperties) {
                        return rt.promoteNumeric(left as ArithmeticType, right as ArithmeticType);
                    }
                }
                break;
        }
        return rt.raiseException("Lambda return type deduction: unsupported expression; specify a trailing return type");
    }
    let result: ObjectType | "VOID" | undefined;
    function walk(node: any): void {
        if (!node || typeof node !== "object" || node.type === "LambdaExpression") return;
        if (node.type === "CompoundStatement") {
            scopes.push(new Map());
            node.Statements.forEach(walk);
            scopes.pop();
            return;
        }
        if (node.type === "Declaration") {
            for (const item of node.InitDeclaratorList) {
                const declaration = item.Declarator;
                if (declaration.Pointer?.length || declaration.right?.length || declaration.left.type !== "Identifier") {
                    rt.raiseException("Lambda return type deduction: unsupported local declaration");
                }
                const declared = node.DeclarationSpecifiers.includes("auto") ? {t: expression(item.Initializers.Expression)} : rt.simpleType(node.DeclarationSpecifiers);
                if (declared === "VOID") rt.raiseException("Lambda local variable cannot be void");
                scopes[scopes.length - 1].set(declaration.left.Identifier, declared.t);
            }
            return;
        }
        if (node.type === "JumpStatement_return") {
            const type = node.Expression ? expression(node.Expression) : "VOID";
            if (result !== undefined && (type === "VOID" || result === "VOID" ? type !== result : !variables.typesEqual(type, result))) {
                rt.raiseException("Lambda return type deduction: inconsistent return types");
            }
            result = type;
            return;
        }
        for (const value of Object.values(node)) if (typeof value === "object") {
            if (Array.isArray(value)) value.forEach(walk); else walk(value);
        }
    }
    walk(body);
    return result === undefined || result === "VOID" ? "VOID" : {t: result, lvHolder: null, isConst: false};
}
