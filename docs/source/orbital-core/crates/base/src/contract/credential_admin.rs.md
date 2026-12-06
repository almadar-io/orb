## What this file is for
Lines: 1-8
This small file in the contract module of orbital-core's base crate names the credential store operators. The header calls them raw asks of the host's credential store and its mode flag. It also says where the real rules live: the role gate, the declared-name check, masking and the catalog all belong to the std-credential-admin program, not to this file. That fits the project rule that a host answers asks and does not decide policy.

Two public constants hold messages a host gives when it has no store or no integration manager. Both are &'static str, text baked into the binary that lives for the whole program.

## The CredentialAdminOp enum
Lines: 9-24
CredentialAdminOp is an enum with six variants: List, Set, Remove, Test, Mode and Rotate. It derives Debug, Clone, Copy, PartialEq and Eq, so values are cheap to copy and compare, and it derives serde's Serialize and Deserialize. Each variant carries a serde rename attribute, so in JSON the variant List appears as the text credential-list. This is how a Rust enum gets a wire name that does not match its Rust identifier.

```mermaid
classDiagram
CredentialAdminOp <|-- List
CredentialAdminOp <|-- Set
CredentialAdminOp <|-- Remove
CredentialAdminOp <|-- Rotate
```

## Names and lookup
Lines: 25-49
The impl block starts with an associated constant ALL, an array of six values with the length written in its type. name takes self by value, which works because the enum is Copy, and returns the surface name with an exhaustive match, so a new variant must be given a name or the file will not compile. from_name goes the other way: it turns the array into an iterator with into_iter and uses find to return Option of the first operator whose name equals the input. Option says the text may match nothing.

takes_request returns whether an operator takes a request object before its options. It uses the matches macro to say that every operator except Rotate takes one, as the comment explains.

The rest of the crate uses this file as the one list of credential operators. Which code calls name, from_name and takes_request, such as the operator table or a host that answers these asks, is defined elsewhere.

```mermaid
flowchart LR
A[name] --> B[from name]
C[ALL] --> B
D[takes request]
```
