## What this file is for
Lines: 1-28
This file defines the field types of orbital entities: the vocabulary of type names, relation configuration, semantic string checks, the FileValue struct and the discriminated union EntityField with its zod schema. It was extracted from an older schema file. It lives in the types folder of the TypeScript shell's core package, and imports a projection schema, zod, entity id and JSON types.

## The type vocabulary
Lines: 28-190
FieldType is a union of FieldTag and TypeVariable. TypeVariable is a template literal type, a string starting with a dollar sign, the spelling that the Rust FieldType::TypeVar serializes to. NUM_WIDTH_TAGS lists sized numeric tags such as i8 and u64, and NumWidthTag is derived from it.

FieldTag is a union of about forty string tags, from string and number through email, money, file, bytes, node, event, SExpr, union, tuple and field. Comments in the union explain the newer ones, such as the semantic string domains replacing an unused format property. FIELD_TYPES repeats the list as a runtime array ended with as const satisfies readonly FieldTag[], so a misspelled entry fails to compile, and the comment says five copies of the list had drifted apart before. SEMANTIC_STRING_TYPES and its type, isSemanticStringType, FieldTagSchema, isTypeVariable and TypeVariableSchema follow. TypeVariableSchema uses z.custom with a predicate. FieldTypeSchema is a union of the two. TYPE_POSITION_ONLY lists words legal in a type position that are not entity field types.

## Relations, patterns and file values
Lines: 192-367
RelationCardinality is a five-member union matching the Rust enum. RelationConfig has a target entity, optional entity id, field, cardinality, delete behaviour, display field and three deprecated legacy fields. RelationConfigSchema parses the same keys and then transforms the data, normalising the legacy spellings into the standard form, and builds the result with conditional spreads that include a key only when it is defined. A transform runs after validation and changes the output type.

SEMANTIC_STRING_PATTERNS holds regular expression sources for email, url, phone and uuid, as const. The comment says the std validate operators carry the same strings, so the kernel's validators and these readers agree. Four module constants compile them and four small functions test a value. FileValue is a struct of name, url, mimeType and sizeBytes with a schema and an isFileValue guard using safeParse. isSemanticStringValue is a switch over the five domains with no default, and an image counts as a URL.

```mermaid
flowchart LR
A[SEMANTIC_STRING_PATTERNS] --> B[isEmailValue]
A --> C[isUrlValue]
A --> D[isPhoneValue]
A --> E[isUuidValue]
B --> F[isSemanticStringValue]
```

## The EntityField union
Lines: 369-577
ScalarFieldType lists the tags with no type-dependent payload. EntityFieldBase holds the members common to every variant: name, required, nullable, additionalProperties, primaryKey, default, min, max, properties, intrinsic, derived, description, synonyms, mock, mergedFrom and projectedFrom. The comments explain each, for example that mock values are used literally by the seeder and never mapped through a name lookup.

Each variant intersects the base with a type literal and the payload it needs: ScalarEntityField with optional values, EnumEntityField with required values, RelationEntityField with a relation, UnionEntityField with variant names, ArrayEntityField with optional items, TupleEntityField with required properties, FieldRefEntityField with a record, ObjectEntityField with items and record, and TypeVariableEntityField. EntityField is the union of the nine. Because each variant fixes its type member to a literal, a check on the type member narrows the whole object, which is the discriminated union idea. isTypeVariableField is a type predicate over it.

```mermaid
classDiagram
EntityFieldBase <|-- ScalarEntityField
EntityFieldBase <|-- EnumEntityField
EntityFieldBase <|-- RelationEntityField
EntityFieldBase <|-- ArrayEntityField
EntityFieldBase <|-- 5 more variants
```

## The EntityField schema
Lines: 579-740
FIELD_TYPE_ALIASES maps legacy spellings text, float and ts to canonical types. EntityFieldSchema is annotated as z.ZodType of EntityField with unknown as the input, because z.preprocess bakes unknown into its input type, and the whole thing is inside z.lazy to allow recursion. A shared baseFieldShape object is spread into each variant. A helper scalarVariant builds a variant for each scalar tag, generic over the tag.

The preprocess step runs before validation. It leaves non-objects alone, applies aliases and folds a legacy enum array into values. The result feeds a union of the type-variable object and a z.discriminatedUnion on type, which lists the scalar variants and then the enum, union, relation, array, field, tuple and object variants. The enum variant requires a non-empty values array, and the tuple variant requires at least one slot, enforced with refine.

## Aliases and use in the crate
Lines: 742-752
EntityFieldInput is the pre-parse type. Field and FieldSchema are preferred aliases. The entity, behavior-value and program-type modules import EntityField and its schema from here, and the Rust FieldDefinition twin is defined in orbital-core.
