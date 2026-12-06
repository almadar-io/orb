## What this file is for
Lines: 1-56
This file defines the text a guest's client host ask travels in, under rule EXEC-ENDPOINT-3a. A guest kernel makes a request that only a client host can answer, such as audio. A viewer relays the ask with program/host-ask, the viewer's host answers and writes its outcome as text, and program/dispatch fires the ask's declared route inside the guest. The module comment says the .lolo layer only moves two strings, so no untyped value crosses the relay. This file is the typed reader and writer of those strings.

RelayedAsk is a struct with an op name, a vector of argument Values and an optional HostAskCompletion, a type defined in the client_effect module. The serde attribute default fills a missing args with an empty vector, and skip_serializing_if omits a missing completion.

RelayedAnswer is an enum with the serde attribute untagged. An untagged enum has no type field: serde tries each variant in order until the shape fits, here an object with ok, or an object with error and kind. Variants can carry named fields, as Ok and Refused do.

write turns an op, a slice of arguments and an optional completion into JSON text. It clones the slice into a vector with to_vec, clones the optional reference with cloned, and uses unwrap_or_default so a serialization failure yields an empty string. answer reads text back with from_json_str and maps the error into a message string with map_err.

## Reading and routing
Lines: 38-88
relayed validates the first argument. A let-else extracts the text from an Option of a Value reference through and_then and Value::as_str. After parsing, it refuses an ask whose op is program/host-ask itself, or an identity ask, and it refuses any op that the runs_on module does not know as a Client op. Those functions live in the runs_on module and are not shown here. The result is a Result of RelayedAsk or String.

route takes an ask and an outcome and returns an Option of an event name and a payload. It uses the question mark operator on the ask's completion, returning None at once when the ask declared no completion. It then delegates to return_route. return_route is public so that a native or terminal host, which holds its own ask's return address, can reuse the same logic: the comment calls it the one place a host-ask outcome becomes a route event and payload.

In return_route a match on the outcome builds a payload map. For Ok it copies the fields of the answer object into the payload and takes the declared success event, with the question mark returning None if no success route was declared. For Refused it writes error and kind and takes the failure event. If the completion has a key, the key is added. The function returns the event and an object Value.

```mermaid
sequenceDiagram
participant G as Guest kernel
participant V as Viewer
participant H as Host
G->>V: write ask text
V->>H: relayed ask
H->>V: answer text
V->>G: route event and payload
```

## Tests
Lines: 90-148
A helper builds a RelayedAsk for the op audio/clock with a completion, using struct update syntax with HostAskCompletion::default for the remaining fields. Another helper reads a named field from an object payload. The tests check that an ok answer fires the success route with its fields and the key, that a refusal fires the failure route with error and kind and no key when none was declared, that an outcome with no declared route fires nothing, and that an ask survives a trip through text while garbage is refused as an answer.

The crate's callers of these functions are defined elsewhere. The comments name the program/host-ask and program/dispatch operators and a browser host that returns a host ask under rule EXEC-DIST-13.
