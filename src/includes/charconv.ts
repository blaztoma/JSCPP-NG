import { CRuntime } from "../rt";
import * as common from "../shared/common";
import { ArithmeticVariable, ClassVariable, Variable, variables } from "../variables";

// The no-format overload chooses the shorter round-tripping decimal spelling;
// ties prefer fixed notation. Exponents have a sign and at least two digits.
function shortest(value: number, float32: boolean): string {
    if (Number.isNaN(value)) return "nan";
    if (!Number.isFinite(value)) return value < 0 ? "-inf" : "inf";
    if (Object.is(value, -0)) return "-0";
    if (value === 0) return "0";
    const round = float32 ? Math.fround : (x: number) => x;
    let significant = value.toString();
    for (let precision = 1; precision <= (float32 ? 9 : 17); precision++) {
        const candidate = value.toPrecision(precision);
        if (round(Number(candidate)) === value) {significant = candidate; break;}
    }
    const [mantissa, exp = "0"] = significant.toLowerCase().split("e");
    const sign = mantissa.startsWith("-") ? "-" : "";
    const magnitude = mantissa.replace("-", "");
    const point = magnitude.includes(".") ? magnitude.indexOf(".") : magnitude.length;
    let digits = magnitude.replace(".", "");
    let decimal = point + Number(exp);
    while (digits.startsWith("0") && digits.length > 1) {digits = digits.slice(1); decimal--;}
    digits = digits.replace(/0+$/, "");
    let fixed = decimal <= 0 ? "0." + "0".repeat(-decimal) + digits : decimal >= digits.length ? digits + "0".repeat(decimal - digits.length) : digits.slice(0, decimal) + "." + digits.slice(decimal);
    // Fixed integer formatting must use the closest value, including exact large integers.
    if (Number.isInteger(value) && Math.abs(value) < 1e21) fixed = Math.abs(value).toFixed(0);
    const exponent = decimal - 1;
    const scientific = digits[0] + (digits.length > 1 ? "." + digits.slice(1) : "") + "e" + (exponent < 0 ? "-" : "+") + Math.abs(exponent).toString().padStart(2, "0");
    return sign + (fixed.length <= scientific.length ? fixed : scientific);
}

export = {
    load(rt: CRuntime) {
        rt.registerTypedef({t: {sig: "I32"}, lvHolder: null}, "errc");
        rt.addToNamespace("std::errc", "value_too_large", variables.arithmeticNum("I32", 75, "SELF", true), true);
        rt.addToNamespace("std::errc", "invalid_argument", variables.arithmeticNum("I32", 22, "SELF", true), true);
        rt.defineStruct("{global}", "to_chars_result", [
            {name: "ptr", variable: variables.uninitPointer({sig: "I8"}, null, "SELF")},
            {name: "ec", variable: variables.arithmeticNum("I32", 0, "SELF")}
        ], {});
        common.regGlobalFuncs(rt, [
            {op: "errc", type: "FUNCTION I32 ( )", default: () => variables.arithmeticNum("I32", 0, null)},
            ...["I8", "U8", "I16", "U16", "I32", "U32", "I64", "U64", "F32", "F64"].flatMap(sig =>
                (sig.startsWith("F") ? [false] : [false, true]).map(withBase => ({
                    op: "to_chars", type: `FUNCTION CLASS to_chars_result < > ( PTR I8 PTR I8 ${sig}${withBase ? " I32" : ""} )`,
                    default(rt: CRuntime, _types: unknown, ...args: Variable[]): ClassVariable {
                        const first = variables.asTrueIndexPointer(args[0]) ?? rt.raiseException("to_chars: invalid buffer");
                        const last = variables.asTrueIndexPointer(args[1]) ?? rt.raiseException("to_chars: invalid buffer");
                        if (first.pointee !== last.pointee || first.index < 0 || last.index < first.index || last.index > first.pointee.values.length) rt.raiseException("to_chars: invalid buffer range");
                        const value = rt.arithmeticValue(args[2] as ArithmeticVariable);
                        const base = withBase ? Number(rt.arithmeticValue(args[3] as ArithmeticVariable)) : 10;
                        if (base < 2 || base > 36) rt.raiseException("to_chars: base must be between 2 and 36");
                        const text = sig.startsWith("F") ? shortest(Number(value), sig === "F32") : value.toString(base);
                        const fits = text.length <= last.index - first.index;
                        if (fits) for (let i = 0; i < text.length; i++) variables.arithmeticNumAssign(rt, first.pointee.values[first.index + i] as any, text.charCodeAt(i));
                        return variables.class(variables.classType("to_chars_result", [], null), {
                            ptr: variables.indexPointer(first.pointee, fits ? first.index + text.length : last.index, false, "SELF"),
                            ec: variables.arithmeticNum("I32", fits ? 0 : 75, "SELF")
                        }, null);
                    }
                })))
        ]);
    }
};
