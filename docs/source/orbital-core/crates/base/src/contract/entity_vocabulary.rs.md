## What this file is for
Lines: 1-17
This file holds small readers for the identity entity, the entity that describes the signed-in user. It sits in the contract module of orbital-core's base crate. The comments say its functions were moved here from the compiler's user_identity module, which re-exports them, so the compiler's check and another reader share one implementation. This follows the rule that a check needed by several crates lives in the most upstream crate they share.

The cfg line pulls in the std prelude when the std feature is off. The imports are EntityDefinition and FieldDefinition from the schema types. USER_SIGIL is a public constant, a &'static str with the text @user dot. EQUALITY_OPS is a public slice of the comparison operators, the equals sign, double equals and not equals. The comment says both single and double equals occur in committed files, and names the compiler check and the import rewrite that must agree with it.

## Reading a field's vocabulary
Lines: 18-44
vocabulary takes a borrowed FieldDefinition and returns Option<&Vec<String>>, the list of allowed values for a field. A multi-valued role field keeps its union on the element type, so the function first checks the field's own values and, if none, follows items. In the first check, as_ref gives Option of a reference, and filter drops an empty list. The second path chains as_ref, and_then and filter in the same way. The returned reference borrows from the field, and the compiler infers the lifetime from the single input.

identity_field has an explicit lifetime 'a on both the entity and the returned field, because there is also a second reference argument, the name, and the compiler needs to be told the output borrows from the entity, not from the name. It iterates the fields and uses find, comparing as_deref of the optional name with Some of the wanted name.

```mermaid
flowchart LR
A[FieldDefinition] --> B[vocabulary]
C[EntityDefinition] --> D[identity field]
D --> A
```

## The user field reader
Lines: 45-56
user_field_of turns the text @user.role into Some of role. It uses strip_prefix with the sigil and the question mark operator, which returns None early when the prefix is missing. It then refuses an empty rest, a rest with a dot, or a rest with a bracket, since the comment says only a direct field read is a claim this rule can judge. Anything else returns Some of the rest, a slice of the input.

The rest of the crate uses these items through the compiler's user identity check and the role satisfying policy function named in the comments. Those are defined elsewhere.

```mermaid
flowchart LR
A[at user text] --> B[strip prefix]
B --> C[no dot or bracket]
C --> D[field name]
```
