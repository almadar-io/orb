## What this file is for
Lines: 1-70

This is the interface parser of the pattern-sync tool. It uses the TypeScript Compiler API to read tsx component files, find the exported Props interface of each, and turn every prop into a structured description that the pattern registry stores. The registry feeds the validator and the code generators. This first part of the file defines the helper types and the type resolution machinery; the second part works its way through the big type mapping function; later parts handle documentation tags, default values and the public entry points.

The imports show the layers involved. The typescript package is imported as ts and gives the syntax tree and its predicate functions. SKELETON_VARIANTS and SURFACE_MODES come from the core package. REPO_ROOT, toPatternName and PLATFORM_TYPES come from the sibling config module. The scanner module supplies the ScannedFile type, and a long list of types, such as ParsedComponent, ExtractedProp and PropTypeSchema, comes from the local types module. The type-only imports are erased when the code is compiled.

propNameText turns a property name node into plain text. For an identifier or string literal it returns the text field, which has no quotes, and otherwise it falls back to getText. This matters for names like data-theme, where getText would include the quotes.

NON_SERIALIZABLE_TYPE_NAMES is a Set of browser and DOM type names such as File, Blob, DragEvent and HTMLElement, plus Error and a canvas context. A callback taking one of these cannot be turned into a bus event payload. NON_AUTHORABLE_BRAND_NAMES is a Set of runtime handle names, such as EventBus and OrbitalSchema, that an author can never write as a configuration value.

## Detecting types that cannot travel
Lines: 72-154

typeNodeIsNonSerializable is a recursive function over the syntax tree. It handles an array type by looking at its element, a parenthesized type by looking inside, a union or intersection by testing whether some member qualifies, and a type reference by testing its name. For a qualified name like React.MouseEvent it also tests the last segment. It recurses into the type arguments of Array, ReadonlyArray and Promise. The comment says it reads the syntax node directly because the main mapper would already have collapsed these names to a bare object.

mappedToPropTypeSchema converts the internal MappedType into the public PropTypeSchema. It starts with the types array and then copies each optional marker only when it is set, using a chain of if statements. Enum values are copied only when the arrays are not empty. Nested items, map values, tuple items, variants and properties are converted by recursion, with Object.fromEntries rebuilding the properties record. Some internal fields stay private on purpose, and the doc comment explains the narrow exception for the event kind and payloadFor pair.

```mermaid
flowchart LR
A[MappedType] --> B[mappedToPropTypeSchema]
B --> C[PropTypeSchema]
D[type node] --> E[typeNodeIsNonSerializable]
```

## The MappedType interface
Lines: 156-348

AliasRegistry is a type alias for a Map from an alias name to an object holding the type node, its source file and its core imports. The comment says it is filled before any parsing so that references like StackJustify can be resolved to the union of string literals they stand for.

MappedType is the central interface of the file. Its types field is a string array of kind buckets such as string or object. Every other field is optional and records something the registry needs: enumValues and numericEnumValues for literal unions, kind for semantic markers, eventField, cardinality and requiredFields for entity props, payload schemas for event props, callbackArgs, and flags such as renderCallback, nonEmittable, nonAuthorable, cyclic, dateLike, scenePos, drawableSlot, controlValue, eventPayloadBrand, jsonValueBrand and genericParam. It also has items for arrays, properties and required for objects, mapValue for typed maps, tupleItems, variants with a discriminator, payloadFor, changedBy and itemKind. Long doc comments on each field say which consumer reads it. Optional fields in an interface mean a struct can grow without breaking existing producers.

emptyMapped builds a MappedType with only the types array. taggedUnionDiscriminator takes the arms of a union and finds a field that every arm declares as one distinct string literal, so that a tagged union can be recognised. It loops over the field names of the first arm, maps each arm to its single literal or undefined, and returns the field when all tags are present and unique.

shapeRichness ranks a mapped type as 2 when it carries object properties directly or inside items, 1 when it has items only, and 0 otherwise. isRicherShape compares two such ranks, and the union code later uses it to choose the more informative arm.

```mermaid
flowchart LR
A[taggedUnionDiscriminator] --> D[union handling]
B[shapeRichness] --> C[isRicherShape]
C --> D
```

## Handler names, opaque types and import tracking
Lines: 350-572

REACT_HANDLER_TYPES is a Set of the React event handler type names, and isReactHandlerName strips an optional React. prefix before testing membership. These types are callbacks, not data. OPAQUE_DOMAIN_TYPES lists runtime structures such as SExpr, Trait and StateMachine that cannot be authored as data. KNOWN_CONCRETE_ELEMENT_TYPES is a Record with the hardcoded shape of ContentSegment, whose definition lives outside the scanned tree. ImportedSymbolSet is a type alias for a Set of strings.

CORE_SRC_ROOT is the path of the core package source. UnresolvedTypeError is a class that extends Error, with a readonly typeName and an optional prop field that callers fill in later. A custom error class lets callers tell this failure apart with instanceof.

loadSourceFile reads and parses a TypeScript file and caches the result, including a missing file, in a module level Map called importedSourceFiles. resolveModuleFile finds the file for a module specifier. It handles relative paths, the core package and its subpaths by joining onto CORE_SRC_ROOT, and falls back to ts.resolveModuleName for everything else. It tries four candidate extensions. ResolvedDecl is a union type: either a type node with its source file, or an object marker saying the name is a declared interface or class.

findLocalTypeDecl searches one file's statements for a type alias, interface or class with the given name. resolveImportedType follows a name through imports and re-exports to its declaration. It is recursive with a depth limit of twelve, and handles named imports, local export lists, and export from forms, with and without star.

collectCoreImports builds the set of local names that were imported from the core package. It is the key to how the parser recognises brands by identity, not by guessing from names. A file inside the core source tree may import them relatively, so that case is accepted as well. Special branches record only AnyPatternConfig from the patterns entry, only SExpr from the evaluator, and only DrawableNode from the drawable library path.

```mermaid
flowchart LR
A[specifier] --> B[resolveModuleFile]
B --> C[loadSourceFile]
C --> D[resolveImportedType]
D --> E[ResolvedDecl]
```

## The interface registry and entity props
Lines: 574-735

InterfaceRegistry is a Map from a name to an entry with an optional interface declaration, a members array, a source file and core imports. The doc comment explains why aliases are registered too: before, alias typed props were invisible. coreDeclKey builds a special key for a core declaration, and interfaceKey picks that key when the file imports the name from core or is the declaring core file, so a same-named declaration elsewhere cannot shadow it.

aliasObjectMembers returns the members an alias contributes: the members of a type literal, the flattened arms of an intersection, or members of a parenthesized type, otherwise an empty array. literalStrings extracts the string literals of a union.

entityRowInfo recognises an entity data prop by the single EntityRow type from core. It returns an EntityRowInfo with a cardinality of record or collection and the list of required fields. It handles readonly operators, array types, Array and ReadonlyArray references, EntityRow, EntityWith with literal arguments, intersections with object literals, and unions where collection wins. entityShapeNode finds the node that carries the entity's field shape, such as the argument of EntityWith, so the field types can be resolved later.

## Constant lookup and the HTML tag list
Lines: 737-900

extractConstArrayLiterals searches a file for a const array of string literals, unwrapping an as const assertion, and returns the strings or an empty array when any element is not a string. extractConstStringLiteral does the same for one string const. coreAssetSourceFile lazily reads the core asset.ts source into a module variable, with null meaning unreadable, so enum values for Asset fields come from the one source of truth.

intrinsicElementsReference tests whether a type name is JSX.IntrinsicElements. intrinsicElementTags resolves the react type declarations from the component's file, walks the declaration file with a local visit function that tracks whether it is inside the JSX namespace, and collects the member names, caching them in a Map. It throws if no tags are found. coreEnumValues caches the values of a named core constant, and enumMapped wraps them into a MappedType, falling back to a plain string rather than an empty enum.

literalKeySet gathers the string literal keys of the second argument of Omit or Pick. resolveInterfaceShapeDeep, which starts at the end of this part, walks an interface's heritage chain. It begins by looking up the entry and guarding against cycles with a copied set of seen names.

```mermaid
flowchart LR
A[extractConstArrayLiterals] --> B[coreEnumValues]
B --> C[enumMapped]
D[React types] --> E[intrinsicElementTags]
```

## Resolving an interface with its bases
Lines: 901-979

The rest of resolveInterfaceShapeDeep builds a properties record and a required set. A local arrow function, applyBase, merges a base shape into those with an optional filter that either keeps or drops named keys. The filter type is a union of two object shapes, and the in operator tells which one is present.

For each heritage clause it handles Omit and Pick by resolving the target interface recursively and applying the key filter, and plain extends by recursion, so a chain of several levels flattens fully. Then the interface's own members are layered on top, so own members win on a name clash. Each member is mapped with mapTypeNode, the doc tags payloadFor and changedBy are read from its comment, and a member typed T or null without a question mark becomes nullable and optional. It returns the properties and the required list.

isNullableMember checks for a union containing the null literal, because lowering to .orb drops null from object literals. eventMapKind returns an object with kind event-map when a map's value type is the event key brand, and an empty object otherwise. Its return type uses Pick of MappedType, so it may only produce the kind field.

## The start of mapTypeNode
Lines: 981-1059

mapTypeNode is the main resolver. Its parameters are the node, the source file, the alias and interface registries, the core import set, a seen set to stop recursion, and the generic defaults of the enclosing Props interface. Default parameter values, such as a new empty Set, spare callers from passing them.

It first tests for an entity prop using entityRowInfo. If so it builds a MappedType with kind entity and its cardinality, resolves the entity's field shape through a recursive call, and carries over the cyclic markers. Then it maps keyword types by comparing node.kind with ts.SyntaxKind values: string, number, boolean, void, any, undefined and null.

For an array type node it checks for an event field in the element type, maps the element, and returns an array type with items. It sets itemKind when the items are field references or text and sets kind event-list when the element interface carries an event key field.

```mermaid
flowchart LR
A[type node] --> B[entity row]
A --> C[keyword]
A --> D[array]
A --> E[union and more]
```

## Union types
Lines: 1061-1272

The union branch is the longest. It tracks a set of member kinds, string and numeric enum values, flags that say whether all members are string or numeric literals, and several special arms: the richest shaped arm, an array arm, an object arm, the event reference and event listen arms, and a count of object arms. It also tracks the one real arm when a union is just T or null, and whether an open string arm exists.

It loops over the members. A literal member contributes to the enum lists and to the member kinds. Undefined and null are skipped with continue. Any other member is mapped recursively, and its kinds, enum values, shape and special markers are merged. A member counts as shaped when it has items, a map value or non-empty properties, and isRicherShape chooses between competing arms.

After the loop it builds the result. Two or more object arms form a tagged union if they share a discriminator, returning variants, otherwise the prop is marked nonAuthorable. String and numeric enums are lifted onto the result under conditions that avoid claiming a closed set when an open string arm exists. The shape of the winning arm is copied, and the missing half is filled from the array or object arm. An event outlet arm overrides any shape. A union with a Date arm collapses to date, and a union with one real arm keeps that arm's markers.

## Readonly, keyof and the first brands
Lines: 1274-1440

After unions, the function unwraps readonly type operators by recursing, and maps keyof to string, except keyof JSX.IntrinsicElements, which becomes a string enum of HTML tag names.

For type references it computes the type name text and the interface key. A long series of if statements recognises brands by name and by checking that the name was imported from core: EventKey becomes a string with kind event, EntityFieldName becomes kind field-ref, RowFieldName reads its literal type argument into the of field, and VisibleText becomes kind text. EventEmit and EventListen produce kind event-ref and event-listen and call serializePayloadSchema for the type argument. SExpr, OrbitalSchema, TraitDescription, Expression and AnyPatternConfig become sexpr. A React handler name becomes a function with kind callback. Date becomes date, ReactNode becomes node, React.FC becomes nonAuthorable, and Map, Set and their weak forms become nonAuthorable objects.

Record is handled next. When the value type is known it builds a mapValue, adds a key enum when the key is a literal union, and tags event maps. An unknown or any value leaves a plain object.

## Core brands and built in generics
Lines: 1440-1740

This stretch continues the type reference ladder. The names in NON_AUTHORABLE_BRAND_NAMES become nonAuthorable objects. LucideIcon becomes icon, AssetUrl becomes asset, and GpuBuffer becomes its own sealed type name. Asset is expanded explicitly into an object with url, role, category, animations, style, dimension, aspect, atlas, sprite, name and thumbnailUrl, with enum values read from the core constants and required url, role and category. ScenePos becomes an x, y, z object with the scenePos flag, and DrawableNode becomes an object with drawableSlot. ElementType and ComponentType become component, and CSSProperties becomes a map from string to string.

Array and ReadonlyArray references mirror the array type case. Readonly, Required and Partial are unwrapped to their argument, while Omit and Pick degrade to a plain object. A same-file alias wins over the cross-file registry, which follows normal TypeScript scoping. Otherwise a registered alias is resolved with the alias's own source file and core imports, and a registered interface is resolved by resolveInterfaceShapeDeep into properties and required. A reference back to an interface being resolved returns an object marked cyclic with its type name.

Then come the remaining core brands: FieldValue and ControlValue, EventPayload, JsonObject and ToolArgs as a map, JsonValue, SkeletonSpec and its variants, and SurfaceMode with values from core constants. OPAQUE_DOMAIN_TYPES become nonAuthorable. A bound generic parameter resolves through genericDefaults, and an unbound short uppercase name becomes an object marked genericParam. Finally an imported type is resolved through resolveImportedType, PLATFORM_TYPES is consulted, and otherwise the function throws UnresolvedTypeError, so an unknown type stops the sync rather than being guessed.

```mermaid
flowchart LR
A[type reference] --> B[core brands]
A --> C[built in generics]
A --> D[alias or interface]
A --> E[imported type]
E --> F[UnresolvedTypeError]
```

## Function types
Lines: 1740-1800

A function type node is handled after the type references. The code loops over the parameters, records each name, tests the parameter's type with typeNodeIsNonSerializable to set nonEmittable, maps the type, and builds an ExtractedCallbackArg. When the argument has properties, items or a map value, its schema is stored with mappedToPropTypeSchema, so an array argument keeps its element type.

A function whose return type is not void is a render or compute callback. Such a function gets renderCallback true and nonAuthorable true and no kind. Only a function returning void gets kind callback. The result sets undefined for the flags that do not apply, which the registry writer drops when it serialises. The function continues with intersection types in the next part.

## Intersections, tuples and indexed access
Lines: 1801-1864

An intersection type merges the properties of every member, with later arms winning on a key clash, and merges their required lists. If no arm has properties it returns a plain object. A parenthesized type recurses into the inner type.

A tuple type takes its slot types, unwrapping named tuple members. An empty tuple is a plain array. Otherwise the slots are mapped, their kind sets are merged into the items type, and a tuple with two or more slots also carries tupleItems with each slot's schema. The code comment notes that a tuple of render nodes merges to the node type.

An indexed access type of the form typeof CONST index number is resolved by finding the const array in the same file with extractConstArrayLiterals, returning a string enum of its values. The code unwraps a parenthesized object type first, since the syntax tree wraps the type query.

## Object literals, literal types and typeof
Lines: 1866-1934

An inline object type literal first checks for an index signature without property members. That is a dynamic key map, so it returns an object with a mapValue, exactly like Record. Otherwise it loops over property signatures, maps each, marks nullable required members, collects required names and counts properties. With any properties it returns an object with properties and required, and otherwise a plain object.

A bare literal type is a vocabulary of one: a string literal becomes a string with one enum value, a numeric literal becomes a number with one numeric enum value, and true or false becomes boolean. A typeof query on a module level string constant yields a string with that single value. Anything not matched returns unknown. This ends mapTypeNode.

```mermaid
flowchart LR
A[intersection] --> Z[MappedType]
B[tuple] --> Z
C[object literal] --> Z
D[literal type] --> Z
```

## Event payload schemas
Lines: 1936-2119

serializePayloadSchema turns the type argument P of EventEmit or EventListen into a flat list of ExtractedPayloadField entries. The long doc comment lists three sources: an inline object type, a reference to a known interface, and Record of string to never, which means an empty payload and gives an empty list.

It handles a type literal by calling collectFields, a type reference by looking up the interface registry or the alias registry, a parenthesized type by recursion, and an intersection by merging the named fields of each arm, with the first writer of a name winning. For an intersection with several shape-carrying arms it marks all fields optional, because TypeScript says and but the code base uses it as or for polymorphic events. Anything else returns a single placeholder field named _payload of type object, so the validator still knows it is an object payload.

collectFields walks object type members, skips non property members, and builds a field with name, type from the first kind, required from the absence of a question mark, and optional extras. The extras are the event kind, the payloadFor tag, enum values, and a structured schema when the field has items, properties, a map value or one of the brand flags. The spread of an object inside a conditional keeps absent keys out of the output.

## Finding the event key field
Lines: 2121-2255

findEventFieldInInterfaceRef decides whether an array's element type is an interface with exactly one field typed EventKey. This is how a prop like itemActions is tagged event-list. It first unwraps single argument homomorphic wrappers with unwrapHomomorphicWrapper, handles inline type literals directly, and looks up named references through the interface registry.

reportAmbiguousEventField records and prints a warning, once per place, when more than one EventKey member exists, and the prop is left untagged. The module level Map ambiguousEventFields stores them, and the exported takeAmbiguousEventFields returns a copy and clears the map. Taking a snapshot and clearing is a simple way to expose a collected report without sharing mutable state.

findEventFieldInMembers returns nothing unless the file imports EventKey from core, then collects the names of members whose unwrapped type is the reference EventKey, and calls the ambiguity callback when more than one is found. unwrapOptional strips undefined and null from a union so that an optional event key is still recognised. The comment insists on type driven detection, never on member names.

```mermaid
flowchart LR
A[array element type] --> B[unwrap wrapper]
B --> C[find members]
C --> D[one EventKey]
C --> E[ambiguous warning]
```

## Building the registries
Lines: 2257-2400

buildInterfaceRegistry scans the list of scanned files once. For each it reads the text in a try block, skipping unreadable files, creates a source file as TSX, and collects core imports. For each statement it registers an interface declaration or an alias that names an object shape. A file with onlyExports admits only the named declarations, and those are also filed under the core key. The first writer wins on a name collision, and a verbose flag logs the collision.

findLocalTypeAlias finds an alias in one file. buildAliasRegistry scans the files for exported type aliases only. The comment explains why: a non exported local alias would otherwise shadow an exported interface of the same name, because aliases are checked before interfaces. Each registry entry keeps the alias's own source file and core imports for later resolution.

## Documentation comment helpers
Lines: 2402-2560

A group of small functions reads JSDoc comments. getJSDocDescription gets the leading comment ranges before a node with ts.getLeadingCommentRanges, takes the first block that starts with a double star, removes the comment markers, drops lines that begin with at, and joins the rest. getJSDocCapabilities reads the capabilities tag and joins continuation lines until the next tag or a blank line. getJSDocSingleTag builds a regular expression from the tag name to read a one line tag, and hasJSDocFlagTag tests for a bare flag tag.

parseMinWidth accepts only a positive whole number, warning and ignoring otherwise. parseFieldsContract narrows a raw string to the union form or display, again warning on other text. getPropJSDoc returns the description for a property, accepting a double slash comment too and dropping tag lines. Warning and ignoring is the pattern for bad tag values: the sync run continues but the author is told.

## Property tags
Lines: 2562-2686

isPropTier is a type guard function, with a predicate return type, that narrows a string to the PropTier union. isExtractedDefaultValue is a recursive type guard for JSON like values, and exampleValueOf parses an example tag as JSON when it can and keeps the text otherwise, inside a try and catch.

getPropJSDocTags reads many tags from a property's comment into one object whose type is written out twice, once as the return type and once for the local variable. It reads synonyms, tier, offByDefault, notification, example, default, payloadFor, changedBy, entityRow and payloadTypeWhen. Each is matched line by line with a regular expression. The default tag goes through defaultTagValue, which parses a literal. changedBy is repeatable and drops duplicates. payloadTypeWhen has a pattern with a field, a knob, a literal and a type, and pushes entries onto a list created with the nullish assignment operator. The comments explain that these tags exist because the TypeScript types cannot say what the tag says, and that name guessing is not allowed.

```mermaid
flowchart LR
A[comment ranges] --> B[strip markers]
B --> C[match tag lines]
C --> D[tag object]
```

## Events found in comments and code
Lines: 2688-2808

extractEventsFromJSDoc looks at the file's block comments, including leading comments of every statement, that contain Event Contract or Emits. It uses a global regular expression with exec in a while loop to find lines of the form Emits colon UI:NAME, an optional word in parentheses and a description. Each match becomes an ExtractedEvent with the UI prefix removed, the trigger action, an object payload and an optional flag.

extractEventsFromCode walks the whole syntax tree with a recursive visit function using ts.forEachChild. It looks for calls of a member named emit. A string literal first argument starting with UI colon is recorded. A template expression whose head is UI colon with one span that is a property access on a known constants object, EntityDisplayEvents, is resolved through the knownConstants table. A seen Set prevents duplicates, and dynamic events are skipped.

## Reading defaults
Lines: 2810-2953

defaultTagValue parses the text of a default tag by wrapping it in parentheses and creating a throwaway source file, then reading the one expression. literalExpressionToValue converts a syntax node to a JSON like value, returning undefined for anything it cannot represent. It handles strings, numbers, templates without substitutions, true, false, null, signed numbers, arrays, which can contain holes as null, and objects with plain property assignments and identifier or string keys. Returning undefined, as opposed to null, lets callers tell a missing default from a default of null.

collectBindingPatternDefaults loops over the elements of an object destructuring pattern and records the literal default of each plain, non renamed element into a Map, if the name is not already present. extractDefaultsForProps visits every arrow function, function expression and function declaration, takes a first parameter that is an object binding pattern, and harvests defaults only when its names overlap with the known prop names. This works for plain functions, forwardRef wrappers and typed arrow components without special casing each form.

```mermaid
flowchart LR
A[function node] --> B[first parameter pattern]
B --> C[overlap with props]
C --> D[collect defaults]
```

## Rich decoders and mapping one prop
Lines: 2955-3093

RICH_PROP_DECODERS is an exported readonly Record from a declared type text to a decoder name and the package that provides it, for four rich prop types. richPropDecoder takes the type node, splits a union into members, drops null and undefined, notes whether a string member is present, requires exactly one remaining member, and looks up its text with whitespace normalised. It returns a PropDecoder, adding acceptsString when a string arm exists.

mapPropertySignatureToProp maps one property signature to an ExtractedProp. It reads the name, calls mapTypeNode in a try block, and attaches the property name to an UnresolvedTypeError before rethrowing. Then it builds the extracted record from the description, required flag, tags and the mapped type, copying each optional field only when set. Two steps post process the payload schema: the entityRow tag retypes the named field to @entity, and each payloadTypeWhen entry is attached to its named field, with a warning when the field does not exist.

## Heritage and resolving base interfaces
Lines: 3095-3240

interfaceForwardsA11y checks whether an interface, or the target of an Omit base, extends A11yProps, recursively. resolveOmitHeritageProps handles an extends Omit of a local interface: it finds the target in the same file or in the interface registry, collects the omitted key literals into a Set, maps each property signature of the target and returns those not omitted, or null when the target is not resolvable.

resolvePlainHeritageProps handles a plain base interface. It guards against cycles with a readonly seen set that grows by copying with the add method, finds the declaration, merges the props of its own heritage clauses into a Map keyed by prop name, using the Omit resolver or recursing, and then lays the base's own members on top. Using a Map keyed by name makes later declarations override earlier ones.

## parseComponent
Lines: 3242-3364

parseComponent is the exported function that parses one scanned file. It reads the file and creates a TSX source file. It then picks the Props interface. In secondary component mode, signalled by an override name, it finds the exported interface of that name. Otherwise it prefers the exported interface named after the file, as in StepFlowProps for StepFlow.tsx, and falls back to the first exported interface ending in Props. The comment explains that taking the first one once produced a phantom pattern. For the chosen interface it reads the description, the capabilities, and the fieldsContract, minWidth and accessibleName tags. It returns null when no Props interface exists.

It then collects core imports and builds genericDefaults from the interface's type parameters, preferring a constraint over a default. It reads the layoutOnly flag, derives the component name by removing Props from the interface name, and falls back to the first statement's comments for any missing description or tag.

```mermaid
flowchart LR
A[scanned file] --> B[choose Props interface]
B --> C[read tags]
C --> D[collect props]
D --> E[ParsedComponent]
```

## Base props, own props, defaults and events
Lines: 3366-3564

KNOWN_BASE_PROPS is a Record of hardcoded prop lists for four base interfaces: DisplayStateProps, TemplateProps, DataDndProps and DrawableBase. A comment warns that the table shadows a types file elsewhere and must be kept in sync. Each entry is an ExtractedProp literal with a name, types, description and required flag, some with nested properties.

The function then walks the heritage clauses of the Props interface. An Omit base is resolved by resolveOmitHeritageProps. A11yProps is skipped, since the writer expands it later. A known base injects its props, with TemplateProps getting its entity prop shape from the type argument. Any other base is resolved by resolvePlainHeritageProps. Next, the interface's own members are mapped and replace inherited props of the same name.

Defaults are lifted from the component's destructuring, and the events from comments and code are merged into a Map where comment events win. The family and dimension are derived from the file path. The accessibleName tag is split on whitespace and commas, the two aria names are dropped, and each remaining name must be a declared prop or an Error is thrown. The return value is a ParsedComponent built with conditional spreads, so optional fields such as capabilities, layoutOnly and forwardsA11y only appear when set.

## Family and dimension
Lines: 3566-3619

deriveComponentFamily takes the path segment after the components folder. If it is game, avl, learning or core, that is the family. Otherwise it falls back to readStorybookFamily, which reads the sibling stories file, matches the first segment of its title with a regular expression, and returns game, avl or learning when it matches, otherwise core. Missing files return core through a catch. deriveComponentDimension returns 2d or 3d for a game component laid out as game, dimension, tier, and undefined otherwise.

## Parsing every component
Lines: 3621-3729

collectExportedPropsInterfaceNames reads a file's text and uses a global regular expression to list the exported interface names that end in Props, without a full parse. It is used to discover secondary components in files like Stack.tsx.

parseAllComponents is the public entry point. It builds the alias and interface registries from the broader registry file list, then loops over the files. Each file is parsed with parseComponent, inside a try block. When a set of public exports is given, additional Props interfaces in the same file whose derived name is publicly exported are parsed as secondary components. Errors of the UnresolvedTypeError class are collected into a refusals list, while other errors print a warning and the loop continues. At the end, if any refusals exist, the function throws one Error listing them all, so the run fails loudly instead of writing a partial registry.

The rest of the tool uses this file as follows. index.ts calls parseAllComponents with the scan results, and the tests in the same folder call parseComponent directly. The writer module, defined elsewhere, turns the ParsedComponent values into registry entries using toPatternEntry.

```mermaid
sequenceDiagram
participant I as index
participant P as parseAllComponents
participant C as parseComponent
I->>P: files and public exports
P->>C: each file
C->>P: ParsedComponent
P->>I: results or refusal error
```
