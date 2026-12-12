# Blockly tables and statistics support

Implemented and validated on 2026-12-12, on top of the initial source-defined
class implementation (`5f6db96`). This runs the ordinary C++17 emitted by the
13 existing Shell table blocks. No generator workaround, table execution
command, or interpreter-specific CSV reader is required.

The acceptance fixtures in `unit-tests/fixtures/tables/` contain all 103
programs from the Shell tables audit: 72 generated Blockly programs and 31
dependency probes. The C++ files are byte-for-byte copies of that audit.
`manifest.json` stores their input files and independently recorded MSVC output.

## Runtime changes

- `min_element` and `max_element` handle empty, singleton and larger ranges,
  return the correct iterator, and preserve the caller's iterator values.
- `accumulate` keeps the initial value's type, supports mixed arithmetic types
  (including `long long` and `bool`), and concatenates strings in left-to-right
  order without changing the initial value or source collection.
- `<cmath>` supplies `nan`, `isnan`, `isfinite`, `isinf` and `signbit`.
  Floating conversions preserve NaN and infinity; stream output uses `nan`,
  `inf` and `-inf`.
- Captureless lambda return deduction covers the generated comparators:
  comparisons, logical expressions, boolean/numeric literals, parameters,
  source-defined fields and supported member calls. All return branches are
  inspected without executing the lambda. Conflicting return types are rejected.
- `sort` and `stable_sort` process subranges correctly. Sorting uses a stable
  merge sort that yields through comparators, so manual cancellation, step
  limits and elapsed-time limits also apply inside comparator loops.
- `auto` class initializers execute once. Scalar `auto&` retains the original
  referenced value. Library temporary construction, including `string()`, uses
  the normal constructor path.
- `<optional>` supports arithmetic and `string` values: empty/default and brace
  construction, converting value construction/assignment, copies, `nullopt`,
  `has_value`, contextual bool, `!`, dereference, equality/inequality between
  optionals of the same type, and `reset`. Zero and false remain engaged values.
  String copies own their storage; const dereference is read-only. Assigning an
  engaged optional retains references to its contained object.
- CSV dependencies include `replace`, `string.clear`, iterator-range
  `string.erase`, bounds-checked mutable/const `vector.at`, and pointer
  subtraction within one array. String comparisons distinguish empty strings
  and prefixes rather than treating a prefix as equal to its extension.
- `ifstream(path, openmode)` accepts character-pointer and string paths,
  including `binary` and `ate`. Passing or binding an `ifstream` as `istream&`
  borrows the same stream, buffer, position and status. Character reads and
  peeks stop before the internal buffer terminator.
- Narrow string hex/octal escapes denote bytes, while ordinary Unicode source
  text is encoded as UTF-8. `"\xEF\xBB\xBF"` therefore has length three and
  compares equal to a UTF-8 BOM read from a file. Out-of-range byte escapes are
  rejected. Octal escapes no longer depend on JavaScript `eval`.
- `<charconv>` supplies integer `to_chars` with bases 2–36 and the default
  shortest floating `to_chars` overload, with `to_chars_result.ptr`/`.ec` and
  success/`errc::value_too_large` checks. Output is bounded and not NUL-terminated.
  Signed zero, NaN and infinities are handled. `string(first,last)` copies the
  exact range, including embedded NULs; `find_first_of` completes the generated
  list-formatting path.

## Validation

```sh
npm run build
npm run tables-test
npm run runtime-test
npm run tables-native-check
npm run class-native-check
```

`tables-native-check` discovers an installed MSVC x64 compiler on Windows and
uses C++17 with UTF-8 source. Elsewhere it defaults to `g++`; `CXX` overrides
the executable. Class native checks still require a configured compiler shell
or `CXX` and its environment. Artifacts and full reports remain under ignored
`lib/tables-native/` and `lib/class-native/`. An optional regex argument to
`node util/compareTablesSupport.cjs` selects cases and writes a separate report.

Results for the final bundle:

| Check | Result |
| --- | --- |
| Original generated Blockly programs | 72/72 matched native C++17 |
| Original dependency probes | 31/31 matched native C++17 |
| Additional valid boundary programs | 32/32 matched native C++17 |
| Invalid const/type/lambda programs | 5/5 rejected by both implementations |
| Node runtime tests | 218/218 passed |
| Existing class/struct/collection native programs | 22/22 matched |
| Selected existing Shell compatibility audit | 30/30 passed |
| Legacy YAML comparison against unchanged Shell vendor | 57 cases, no new regressions; 44 match stored expectations in both versions |

The original interpreter baseline matched 42/103 audit outputs (38 generated
programs and four dependency probes). The remaining two apparently successful
executions had incorrect output, and 59 stopped with errors.

Boundary coverage includes copies and references, const writes, empty ranges,
iterator preservation, long/long-long arithmetic, missing sort keys in both
directions, count versus group size, trailing missing CSV fields, BOM, quoted
delimiters, doubled quotes, multiline fields, CRLF and no final newline.
Floating formatting also matched 200 deterministic binary64 bit patterns and
a binary32 sample; independent native output is stored in
`unit-tests/fixtures/tables-native-outputs.json`.

Grouping was compared at 0/1/100/1000 rows and up to 100 groups. The final local
run took approximately 20–412 ms per such JSCPP program, including setup;
these are observations, not performance guarantees. The generated group search
still has O(rows × groups) complexity. The stopping tests separately cover a
nonterminating comparator with manual, step and elapsed-time limits.

The old Mocha/ts-node YAML entry point remains incompatible with the current
ESM setup. The legacy comparison used the built browser bundles directly;
the 13 pre-existing expectation differences were not counted as new failures.
Webpack reports only its existing bundle-size performance warnings.

## Scope and handoff

This is the subset needed by the current generated programs, not complete
C++17 library support. Optional user-defined contained types, monadic/value
access APIs and cross-type optional comparisons are outside this stage.
Lambda captures and generic lambdas remain unsupported; unsupported return
expressions require an explicit trailing return type. Stream base-reference
compatibility is library-specific and does not add user-class inheritance.
Full const propagation through every library iterator and full object-lifetime
semantics remain subject to the existing interpreter limits.

`from_chars`, floating `chars_format`/precision overloads and strongly typed
standard error enums are not implemented. Supported error codes use the
runtime's integral representation. The floating sample is not exhaustive
conformance testing of every IEEE value.

Table display remains the existing text emitted through `cout`. Interactive
table windows, dynamic schemas and dynamic column selection are separate work.

Final `dist/JSCPP.js` SHA-256:

```text
0df5d0a0c89db9a9c20be04ff1e37d6ef3a081d9ab2170fe17e0c29491ecbedd
```

The parser and browser bundle were rebuilt and verified locally; generated
outputs remain ignored by Git. The Shell vendor bundle was not replaced
(SHA-256 `05ace3c416fce6e6b49b8adb27ba5031ba53ad88f6332dcda733fe29a1d81328`).
No live deployment or browser/SCORM integration was performed. Git publication
is separate from build and deployment. Machine-readable verification is in
[tables-support-validation.json](tables-support-validation.json).
