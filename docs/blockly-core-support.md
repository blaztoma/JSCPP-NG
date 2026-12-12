# Blockly text, lists and dictionaries: C++17 runtime support

Implemented on 2026-12-12 in `codex/tables-statistics`, based on `f588dab`.
The changes are in JSCPP; the standard C++17 emitted by Blockly stays unchanged.

## Implemented scope

1. `string::npos`, search results, `size`, `length` and `size_type` use the
   runtime's unsigned 64-bit `size_t`. String searches/substrings accept those
   positions without narrowing them to `int`. `map::operator[]` value-initializes
   a missing mapped value, preserving existing values and user constructors.
   A map copy owns a separate tree, including nested containers, value parameters,
   return values, assignment and self-assignment.
2. Explicit type arguments in calls support `min<int>`, `clamp<int>`, their
   `long`/`long long` variants and qualified names. The explicit type constrains
   conversions and participates in the overload cache key. Temporary templated
   objects such as `greater<int>()` and nested `vector` constructions work.
   Constructor conversions consume the correct template slots before the next
   function argument is checked.
3. String searches include `rfind`, first/last-of and first/last-not-of, with
   character, string, pointer, position and pointer-count forms. `erase(pos,count)`
   and independent `substr` storage support the existing trim/split code.
   `ostringstream` and `stringstream` use the same formatting implementation as
   `cout`, with independent buffers, persistent precision/fill and one-use width.
   `str()` copies, replacement buffers, empty lines, EOF and bounded character
   reads are covered. File `getline` excludes the delimiter from string length;
   console `getline` respects `printStdin: false`.
4. Vectors support count/value construction with independent element copies,
   mutable and const `front`/`back`, range `assign`, pointer subtraction and
   reverse iterators. Reverse iterators store their forward base, avoiding an
   invalid pointer before the beginning. `find` accepts these iterator objects
   and empty ranges. End removal and stable sorting are covered.
5. Sorting accepts free functions, function objects and captureless lambdas with
   value or const-reference parameters. Case-insensitive comparators can modify
   their private string parameters while preserving source text and stable order.
   Lambda return deduction handles local variables, arithmetic, casts and calls
   without executing the body. `lexicographical_compare` supports separate
   iterator element types.
6. `map::insert_or_assign` returns the iterator and insertion flag, overwrites
   existing values, and copies inserted collections. Tree insertion compares
   keys only; mapped values need no ordering operator. Const `at`, iterator `->`,
   duplicate insertion results and Blockly's separate insertion-order list are
   covered.

## Reproducible checks

```sh
npm run build
npx tsc --noEmit
npm run core-test
npm run runtime-test
npm run core-native-check
npm run tables-native-check
npm run class-native-check
```

Core and table native checks discover MSVC x64 on Windows; `CXX` can select an
alternative compiler. Class checks require a configured compiler environment
(the validation used the same discovered MSVC installation). Native programs
compile as C++17 with UTF-8 source. Full local reports and executables are under
ignored `lib/blockly-core-native`, `lib/tables-native` and `lib/class-native`.

The 118 original fixtures are byte-for-byte copies from the Shell core audit:
71 generated programs and 47 operation probes. Thirty additional native
programs cover copy ownership, explicit conversions, empty ranges, stream state,
stable ordering and nested containers. Ten negative runtime tests cover const
writes, invalid positions, uninitialized access and unsupported lambda captures.

| Check | Result |
| --- | --- |
| Original core audit | 118/118 match native C++17 (baseline: 52/118) |
| Additional core programs | 30/30 match native C++17 |
| All Node runtime tests | 376/376 pass |
| Previous table programs | 135/135 match; 5 invalid programs rejected |
| Previous class programs | 22/22 match |
| Previous Shell audit | 30/30 pass |
| Legacy YAML cases | 44/57 pass both before and after; no new regressions |

The older Mocha/ts-node runner has an existing ESM loader incompatibility. Its
57 YAML cases were compared through the browser bundle runner; the existing
13 failures were not counted as passes. Machine-readable evidence and the final
bundle hash are in [blockly-core-validation.json](blockly-core-validation.json).

## Boundaries and integration

This is the audited Blockly subset, not complete C++17 library conformance.
Capturing lambdas are explicitly rejected. More complex inferred return
expressions may still need a trailing return type. Reverse iterators currently
cover pointer-backed containers; full iterator const propagation, stream seek
modes and the interpreter's existing object-lifetime limitations remain outside
this change.

UTF-8 conversion options and random list variants remain separate work. Normal
`std::string` operations retain byte semantics, including embedded NULs.

The parser and `dist/JSCPP.js` have been built locally. The Shell vendor runtime
at `template_cpp/javascript/vendor/JSCPP.js` has not been replaced, and no browser
or SCORM deployment has been performed. Git publication is separate from build
and deployment.
