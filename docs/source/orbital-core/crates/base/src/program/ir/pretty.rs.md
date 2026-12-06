## What this file is for
Lines: 1-14
This file is the pretty printer for OIR structures, a human-readable text form of a module, an entity, a trait, a page or an expression. It is the front of a small group: the printing of declarations, expressions and effects is in the submodules decls, exprs and effect_writer, declared at the end. This file holds the configuration, the printer struct and its entry points.

It imports std fmt Write, a trait with the write and writeln macros for strings, and many OIR types from the effects, expr and types modules.

## Configuration
Lines: 16-38
PrettyConfig is a struct with the indent string, two flags for descriptions and metadata, and an optional maximum item count. It derives Debug and Clone. The Default trait is implemented by hand because the defaults are not all zero values: the indent is two spaces, descriptions are shown, metadata is hidden and there is no maximum. Implementing Default lets callers write PrettyConfig default or use struct update syntax.

## The printer
Lines: 40-111
PrettyPrinter owns its configuration, an output String and a depth counter. The constructors new and with_config start with an empty output. The print methods print_module, print_entity, print_trait, print_page and print_expr take self by value, with the mut keyword, call the matching write method defined in the submodules, and return the output. Taking self by value means a printer is used once and then consumed, which hands the output String to the caller with no copy.

The private helpers are indent, which repeats the indent string depth times, writeln, which writes an indented line with the writeln macro, and write, which writes without indentation. Writing to a String cannot fail, so the Result is unwrapped. A second Default impl for PrettyPrinter calls new. This pair of impls shows the idiom that a type with a no-argument new should also implement Default.

```mermaid
flowchart LR
A[PrettyConfig] --> B[PrettyPrinter]
B --> C[print_module]
B --> D[print_expr]
C --> E[decls]
D --> F[exprs]
```

## Free functions and submodules
Lines: 113-134
Four free functions wrap the printer for the common cases: pretty_print for a module, pretty_print_with_config, and pretty_print_expr. They create a printer and call the matching print method.

The file ends by declaring the private submodules decls, exprs and effect_writer, which add the write methods in separate impl blocks of PrettyPrinter, and a test module compiled only for tests. Because the submodules are children of this module, they can reach its private fields. The ir module re-exports everything public from this file, so tools and tests call pretty_print directly to show what a lowered program looks like. The bodies of the write methods are defined in the submodules, which are not shown here.
