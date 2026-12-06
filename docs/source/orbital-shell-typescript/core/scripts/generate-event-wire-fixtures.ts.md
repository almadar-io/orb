## What the script is for
Lines: 1-74
This script generates the one recorded set of event wire fixtures. Its long doc comment says that every server and client test, in vitest and in cargo, plus the native shell decoders, the Hono codegen contract test and orb verify, loads these same files instead of writing its own wire examples, so implementations that used to diverge converge on one recorded shape. It is separate from the parity package, which compares behavior traces and not wire bytes. Each fixture is built as a typed request and response, checked against the zod schemas that the core owns, and written as stable two space key sorted JSON. A schema violation throws, so the script is its own conformance gate.

The scenario is a notes app: an orbital NoteBoard with an entity Note and three traits: NoteCatalog, InlineButtonRender3 and NotePersistor. The imports bring the types and schemas for emitted events, client effect tuples, live broadcast items, effect results, the decode functions for requests and responses from a generated kernel wire file, and the case list from fixtures.ts, which are defined elsewhere.

Shared constants come first. IDLE_STATES is the state of all three traits, because the comment says the runtime reports every trait and not only the target. noteSavedEmit is an emitted event with a source. Two client effect tuples, a disabled Saving button and a success toast, are render-ui tuples with a slot name and a pattern object. saveResponse combines them with a transition into saved.

```mermaid
sequenceDiagram
participant C as Client
participant S as Server
C->>S: event request
S-->>C: event response
S-->>C: stream items
S-->>C: live push
```

## The cases
Lines: 75-264
CASES is a Record from names to EventWireFixture, each with a request and a response, and sometimes a stream or live push. The first cases show client effects: render-ui sets a slot, render-ui with null clears it, and navigate has three variants with only a path, a path with params and a path with params and options, plus navigate-back. Each response says success and transitioned, the state map, the emitted events and effects by trait.

The guard-rejected case has a long comment: a failed guard means the state machine returns no result, so transitioned is false while success stays true and the states are the unchanged snapshot, and guardFailed names the trait and event as Trait dot event. The comment says this fixture is the forward shape. cascade-emitted-events has two emitted events, one from a bridge. stateless-traits sends the traits with their states and entities, and the response carries frames with a set operation. tick-run-leg sends a runTick request. The two client effect cases show effects by trait and effects with provenance, event and fromState. effect-results lists persist and fetch results with the operator satisfies, which checks a type without widening it.

```mermaid
flowchart LR
A[Client effects] --> D[Cases]
B[Guard rejected] --> D
C[Effect results] --> D
```

## Every kind, stream and live push
Lines: 265-349
effect-results-every-kind maps over SERVER_REPORTED_EFFECTS to make one result for each kind, then adds a substrate result with a name. The comment says the list is iterated and never typed by hand so the Rust ServerEffectKind mirror cannot drift without a Rust test going red.

sse-stream gives an ordered list of items: an effect, an event, a second effect and a final complete item whose data is the same as the case response. The timestamps are fixed numbers so the output is stable. live-push adds a livePush object mirroring the live broadcast item the persist effect fires, with originClientId so the transport skips the tab that started it.

```mermaid
stateDiagram-v2
[*] --> Effect : first effect
Effect --> Event : emitted event
Event --> Effect : second effect
Effect --> Complete : final response
Complete --> [*]
```

## Writing the files
Lines: 350-440
A block checks that the keys of CASES equal the case list declared in fixtures.ts, using sorted arrays compared as JSON text, and throws with both lists otherwise. sortKeysDeep copies a value with object keys sorted and arrays kept in order, because array order is wire meaningful. writeJson turns the value into a JsonValue with toPayloadValue, which avoids a cast, and writes two space JSON with a final newline.

main removes the fixture root so renamed cases leave nothing behind, makes it again and loops over the declared case names. For each case it decodes and validates the request, the response, each stream item and the live push, and writes request.json, response.json, stream.json and live-push.json. Afterwards it lists the directory and throws if the folders on disk differ from the declared cases. The last lines guard execution: isMainModule compares import.meta.url with the first process argument, so a test can import the module without running the generator. The package build runs it before the bundler.

```mermaid
flowchart LR
A[Case list] --> B[Decode and validate]
B --> C[Sort keys]
C --> D[Write json files]
D --> E[Check directory]
```
