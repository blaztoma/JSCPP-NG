# Class support: first implementation

The first acceptance case is the **unchanged** Blockly-generated `Mokinys`
program in `unit-tests/fixtures/blockly-classes.cpp`. It now prints:

```text
Ona 11.20
Jonas 9.75
```

## Supported subset

- Named top-level `class` and `struct` definitions. Classes default to private
  access; structs default to public access. `public`, `private`, and `protected`
  labels are checked on executed field accesses and method/constructor calls.
- Fields, per-instance default member initializers, and constructor member
  initializer lists. Members initialize in declaration order. Scalar, string,
  vector, array, pointer, and nested object fields are covered by tests.
- Inline constructors and methods, overloads by parameter list, default arguments
  evaluated at each call, return values, reference returns, recursion, and `this`.
  Both `object.method()` and `pointer->method()` work; receivers evaluate once.
- Basic `const` methods and const reference parameters, implicit copies and copy
  assignment, reference variables, and by-value/by-reference parameters.
- Class values in vectors, `push_back`, insertion, and range iteration. Vector
  capacity allocation no longer calls element default constructors.
- Independent owned string/vector storage when copying objects. Ordinary pointer
  fields retain pointer aliasing. Library object references remain references.
- Brace-list conversion to vector parameters, including empty lists; existing
  aggregate struct initialization and nested collections remain supported.
- Constructors and methods can suspend for asynchronous input.

Implementation is split between `pegjs/ast.pegjs`, `src/classes.ts`, and the existing
interpreter/runtime overload and conversion machinery. Generated parsers and
`dist/JSCPP.js` are rebuilt by `npm run build`; they remain ignored build outputs.

## Current limits

This is the subset needed by the current Blockly class example, not complete
C++17 support. Inheritance, virtual functions, destructors, static members,
user-defined copy/move operations, reference data members, member-function
pointers, templates for user classes, forward declarations, and out-of-class
method definitions are not implemented. Define method bodies inside the class.
`protected` currently has the same access boundary as `private`, since there is
no inheritance.

Full C++ overload ranking (including paired const/non-const overloads), const
propagation through all library iterators/pointers, and complete object lifetime
and copy-elision rules remain outside this stage. Access errors are detected
during execution; this interpreter does not perform a full C++ compile-time
validation pass over unexecuted code.

## Validation

```sh
npm run build
npm run class-test
npm run runtime-test
```

To compare the same valid programs against a native C++17 compiler:

```sh
npm run class-native-check
```

On Windows, run the native check from an MSVC x64 developer shell. On other
systems it defaults to `g++`. Set `CXX` to a compiler executable such as `clang++`
to override that choice. Compiler arguments are passed directly without shell
interpolation. Generated sources, objects, and executables stay in ignored
`lib/class-native/`. The command checks native exit status/output, expected
output, and JSCPP output independently.

Validation on 2026-12-12:

- All 67 runtime tests pass: 38 class/regression cases and 29 existing stream/text
  tests.
- 22 valid programs matched MSVC C++17 output, including the original Blockly
  class, struct, and nested-collection programs.
- 30 selected Shell audit cases passed, covering all previously passing audit
  programs plus the three previously blocked class/method cases.
- All 57 legacy YAML cases were compared with the original Shell bundle:
  no new regressions. 44 matched their stored expectations in both versions;
  13 already differed (including input echo expectations, random output,
  function prototypes, and a large-integer case).

The old `npm run unit-test` Mocha/ts-node entry point currently fails with
`ERR_REQUIRE_ESM`; the new `runtime-test` command executes the built browser
bundle with Node's test runner. This change does not repair the old test runner.
Webpack still reports its bundle-size performance warnings.

The Shell vendor bundle has not been replaced, and browser/SCORM integration
has not been validated as part of this interpreter change.

Subsequent tables/statistics integration on 2026-12-12 retained all 38 class
runtime cases and rechecked all 22 native class/struct/collection programs.
The combined runtime suite now passes 218 cases; see
[table support and final bundle validation](tables-support.md).
