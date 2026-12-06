## What this file is for
Lines: 1-52
This module declares the sealed types: records that only a kernel operator can make. A sealed type is nominal, which means the type checker accepts a value of it only from an expression of the same type. A literal, a parse or a cast never fits, and the runtime carries it as the Value variant Sealed, which no wire form deserializes to. The file sits in the contract part of the base crate of orbital-core and gives the names and record shapes. The checker and the operators that use them are defined elsewhere.

The first part is a list of string constants, each naming a sealed type and saying which operator makes it: Verified from jws/verify, Arena, Block and Borrow from the memory operators, and the GPU handles GpuDevice, GpuBuffer, GpuTexture, GpuSampler, GpuShader, GpuPipeline, GpuBindGroup and GpuQuerySet. A const is a value fixed at compile time with a declared type. SEALED_TYPES is a const array of exactly 12 string slices, a fixed-length array type whose length is part of its type. is_sealed_type checks membership with contains.

```mermaid
flowchart LR
A[VERIFIED] --> D[SEALED_TYPES]
B[ARENA] --> D
C[GPU_DEVICE] --> D
E[9 more names] --> D
D --> F[is_sealed_type]
```

## Naming a sealed type
Lines: 54-65
sealed_type_ref builds an OirType TypeRef variant from a name, which is the way a sealed type is declared in a signature. sealed_name goes the other way: it matches on an OirType and returns the name only when the type is a TypeRef whose name is sealed. The match arm uses a guard, an if condition after the pattern, and returns an Option of a string slice borrowed from the type, so no allocation is needed.

## The record of each sealed type
Lines: 67-139
sealed_record returns the structure a read through the sealed type finds, for example the subject of a Verified credential. It is a match on the name string against the constants, returning Some of an OirType Struct or None for any other name. Matching constants works because a const can be used as a pattern. The GPU sampler, shader and bind group share one arm through the or-pattern with a vertical bar, since they have the same fields.

Verified carries subject, issuer, audience, claims and expiresAt, where claims is an array of structs with a name and a value. Arena has id, kind, capacity and an optional list of blocks that refers back to the Block type. The others hold an integer id plus the ids of their owners and a few sizes or kinds. OirField::new makes a required field and OirField::optional an optional one, and .into converts the vectors into the shared form the type expects.

```mermaid
flowchart LR
A[sealed_record] --> B[Verified struct]
A --> C[Arena struct]
A --> D[sealed_struct]
B --> E[claim_value_type]
```

## Claim values and the helper
Lines: 141-156
claim_value_type returns an OirType Union with four named variants: string, number, boolean and an array of strings. That closed union is the type of a Verified claim's value, so a claim can never hold an arbitrary shape. sealed_struct is a private helper that wraps a Vec of fields in a Struct type with no additional fields, which keeps the long match short.

## Tests and how the crate uses it
Lines: 158-232
The tests loop over tuples of a name and an expected field list, written as slices with the index-to-end idiom. For each they check that the name is sealed, that sealed_name round-trips with sealed_type_ref, and that the record has exactly those fields in order. The let-else with panic is used to destructure the expected Struct shape. Controls show that a near name such as Arenas is not sealed, and a test pins the count of 12. The last test digs into the Verified claims field and checks the four-arm union and that no undeclared type name appears.

Other parts of the crate use is_sealed_type, sealed_name and sealed_record to type-check reads of sealed values and to refuse literals. Those callers are defined elsewhere.
