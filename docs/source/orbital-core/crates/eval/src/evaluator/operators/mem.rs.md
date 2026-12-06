## What this file is for
Lines: 1-33
This file implements the operators whose names start with mem. They are pure reads of the kernel's memory: mem/read, mem/read-uint, mem/read-int and mem/length. The header says they see memory through a trait called KernelMem, which is defined elsewhere in the evaluator's context module, and that a handle must be a live sealed value. The file sits in the operators module of the eval crate.

It imports big_endian_of, decode_int, decode_uint and width_of from the bytes sibling, which is why those functions are pub(super) there. This is reuse of one integer decoding rather than a second copy.

handle_arg takes a value and a kind name and returns the value only if it is the Sealed variant. The pattern handle @ Value::Sealed(_) binds the whole value while checking its variant. Anything else gives a kind error naming the expected kind. The returned reference has the lifetime a of the input, so no copy is made. int_arg reads an integer with the question mark operator.

## The read operators
Lines: 34-72
MemReadOp requires three arguments: a borrow, an offset and a length. It asks the context for the kernel memory with ctx.kernel_mem, which returns an error naming the operator when no kernel memory is present, and calls read on the trait object. The error from the memory is of type EvalError, so map_err wraps it into OrbitalError::Eval. The bytes come back as a vector and become a bytes value.

MemReadUintOp and MemReadIntOp share read_field, which takes a function pointer of type fn(a slice of u8, bool) -> Value, so the unsigned or signed decoder from the bytes module is chosen by the caller. read_field validates width and endianness with width_of and big_endian_of and answers Null for a width or endianness outside the allowed set, the same as bytes/read-uint. MemLengthOp returns the length of a block or of the block a borrow holds.

```mermaid
sequenceDiagram
participant Op as MemReadUintOp
participant K as KernelMem
participant D as decode uint
Op->>K: read borrow offset width
K-->>Op: bytes
Op->>D: bytes and order
D-->>Op: Int or null
```

## Tests and how the crate uses the file
Lines: 73-189
The tests define a Fake struct that implements KernelMem over a vector of bytes. Its read method checks that the handle is a sealed value of kind Borrow, converts offset and length with usize::try_from, and uses get with a range to return a copy or an out of bounds error. The sealed helper builds a Sealed value with one id field, and ctx_with installs the fake memory in an Arc and binds a borrow and a block as locals.

The tests check reading bytes and failure past the end, decoding unsigned values in both byte orders, the null answers for a bad width or endianness, a width eight value above the i64 maximum, the length of a block and a borrow, that an Arena handle is refused, that missing kernel memory names the operator, and that a non sealed handle is a type mismatch.

The registry in the parent module, defined elsewhere, exposes these structs, and the kernel supplies the real KernelMem implementation.

```mermaid
classDiagram
KernelMem <|-- Fake
StrictOperator <|-- MemReadOp
StrictOperator <|-- MemLengthOp
```
