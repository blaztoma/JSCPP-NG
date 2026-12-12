import { CRuntime } from "./rt";
import { parseToObjectType } from "./typecheck";
import { MaybeLeft, MaybeLeftCV, ObjectType, variables } from "./variables";

// Deduce without executing the body: even unvisited return branches participate.
// Unsupported expression forms require an explicit trailing return type.
export function deduceLambdaReturn(rt: CRuntime, body: object, names: (string | null)[], types: MaybeLeftCV<ObjectType>[]): MaybeLeftCV<ObjectType> | "VOID" {
    function expression(node: any): ObjectType {
        switch (node.type) {
            case "ConstantExpression": case "ParenthesesExpression": return expression(node.Expression);
            case "BooleanConstant": return {sig: "BOOL"};
            case "DecimalFloatConstant": case "HexFloatConstant": case "FloatConstant": return {sig: "F64"};
            case "OctalConstant": case "HexConstant": return {sig: "I32"};
            case "DecimalConstant": return {sig: BigInt(node.value) > 2147483647n ? "I64" : "I32"};
            case "CharacterConstant": return {sig: "I8"};
            case "IdentifierExpression": {
                const index = names.indexOf(node.Identifier);
                if (index >= 0) return types[index].t;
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
                if (member.type !== "PostfixExpression_MemberAccess") break;
                const object = expression(member.Expression);
                if (object.sig !== "CLASS") break;
                const params = [object, ...node.args.map(expression)].map(t => ({t, lvHolder: "SELF" as const, isConst: true}));
                const fn = rt.getFuncByParams(object, member.member, params, []);
                const sig = fn.target.type;
                const start = sig.indexOf("FUNCTION") + 1;
                const returns = sig.slice(start, sig.indexOf("(", start)).flatMap(t => t.startsWith("?") ? fn.actions.templateTypes[Number(t.slice(1))] : [t]);
                const type = parseToObjectType(rt.parser, returns.filter(t => t !== "LREF" && t !== "CLREF"));
                if (type && type.sig !== "FUNCTION") return type;
                break;
            }
            case "LogicalANDExpression": case "LogicalORExpression": return {sig: "BOOL"};
            case "UnaryExpression": if (node.op === "!") return {sig: "BOOL"}; break;
            case "BinOpExpression":
                if (["==", "!=", "<", ">", "<=", ">=", "&&", "||"].includes(node.op)) return {sig: "BOOL"};
                break;
        }
        return rt.raiseException("Lambda return type deduction: unsupported expression; specify a trailing return type");
    }
    let result: ObjectType | "VOID" | undefined;
    function walk(node: any): void {
        if (!node || typeof node !== "object" || node.type === "LambdaExpression") return;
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
