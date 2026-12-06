## What this file is for
Lines: 1-65
This file writes JSON that a JavaScript reader will read exactly. The module comment, which cites rule EXEC-EVAL-11, explains the problem: JSON.parse reads every number as a float, so an integer beyond 2 to the 53rd power would be rounded. The file refuses such an integer and says where it is, and never writes it for the reader to round.

The public entry to_js_readable_json is generic over a Serialize type, with the question-mark-Sized bound that also lets it accept unsized values. It first calls js_readable, then writes with serde_json::to_string. Errors are converted into plain strings. js_readable is the check: it serializes the value into a type named Check, which writes nothing and only looks at numbers. MAX_EXACT_INT comes from the value module, defined elsewhere.

BeyondExact is the error type. It holds the number as text and a path of segments, innermost first. The private within method takes self by value, adds a segment and returns self, so each enclosing level can add its name as the error bubbles up. Display reverses the path and joins it with dots, naming the value itself if the path is empty. The error also implements StdError and serde's ser::Error, whose custom constructor lets serde report its own failures through this type.

```mermaid
flowchart LR
A[to_js_readable_json] --> B[js_readable]
B --> C[Check serializer]
C --> D[BeyondExact]
A --> E[serde_json]
```

## The Check serializer
Lines: 62-168
This is the interesting idea in the file. A serde Serializer is a trait with one method per kind of data: integers, strings, sequences, maps and so on. Check implements the Serializer trait, but instead of producing text it just walks the data and returns Ok or an error. This is the visitor pattern applied to serialization: any type that implements Serialize can be checked without being converted first, so there is no allocation of an intermediate tree.

The trait has associated types. Ok is the unit type, Error is BeyondExact, and SerializeSeq and its relatives name the types that handle nested data: Items for sequences, tuples and tuple variants, Entries for maps, and Check itself for structs. Associated types are how a trait lets each implementation choose the types its methods return.

The four wide integer methods compare against MAX_EXACT_INT using unsigned_abs for the signed ones, and return Err with the number when it is too big. Every smaller integer, float, string, char, bool and bytes is Ok, since those always fit. serialize_some and the newtype struct pass the inner value through, and serialize_newtype_variant adds the variant name to the path on failure. The type alias Checked shortens the repeated Result.

## Compound values and the path
Lines: 170-264
Items holds a counter. Its item method serializes one element with a new Check and, if that fails, adds the element's index to the path with within. Items implements four traits, SerializeSeq, SerializeTuple, SerializeTupleStruct and SerializeTupleVariant, each with the same body, since serde asks for a separate trait per shape.

Entries implements SerializeMap. serialize_entry checks the key, then the value, and on failure adds the key text to the path. key_text turns a key into text using serde_json::to_value and falls back to a question mark. Check also implements SerializeStruct and SerializeStructVariant, adding each field name to the path. Because every level adds its own segment on the way out, the final message reads like response.rows.1.n.

```mermaid
sequenceDiagram
participant V as Value
participant C as Check
participant I as Items
V->>C: serialize_seq
C->>I: new counter
V->>I: element
I->>C: check element
```

## Tests and use
Lines: 266-295
The tests check that an integer one above the limit is refused with the full path in the message, that the limit itself is written, and that a negative integer beyond it is refused too. They check that both the kernel's Int value and an unsigned wire counter are covered, with an error naming the tuple index. Controls show that floats and text of any size pass, since a float is already what JavaScript reads.

The held_values module, shown in another file, calls js_readable as its check pass before writing, and other crate files call to_js_readable_json when answering a JavaScript host. How hosts use the text is defined elsewhere.
