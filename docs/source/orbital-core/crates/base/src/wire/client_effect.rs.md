## What this file is for
Lines: 1-27
This file defines the client-effect wire grammar, the Rust mirror of the ClientEffectTuple type in @almadar/core. The client receives only four kinds of effect on this channel: render-ui, navigate, navigate-back and host-ask. Server-only effects report through a separate result type, and emit surfaces as EmittedEvent, as the header says. The wire shape is a JSON array whose length says which trailing fields are present, so this is the one type in the crate with a hand-written Serialize and Deserialize rather than a derive. It sits in the wire module of the base crate.

The imports show the serde pieces needed for custom code: Visitor and SeqAccess for reading, SerializeSeq for writing, and Effect, EffectOutcome and EffectResult from the effect_types module, defined elsewhere. NavigateOptions is a small struct with an optional crumb field, the fourth element of a navigate tuple, using serde default and skip_serializing_if so an empty option writes as an empty object.

## The ClientEffect enum and host-ask completion
Lines: 28-125
ClientEffect is an enum with four variants: RenderUi with a slot and an optional config, Navigate with a path, optional params and optional options, NavigateBack with no data, and HostAsk with an operator, a list of argument Values and an optional completion. The comment explains it was chosen over a seven-variant untagged enum, with the array length carrying presence. An enum models a value that is exactly one of several shapes, and match must then handle each.

HostAskCompletion is the return address of a host-ask that declared emit routes (EXEC-DIST-13, with stream asks in EXEC-DIST-14). It names the asking trait, the row, the call key and the events fired on success, failure and each message. Field renames map trait_name to trait and so on. The of constructor takes an Effect, a trait name and an optional row id. It matches on Effect::Custom or Effect::Os with an or-pattern that binds the same names in both arms, returns None for any other effect or for an effect with no routes, and otherwise builds the struct using Option combinators.

from_value reads a completion from a Value with a local closure named text that returns Result<Option<String>, String>, so a field present but not a string is an error naming the field. Errors are strings with the prefix host-ask tuple.

```mermaid
classDiagram
ClientEffect <|-- RenderUi
ClientEffect <|-- Navigate
ClientEffect <|-- NavigateBack
ClientEffect <|-- HostAsk
HostAsk --> HostAskCompletion
```

## Converting effects into wire tuples
Lines: 126-199
render_ui_value uses let-else on the enum to return None unless it is RenderUi, and returns the config or an empty object. from_result and from_result_in convert the result of a dispatched effect. from_result_in matches on a tuple of the outcome and the effect. When the outcome is HostAsked and the effect is Custom or Os, it builds a HostAsk with the name or operator, the arguments and, if the call site is known, a completion from HostAskCompletion::of. A cancel-call effect becomes a host-ask named cancel-call with the key as its only argument. Any other pair falls to from_effect.

from_effect converts an internal Effect into a tuple. RenderUi takes the slot and treats a null content as no config, Navigate turns the path into text with to_string_value and wraps params and options, NavigateBack maps directly, and everything else gives None. The comment says the kernel resolves a render-ui's bindings once, so its whole bound content is the pattern.

## Serialization by arity
Lines: 200-267
serialize_opt_value is generic over S: SerializeSeq. It writes the value or a JSON null, because the array grammar has no absent slot, only a null one, once a later element forces the tuple to that arity.

The Serialize impl for ClientEffect matches on the variant and starts a sequence with serialize_seq, giving its length. RenderUi writes three elements and wraps the config write in held_values::in_held_region, a helper from another module. Navigate picks its length from the optional fields: two when there are no params or options, three with params, four with options, and writes the elements up to that length. NavigateBack writes one element and HostAsk writes three or four depending on whether a completion exists. Each serialize_element call returns a Result, and the question mark operator passes failures on.

```mermaid
sequenceDiagram
participant E as ClientEffect
participant S as Serializer
E->>S: serialize_seq len
E->>S: tag
E->>S: slot or path
E->>S: optional elements
S->>E: end
```

## Deserializing the tuple
Lines: 268-371
ClientEffectVisitor implements Visitor, and expecting gives the message shown in errors. visit_seq reads every element as a Value into a vector, then takes the first as the tag, failing with a custom DeError if it is missing. A closure named opt turns a null or absent element into None.

A match on the tag text handles each shape. render-ui must have exactly three elements, with a string slot. navigate needs at least two, a string path, optional params and, if the fourth is not null, options read through get_path. navigate-back needs nothing more. host-ask must have three or four elements, a string op and an array of arguments, and an optional completion decoded with HostAskCompletion::from_value, where Option::transpose turns an Option<Result> into Result<Option>. An unknown tag is an error naming it. Deserialize for ClientEffect calls deserialize_seq with the visitor.

## Tests and how the crate uses this
Lines: 372-710
A roundtrip helper serializes an effect, compares it with expected JSON, then parses the JSON back and compares again. Tests cover render-ui with and without a config, navigate at each arity including a null params slot that must still decode as no params, navigate-back, conversion from internal effects, and host-ask with and without completion, including a case where the completion is declared only by routes and names its trait.

Further tests check that malformed host-ask tuples are refused with specific messages, that only a host-asked result becomes a host-ask while a server-run custom effect reaches no client, that a render-ui tuple longer than slot and pattern is refused, that render_ui_value returns an empty object for a missing config, and that a non-client effect such as emit gives None.

The kernel builds ClientEffect values from dispatch results and puts them in the response for a client, and each host decodes the same tuples. The response type and dispatch code are defined elsewhere.
