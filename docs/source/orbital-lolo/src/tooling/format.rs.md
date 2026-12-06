## What this file is for
Lines: 1-27

This file is the pretty-printer for the lolo surface language. It takes an already parsed Program from the crate's ast module and writes it back out as canonical, consistently indented lolo text. It sits in the tooling folder of the orbital-lolo crate and is the inverse of the parser: parse a file, format the tree, and you get the same program in one agreed layout.

Comments are the hard part of any formatter, because a syntax tree usually throws them away. Here the lexer keeps them as trivia on the Program, and the formatter puts them back in front of the node that follows them, matching by source line.

The first lines are a module doc comment, a use list pulling the grant kinds from orbital_core_base::os_grants, the SExpression type from orbital_core_base::schema, a standard HashMap, and the long list of AST types from the crate. The first public function, format_program, builds a Formatter from a clone of the comment list, runs fmt_program, and returns the finished string. Taking the program by shared reference and cloning only the comments is a small example of borrowing: the caller keeps its tree.

```mermaid
flowchart LR
A[format_program] --> B[Formatter]
B --> C[fmt_program]
C --> D[Output string]
```

## Single nodes and the Formatter struct
Lines: 28-147

theme_maps_empty is a plain helper that checks that every one of twelve token maps is empty. After it comes the public enum Node with a lifetime parameter. Each variant holds a shared reference to one kind of AST node, such as Orbital, Trait, State or Page. An enum with a lifetime lets one function accept many borrowed node kinds without copying them.

format_node matches on the Node and calls the matching fmt method on a fresh Formatter with no comments, then trims the result. format_node_with_transition_lines does the same for traits, states and transitions only, and any other node falls back to format_node through a match arm that binds the value as other and returns early. It uses std::mem::take to move the recorded transition ranges out of the formatter, then turns byte offsets into one-based line numbers with a closure that counts newline characters.

ModifierEntry is a type alias for a tuple of a string slice and a boxed closure. Box of dyn Fn lets a list hold closures that each write a different value, and the lifetime on the alias ties them to the data they borrow.

The Formatter struct holds the indent depth, the output String, the comment list with a cursor, a map of inline traits, the transition ranges, a stack of lexical binding scopes, a measuring flag and a trailing counter. EXPRESSION_WIDTH is a const of 100. The impl block starts with new, which sets every field to its empty value.

## Comments, indentation and the program layout
Lines: 148-433

is_lexically_bound checks the binding scope stack so a bare name that a let or fn already binds is printed quoted, which keeps the output readable by the parser. quasiquote_template rebuilds the authored template of a quasiquote call. It decodes the body, then a nested function named restore walks the tree and puts each unquote marker back with its original hole expression. A nested function is a way to scope a recursive helper to one place.

emit_comments_before prints every pending comment whose line is lower than a given line, each on its own line at the current indent, and advances next_comment. This is the whole comment strategy. The small helpers finish, write_indent, indent, dedent and write_newline manage the output buffer; finish takes self by value, so the formatter is consumed when it hands back the string.

fmt_program prints the app header, then type aliases, file level uses, and orbitals, adding blank lines between groups, and flushes remaining comments with u32::MAX as the line. fmt_app_header returns early for an empty name, then builds a Vec of ModifierEntry values for version, description, theme, themes, locales, formatLocale, egress, inbound, the grant entries, deployment, store, public and the site fields. Each entry is a move closure that captures a reference. Only after collecting them does it call fmt_modifier_bracket, so the entries print one per line with commas. A config block follows when the app declares one.

```mermaid
flowchart LR
A[fmt_program] --> B[fmt_app_header]
A --> C[fmt_type_alias]
A --> D[fmt_use_decl]
A --> E[fmt_orbital]
B --> F[fmt_modifier_bracket]
```

## Operating system grants
Lines: 434-706

grant_entries turns an OsGrants value into modifier entries in the contract's order: fs, exec, net, env, stdio, sys, desktop, credentials, dev, mem, gpu, kernel, ffi and kv. An empty family writes nothing. The function has two inner functions. names takes a slice of Copy kinds and a function pointer that returns a static string, and joins the names with commas; the bound T: Copy is what allows the kinds to be copied out of the slice. strings prints a list of quoted strings.

Most families repeat one pattern: open a brace, loop over the grants with an index so a comma goes before every item but the first, quote the target, then print the kinds in brackets. The fs, exec and net families also have an anchored list, so they print both the literal entries and the entries that start from a named anchor. For net, a nested function called part matches on NetPart: an anchor prints its label, a literal that parses as a u16 in a port position prints as a bare number, and any other literal prints quoted. The match guard with if is how Rust adds a condition to a pattern arm.

The ffi family groups grants by library, keeping first-seen order with a Vec and contains, then prints each library with its symbol and signature pairs. The kv family prints a store and its modes. The function returns the Vec, whose closures borrow from the grants argument, which is why the return type names an anonymous lifetime.

## Modifier brackets, themes and type aliases
Lines: 707-900

fmt_theme_decl prints the keyword theme and then the value for either variant of ThemeDecl. fmt_modifier_bracket is the shared writer for the app header and for multi-entry pages: it returns at once for an empty list, otherwise it prints an opening bracket, then each key and the value closure, with a comma after every entry except the last. The loop calls value(self), passing the formatter back into the stored closure, which works because the closure takes a mutable reference as its parameter.

fmt_theme_value prints either a quoted registry key or an inline block holding name, displayName, tokens and variants. fmt_theme_token_maps prints the twelve categories from a fixed array of name and slice pairs, skipping empty ones and quoting every value. An array literal with an explicit type keeps the print order stable.

fmt_type_alias prints the keyword type, the name, an optional type parameter with an optional kind in parentheses, and then an equals sign and the body. fmt_type_body matches the TypeBody enum. The arms in this range are Enum, joined with a bar, Struct, printed as a braced list of name, type and a bang for required fields through shape_field_name, and Alias. The Entity arm begins at the very end of this range.

## Type bodies and type expressions
Lines: 901-1225

The rest of fmt_type_body handles the remaining TypeBody variants. Entity prints the persistence tag and a braced field list. Trait prints an optional upstream name and a linked entity after an arrow. Page prints a path and trait types. Orbital prints a braced block with entity, traits and page lines, and Event prints a payload type, an optional scope and an optional quoted description. Composition joins parts with an ampersand by calling fmt_type_body again on each part, which is plain recursion over an enum.

fmt_grouped_type_expr wraps a union, or a field reference that has a value, in parentheses, because those forms need grouping where only one atom is allowed.

fmt_type_expr is a large match on TypeExpr. It covers payload and entity sigils, field references, primitives, string literals, arrays, tuples, maps, objects, open objects with a spread entry, unions, optionals, relation forms with star or plus suffixes, and a list of keyword types such as trait, orbital, slot and secret. The Match arm prints a table of patterns padded to equal width, using chars().count() to measure and a loop to push spaces. Matching on an enum that holds boxed children, and dereferencing with double stars, is the main idea here.

```mermaid
flowchart LR
A[fmt_type_alias] --> B[fmt_type_body]
B --> C[fmt_type_expr]
C --> D[fmt_grouped_type_expr]
B --> E[fmt_entity_field]
```

## Persistence tags and entity fields
Lines: 1226-1312

fmt_persistence_tag builds a Vec of tag strings from an optional Persistence, an optional collection name, an optional store driver and a slice of named boolean flags. A match on a tuple of two Options picks persistent with a collection, plain persistent, or runtime. The flags are filtered and mapped with iterator adapters, and the tags are joined inside brackets only when there is at least one.

fmt_entity_field prints a field as name, a colon, the type, a bang if required, and a question mark if nullable and not already optional. Then it prints each annotation that is set: key, unique, intrinsic, description, synonyms, mock, derived, update, display, and finally a default after an equals sign. The update match has two arms, a policy expression or a server waiver with a quoted reason. Each annotation is an if let on an Option, so absent values cost nothing.

## Printing an orbital
Lines: 1313-1460

fmt_orbital first rebuilds the inline_traits map from the traits flagged is_inline_synthetic, using iterator filter, map and collect into a HashMap. This lets later code print the original at-sign parenthesis sugar and hide the desugared declarations.

It writes the keyword orbital, the name, the grant bracket, and a type annotation. If the orbital is a reference to another orbital it prints an equals sign, the reference, and a body from fmt_orbital_ref_body, and returns early. Otherwise it prints a brace and loops in a fixed order: uses, expects, type aliases, entities (the main one chained with the extra ones using iterator chain), traits, pages, theme, config and free body expressions. A boolean named first controls the blank line between blocks. Each block calls emit_comments_before with the node's span line so that comments land in the right place.

## The body of an orbital reference
Lines: 1461-1800

fmt_orbital_ref_body prints the override blocks that a reference declaration may carry, in grammar order, each only when populated: entity rebind with its tags, expects, entities remap, fields remap, extend, retype, mock, listens, roles, pages with their mount tails and page modifiers, omit, only, config, events, and traits. A flag named wrote_any decides when a blank line goes between blocks.

Most blocks follow one shape: print a keyword and an opening brace, indent, print one entry per line, dedent and close. The code repeats this shape instead of using a helper, so the function is long but easy to follow. The pages block finds a mount for each page with an iterator find over a tuple list, and prints modifiers through head_modifier_sources. The omit block uses the debug format specifier with a question mark to print route names that start with a slash as quoted strings. The traits block starts here and continues into the next section.

## Trait overrides, uses and expects
Lines: 1801-2017

The end of the traits block builds a TraitRefData from the override's body by cloning its events, fields, config and emitsScope, then reuses fmt_trait_ref_overrides to print them. The listens are printed separately because they live on the body, not on TraitRefData. After the loop, sibling trait declarations print as an inline orbital's own traits would, skipping synthetic ones.

fmt_use_decl prints uses, an optional lazy word, the alias, from, and a quoted path, and an optional config block of override entries. fmt_expects_decl matches on ExpectsKind: Identity and Entity print entity forms with tags such as persistent, runtime, shared, browser and self, and a shape. Event, Page, State, Transition and Config print their own one-line or braced forms; State has two arms that differ by whether holds is None or Some, an example of matching on a nested Option inside a variant.

## Shapes, access directives and entities
Lines: 2018-2204

fmt_expects_shape returns early when there is no shape, no access and no invariants. Otherwise it prints a braced block with access directives, fields and invariant lines.

fmt_access_directives loops over the four operations read, create, update and delete. For each it first prints any waivers that match, either a server waiver that stands beside a policy or a none waiver when the policy is absent, quoting the reason with escaped quotes. Then it prints the policy expression itself. The point is a lossless round trip.

fmt_instance_block prints an instances list, optionally for one locale, one row per line with commas between rows through fmt_sexpr_object. fmt_entity prints the entity name, annotation and persistence tag with shared, identity and browser flags, then, when something needs to be printed, the access directives, indexes with optional orderBy and nearest settings, fields, invariants and instance blocks, in that order.

```mermaid
flowchart LR
A[fmt_entity] --> B[fmt_access_directives]
A --> C[fmt_entity_field]
A --> D[fmt_instance_block]
E[fmt_expects_shape] --> B
E --> C
```

## Traits
Lines: 2205-2412

fmt_trait prints a trait header with type parameters and their defaults, then branches. For a reference trait it prints an equals sign, the referenced name, a linked entity and header words, then the override body from fmt_trait_ref_overrides plus a listens block. Otherwise it prints a full trait: a linked entity that may be rebindable, header words, description and synonyms annotations, the initial state, the states, and then emits, listens, ticks and config blocks.

The code decides whether a blank line is needed before each block by testing whether any earlier block was present, with long boolean conditions. Each block opens a brace, indents, prints one item per line through its fmt method, dedents and closes. Self is taken by mutable reference throughout, so the one output buffer is shared by every call.

```mermaid
flowchart LR
A[fmt_trait] --> B[fmt_state]
A --> C[fmt_emit]
A --> D[fmt_listen]
A --> E[fmt_tick]
A --> F[fmt_config_field]
```

## Overrides, states, transitions, emits and listens
Lines: 2413-2700

fmt_trait_ref_overrides prints an optional name, an events block, a fields block, a config block of override entries and an emitsScope line, adding a blank line between blocks that follow another.

fmt_state prints the name, an optional time bound through fmt_duration, and a braced body with holds and transitions. fmt_transition records the output byte range around fmt_transition_body, which is how format_node_with_transition_lines later finds line numbers. The body prints the event, an arrow, the target, a guard after when, ensures lines, and either a term match or the effects, one per line.

fmt_term_match prints a match over a sigil with one arm per pattern, each followed by an arrow and its effects. fmt_emit and fmt_listen print events with an optional scope or trigger, a per key, a guard, a payload mapping, and the inbound, input and external forms. fmt_event_annotation writes a trailing annotation on its own indented line. The listen printer shows several if let and else branches that depend on the combination of triggers, inbound and input.

## Ticks, config fields, pages and annotations
Lines: 2701-2989

fmt_tick prints the name, then a match on TickInterval: a duration after every, a quoted cron string after every, or an at expression. It then prints an in list, the background and visible words, a guard and the effects.

fmt_config_override_entry decides between plain wiring, written as a key and a value, and a full declaration. It tests that the type is the primitive unknown with no label, description, synonyms or tier, using matches! with a guard. fmt_config_field prints name, type, a bang, a default and annotation lines for label, description, synonyms and tier. fmt_event_payload prints a braced list of fields, with a spread form for names that spread.

fmt_page prints the page keyword and then either a protocol word with an optional address object or a quoted path. It prints type annotation, as, reference and traits, filtering out inline synthetic traits. It collects options into a Vec of strings, including view, entity, initial, notFound and the head modifiers, and prints a bracket on one line or on several lines when any head modifier is set. Icon, label and roles print on their own lines. fmt_type_annotation and fmt_event_scope are small prints for a double colon annotation and the internal or external scope.

## S-expressions and sigils
Lines: 2990-3205

The section header comment marks the start of expression printing. fmt_sexpr calls fmt_sexpr_inner, which matches on the five SExpression shapes: Null, Bool, Number, String, Array and Object. A number with no fractional part prints without decimals through the format specifier with zero precision.

fmt_binder prints a name a form binds as written. fmt_sexpr_string handles several special spellings before falling back to quoting. A string with the prefix trait dot that names an inline trait is printed as the at-sign sugar. The payload sigil prints as a question mark, and a bare sigil or bare atom prints unquoted unless a lexical binding shadows it. Anything else is quoted so that it reads back the same.

fmt_inline_trait_ref and fmt_inline_trait_ref_body print the at-sign parenthesis form. The body decides between a multi-line layout, needed for listens, emitsScope or annotated config, and a compact one-line form for config only. The expect call there documents an invariant that an inline synthetic trait always carries a reference.

## JSX render trees
Lines: 3206-3512

Render trees are printed as JSX. fmt_render_pattern first asks is_jsx_renderable, and if the subtree cannot be written as JSX without changing the lowered program, it prints plain object syntax instead. Otherwise it matches: an object becomes a pattern element, a trait embed becomes either an inline trait element or a plain trait element, and an array prints one child per line.

is_jsx_renderable and is_jsx_child encode the rules. A pattern needs a static lowercase type name and array children, and an inline trait may carry only listens that have triggers and array children. fmt_jsx_pattern turns the type into a tag with pascal_case, sorts the other keys into attributes, and prints children nested, with a special case that keeps an explicit empty children array. Sorting the keys makes the output deterministic.

fmt_jsx_inline_trait prints a hoisted inline trait as an element with linkedEntity, attributes taken from config, and a listens attribute with quoted keys. fmt_jsx_attr prints a bare key for true and key equals a brace value otherwise, picking quoting by the same rule used elsewhere.

## Breaking long expressions
Lines: 3513-3600

fmt_sexpr_array prints an array on one line when it ends before column 100, and otherwise breaks it by kind. The trick is a two pass approach: set the measuring flag, print the flat form, measure the column and width, and if it does not fit, truncate the output back to the start and print the broken form. The flag makes nested forms print on one line during measurement, so the measuring pass cannot recurse into breaking.

fmt_match_arm prints a pattern and value pair in parentheses. fmt_child takes a closure with impl FnOnce and sets the trailing counter, so that a last child accounts for the closing parentheses that follow it when the width is measured. Passing a one-shot closure that gets the formatter back as an argument is how it avoids borrowing self twice. The start of fmt_sexpr_array_broken is at the end of this range.

```mermaid
stateDiagram-v2
[*] --> Measuring
Measuring --> Fits : width within 100
Measuring --> Broken : too wide
Fits --> [*]
Broken --> [*]
```

## Broken forms and flat arrays
Lines: 3601-3923

fmt_sexpr_array_broken returns a bool: false means the kind has no broken layout and the caller prints it flat. A match on the head string sends render-ui, quote and quasiquote to false, and let, fn and match to their own layouts. A call puts each operand on its own line under the head, and operator symbols print without quotes.

fmt_list_broken prints a literal list in brackets, one item per line, after stripping the list marker with a function from orbital_core_eval::lower. fmt_let_broken checks that each binding is plain, then prints each binding on its own line and the body below, pushing a binding scope and recording each name as it goes. fmt_lambda_broken splits the parameters from the body with split_at and pushes the parameter names as a scope while the body prints.

fmt_sexpr_array_flat is the single line printer. It handles empty arrays, render-ui with a JSX pattern, quote and quasiquote forms, match, let and fn with scopes, then falls back to either a parenthesized call or a bracketed list.

## Objects and values
Lines: 3924-4027

write_object_key prints a key bare when it starts with a letter or underscore and holds only letters, digits, underscore or dash and is not true, false or null; otherwise it quotes it so that it reads back as a key.

fmt_sexpr_object returns braces for an empty map, collects and sorts the keys for a deterministic order, and prints on one line only when all values are simple and there are at most two keys. Otherwise it prints each key on its own line. The map is an SObject from the core base crate, and its keys are shared strings, so the code sorts references to them.

fmt_object_value prints children arrays and trait values as render elements, and anything else through fmt_sexpr_inner. fmt_render_children_array prints a children list one element per line. write_quoted_string delegates to quote_lolo. The impl block ends here.

## Free helper functions
Lines: 4028-4330

The helpers after the impl block are free functions, so they can be used without a formatter. render_match_pattern renders one MatchPattern: a string is quoted with escapes, a word, bool or int is bare, and a wildcard is an underscore. It is a free function so that fmt_type_expr can measure widths before writing anything.

is_bare_sigil checks that a sigil is a clean dotted path. is_bare_atom rejects empty strings, reserved words such as true, false, null, now and state, and names that do not start with a letter or underscore. is_call_array decides whether an array is printed as a call by testing its head against reserved words, operator symbols and the recognized heads from the evaluator crate. is_unrestorable_list_marker and is_operator_symbol are two related checks. pascal_case and is_static_pattern_type convert and check pattern names for JSX tags, using iterator map and collect into a String.

fmt_duration picks the largest unit among days, hours, minutes, seconds and milliseconds that divides evenly. trait_header_words and override_header_words match on the TraitDispatch option to write client, optimistic or server. head_modifier_sources builds the key and value strings for page modifiers in canonical order, and page_meta_source prints a literal or an i18n message. shape_field_name tokenizes a name with the lexer and prints it bare only when it reads back as one identifier. push_plain_char and quote_lolo write escapes, printing control characters as hex in braces.

## Selecting constructs by path
Lines: 4331-4483

format_path is the public function that returns the formatted text of every construct a path names. A path is made of dot separated segments such as orbitals[0].traits[2], with a star meaning every index. The function defines two private enums inside its own body, At and NodeRef, both Copy and Clone with a lifetime. At says whether the cursor is on the program or on a node, and NodeRef mirrors the Node enum.

pick is a generic inner function. It takes a slice, an optional index, the segment text for error messages and a closure that wraps an item into a NodeRef. Its generic parameter T and the lifetime a let it work for orbitals, traits, fields and everything else. It returns a Result with a String error that reports the index and how many items are present.

The main loop splits each segment into a field and an index, parsing the inner text, and walks the cursor list. A big match on the tuple of the current position, the field and the index picks the right child list. An unknown combination returns an error built by a closure named unknown. At the end the cursor is mapped through format_node, dropping the program itself.

```mermaid
flowchart LR
A[Path text] --> B[Split segments]
B --> C[Walk cursor]
C --> D[pick]
C --> E[format_node]
```

## Tests and how the crate uses the file
Lines: 4484-4570

The test module path_tests exercises format_path against one small program written as a raw string. A helper parses it with crate::parse_str. The tests check that a path picks a single trait, that a star formats every transition in order, that the entity and its fields are reachable, that an out of range index is refused with the count in the message, that a missing field or a path with no index is an error, and that the whole program format is not changed by paths.

The rest of the crate calls format_program for its format command and tooling, format_node and format_path for the language reference examples and for node queries, and format_node_with_transition_lines where line numbers of transitions are needed. The parser and the lexer are used the other way round: the formatter relies on them for names such as tokenize and kebab_case, and its output has to parse back into the same program.
