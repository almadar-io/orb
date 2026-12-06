## What this file is for
Lines: 1-52
This file implements the bytes operators, all named with the bytes prefix. A bytes value is a Value::Bytes, and the header adds that standard padded base64 text is accepted wherever bytes are expected. The file sits in the operators module of the eval crate and uses the codec module from orbital_core_base for base64.

invalid builds an InvalidArgument error from an operator name and anything that implements Display. The parameter type impl std::fmt::Display is an argument position generic: the caller may pass a string or a formatted value, and the compiler generates code for each.

decode_value is a match on the Value enum. Bytes are copied out with to_vec, a string is decoded as base64 with map_err turning the codec error into an operator error, and anything else is a kind error. bytes_arg is a thin alias. bytes_arg_or_none returns Result of Option, so bad base64 gives None while a wrong kind is still an error, which lets some operators answer null instead of failing.

index converts a position into a usize. A negative index counts from the end using saturating_add and max, a positive one is clamped to the length using usize::try_from, and a fraction is rejected. The let else form returns early when as_int gives None.

```mermaid
flowchart LR
A[decode value] --> B[bytes arg]
A --> C[bytes arg or none]
D[index] --> E[slice and indexOf]
```

## Conversion operators
Lines: 53-121
BytesFromStringOp copies the UTF-8 bytes of a string. BytesToStringOp uses bytes_arg_or_none and String::from_utf8, then map_or to turn a UTF-8 failure into Null, so invalid input answers null rather than an error. BytesValidUtf8Op uses std::str::from_utf8 and returns a Bool. BytesFromBase64Op and BytesToBase64Op call the codec functions, and BytesLengthOp measures the decoded length, reading it directly from a Bytes value to avoid a copy.

All of these implement StrictOperator, which receives evaluated arguments, and each starts with the require_arity macro, written here with an equals form such as == 1 to demand an exact count.

## Slice, concat, xor and equality
Lines: 122-199
BytesSliceOp requires two or three arguments and builds an ArityMismatch error by hand when there are more than three. It uses index for the start and end, treats a null end as the length, and returns empty bytes when start is not before end. Slicing a vector with a range and to_vec copies the chosen part.

BytesConcatOp reads an array of parts and keeps each part as a Shared byte buffer, cloning only the pointer for values that are already Bytes. It then computes the total length with an iterator sum and extends one buffer with extend_from_slice, a single allocation sized up front with with_capacity.

BytesXorOp zips the data with the key repeated using the cycle iterator adapter and xors in place through iter_mut, an example of mutable borrowing through an iterator. An empty key answers Null because cycle on an empty slice would end at once. BytesEqualsOp calls constant_time_eq_bytes from the base crate, so comparison time does not depend on where the first difference is.

## Integer helpers, indexOf and at
Lines: 200-270
whole returns Result of Option of i64, with None for a fractional number and an error for a non number. width_of keeps only the widths 1, 2, 4 and 8 using the matches macro with an or pattern. big_endian_of maps the strings be and le to a boolean and any other string to None. The two functions are pub(super), so sibling modules in the operators directory can reuse them.

BytesIndexOfOp finds a needle with the windows iterator, which yields overlapping slices of the needle's length, and position, which finds the first window equal to the needle. It returns minus one when nothing matches and the start offset when the needle is empty. BytesAtOp returns the byte as an integer between 0 and 255, or Null when the index is out of range or not whole.

## Reading and writing integers
Lines: 271-355
BytesReadUintOp and BytesReadIntOp both delegate to read_field, passing a plain function pointer, decode_uint or decode_int, with the type fn(a slice of u8, bool) -> Value. read_field checks four arguments, gathers offset, width and endianness in a let else with a tuple pattern, and takes the field slice with get on a range, using checked_add so an offset near usize::MAX cannot overflow. Any problem answers Null.

fold_field combines bytes into a u64 with a closure used by fold, reversing the iterator for little endian. decode_uint turns the result into an Int only when it fits in i64. decode_int shifts the value to the top of the 64 bits and arithmetic shifts back, which sign extends from the top bit of the field.

BytesWriteUintOp checks that the value is not negative and fits the width, takes the big endian eight byte form of the value with to_be_bytes, keeps the last width bytes, and reverses them for little endian. A local const OP names the operator once.

```mermaid
sequenceDiagram
participant R as BytesReadUintOp
participant F as read field
participant D as decode uint
R->>F: args and decoder
F->>F: bounds check
F->>D: field and order
D-->>R: Int or null
```

## Tests part one
Lines: 356-660
The tests module defines helpers: eval parses JSON into an SExpression, text and wire unwrap a string or re-encode bytes as base64, and fails_kind and fails_invalid assert the two error types. The tests then cover xor cycling and identity, empty keys, UTF-8 validity, string conversions, base64 conversion both ways, length counting bytes rather than base64 characters, slice behaviour with clamping and negative indexes, concat order, and equality.

## Tests part two, and how the crate uses the file
Lines: 661-915
The remaining tests cover index-of with a start offset and a missing needle, at with out of range and wrong kinds, read-uint at each width and byte order, read-int sign extension, null past the end, write-uint for each width and its round trip, and values the width cannot hold. The last tests check that results are real Bytes values, that a bound local holding bytes works with length and slice, and that an eight byte read above two to the fifty third is exact because Int is a 64 bit integer.

Other modules reuse width_of, big_endian_of, decode_uint and decode_int, which is why they are pub(super). The registry that maps bytes operator names to these structs is defined elsewhere in the operators module.
