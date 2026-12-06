## What this file is for
Lines: 1-62
This module is the native answerer of the ffi/call operation (rule EXEC-METAL-2). It loads a granted shared library, looks up a granted symbol and calls it through libffi, with plain values and bytes sent by the kernel. The kernel owns every mem block (EXEC-BOUND-2), so a pointer argument arrives as a copy of its block's bytes and, for a mutable pointer, a copy goes back with the answer. The header states this is the one module of the host that holds unsafe code.

Much of the file is conditional on the ffi cargo feature. Imports and fields carry cfg(feature = "ffi") attributes, so a build without the feature does not pull in libloading or libffi. FfiTable is a Clone struct with an optional field: with the feature it holds an Arc<Mutex<HashMap<String, Arc<libloading::Library>>>> of libraries loaded so far, keyed by the library string a grant names; without it the struct is empty. Default and a pub(super) clear method are written in both forms, and the cfg on a single field or statement is how one source file serves both builds.

answer returns Option<Result<Value, OsError>>. With the feature it clones the table, calls imp::prepare to check and read the ask, then imp::execute, joined by and_then so an early error skips the call. Without the feature it returns an unsupported error. Wrapping the result in Some tells the os answerer that this family handled the op.

## Running under a completion route
Lines: 64-78
later is the same call under a completion route. It checks the grant now with prepare and then hands execute to Completions::run_later, from the completion module, so a foreign call that blocks holds a thread of its own and not the dispatch lane. The closure uses move to take the prepared Call and the table with it. A map_err converts the run_later error with a helper from the net module. Without the feature it returns unsupported.

## Reading and checking the ask
Lines: 80-130
The mod imp block exists only with the ffi feature. Call holds the library string, symbol, parsed signature and argument list. same_shape compares a granted signature with the sent one using std::mem::discriminant, which compares which enum variant a value is without comparing its payload, so the shapes (parameter kinds and return kind) must match.

prepare reads the ask as library, symbol, signature text and argument array, using a let else with a tuple pattern that matches four Options at once. It looks up the grant with ffi_signature, which gives a Denied error when no grant covers that exact library and symbol, parses the sent signature with parse_ffi_signature, requires the same shape, and checks the argument count. The program therefore cannot call a different signature than the one granted. The grant, not the program text, is authority.

## Cells and C types
Lines: 132-205
Cell is an enum that holds one C argument in its native width: eight integer cases, two float cases, a pointer, and a Buffer index used before pointers are known. Its arg method builds a libffi Arg from a reference to the stored value, and the Buffer case is unreachable because buffers are turned into pointers first.

ctype maps an FfiType to a libffi Type with a match, and scalar converts a Value into a Cell of the declared width. It first asks the width whether the value fits and refuses a value outside the width instead of wrapping it. The int and float closures read the value lazily, and casts with as narrow the checked value. buffer reads a Value as bytes and copies them into a Vec, or errors.

```mermaid
flowchart LR
A[prepare] --> B[Call]
B --> C[execute]
C --> D[scalar or buffer]
D --> E[Cell]
E --> F[libffi call]
```

## Loading libraries and invoking
Lines: 207-291
library takes the table lock, returns a cached Arc<Library>, or loads a new one with libloading::Library::new inside an unsafe block, mapping a failure to NotFound. A SAFETY comment states why the unsafe is acceptable: the program named this exact library string in its grant, so loading it, which runs initialisers, was asserted by the author. invoke is a generic function over the return type R that calls cif.call in unsafe, again with a SAFETY comment listing what the caller guarantees.

execute destructures the Call, loads the library, looks up the symbol as a raw address with get::<*mut c_void>, and builds the cells. Pointer arguments push a byte buffer and a Buffer cell, and mutable pointers are noted in a writable list. A second loop replaces each Buffer with a Ptr to the buffer's memory, after all pushes so the vectors no longer move. The return type is void or a scalar, and pointer returns are refused. A Cif is built from the parameter types and return type, and the call is made with the return type chosen per width: narrow integers are read through isize or usize because libffi widens them, and u64 results beyond the int range are an error. The answer is an object holding value and a buffers list with the final bytes of each writable buffer.

## Tests and how the crate uses the file
Lines: 294-358
The tests module is compiled only for tests with the feature. Constants choose a math and a libc library by operating system. The helper call builds an os ask and runs answer_os. Tests call cos with a granted signature and get 1.0, call bzero on a mutable buffer and get zeros back, are denied for a symbol the grant does not name with a control showing the granted one works, and get NotFound for a library that cannot be loaded. The os answerer in the parent module calls answer and later when it routes ffi/call, and the host handles keep one FfiTable for the program instance.
