## What this file is for
Lines: 1-44

This file implements the xml operators: xml/parse and xml/valid, plus a compile time helper that rewrites xml/parse calls. The long header gives the mapping rules, shared with a TypeScript twin and tested against a common vector file. Namespaces are ignored, an attribute becomes a field named with an at sign, repeated child names become a list, a leaf element is its text, and other elements become objects with an optional text field. Malformed XML answers null from xml/parse.

The file is gated by the std feature through cfg attributes, because it uses the quick-xml crate, which needs the standard library. Conditional compilation includes or drops items at build time. Node is a struct with attrs, children, own text and full text; derive Default makes an empty node with Node::default.

```mermaid
flowchart LR
A[parse_tree] --> B[Node]
B --> C[to_value]
C --> D[parse_xml]
```

## Small helpers and the tree builder
Lines: 46-186

is_xml_space matches the four XML whitespace characters, so a no-break space is not collapsed. collapse splits on those, drops empty parts and joins with one space. is_name checks that a name starts with a letter or underscore and continues with allowed characters, using a mutable iterator whose first element is consumed with next. bad builds an InvalidArgument error with an xml/parse prefix.

local_name drops any namespace prefix with rsplit and validates the name. open reads a start tag: it builds a Node, loops over attributes, skips namespace declarations, unescapes values, and a repeated attribute replaces the earlier value.

parse_tree is the event loop. It keeps an explicit stack of open nodes and an optional root. Two nested functions, close and add_text, are defined inside it; they take mutable slices and options as parameters, so the borrow checker sees exactly what each touches. The loop matches on the quick-xml Event enum: Start pushes, Empty opens and closes, End pops, Text, CData and GeneralRef add text, comments and declarations are ignored, and Eof breaks. Errors for a second root, text outside the root, unknown entities or unclosed elements all become OrbitalError. A second parse_tree is compiled when std is off and just returns an error.

```mermaid
stateDiagram-v2
[*] --> Outside
Outside --> Open : Start
Open --> Open : Start or text
Open --> Outside : End at root
Outside --> [*] : Eof
```

## Mapping a node to a Value
Lines: 188-220

to_value collapses the node's full text. A node with no attributes and either no child elements or its own non-blank text becomes a string. Otherwise it builds an object: attributes become keys with an at sign, and each child name inserts the child's value, turning a repeat into an array. std::mem::replace takes the existing value out of a mutable slot, leaving Null, so it can be moved into a new array without cloning. A text field is added for leaf or mixed nodes. parse_xml is the public entry: parse_tree and then map to_value on the Result.

## List paths
Lines: 222-300

apply_list_paths walks a mutable Value and makes every path in a list of paths a list: a lone child is wrapped in an array and an absent child stays absent. The remaining path segments are applied recursively into each child. list_paths_of decodes the runtime argument, a list of lists of strings, into a Vec of Vec of String, collecting into Result.

list_paths takes a slice of PayloadField and returns the dotted paths of every field whose declared type starts with an open bracket. It uses a nested recursive function walk that takes a mutable output vector. Attribute names are skipped.

## Baking list shapes at compile time
Lines: 302-360

bake_value walks a serde_json tree. When it finds an array of the form xml/parse, an input and a shape name, using a slice pattern with a three element array, it looks the shape up in the declared types and appends a list of paths as a fourth argument. It returns whether anything changed. bake_list_shapes goes through each orbital in an OrbitalSchema, serializes it with serde_json, runs bake_value and deserializes back if anything changed. It is idempotent: a call that already has paths is not touched, because the three element pattern no longer matches. The doc comment says the compiler uses it; the compiler itself is defined elsewhere.

## The operators and crate use
Lines: 362-613

XmlValidOp is a StrictOperator that returns whether the text parses. XmlParseOp implements Operator: it reads the optional paths argument, validates the shape operand with shape_operand from the json module, and calls parsed_with_lists, which returns null for text that is not XML. It also overrides evaluation and apply_values for call sites that already hold values, using std::mem::take to move the paths value out of the slice.

The tests check whitespace handling, nested list paths, the baking rewrite, name checks and type mismatches. The operator table, defined elsewhere, registers both operators, and public functions such as parse_xml, list_paths and bake_list_shapes are available to the rest of the crate and to the compiler.
