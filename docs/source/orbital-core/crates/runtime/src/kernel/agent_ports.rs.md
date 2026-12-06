## What this file is for
Lines: 1-67
This child module of the kernel implements the agent ports, a rule cited as EXEC-AGENT-1: program/inputs, program/dispatch and persist/read-named, plus the guest and program reflection operators that share the same dispatch. They are the abilities an LLM tool loop is written with. The header explains the split of work. The kernel owns what each one means. The pure half, covering reflection, JSON Schema, argument checks, address resolution and the dispatch plan, lives in orbital_core_base::agent_ports and is shared with the JavaScript twin.

The header also states a safety rule: program/dispatch asks the host to dispatch a declared input as the dispatch's viewer through the ordinary input channel, so guards, grants and entity policies apply. The kernel sends the qualified address and a checked payload and never a principal.

Three private helpers come first. binding_tokens walks a Value and collects every string that is wholly one binding token such as @payload.x, using a recursive match over String, Array and Object, and a guard on the match arm. leaves_unresolved walks a resolved argument and reports whether a string the program wrote as a token is still unresolved in the context. The comment says the JavaScript interpreter would hand such an argument over as undefined, which is not JSON, so both implementations reject it. failure_result builds a failed EffectResult from an AgentPortFailure and attaches an array of errors when there are any.

## Running an agent port effect
Lines: 69-211
The impl block adds methods to RuntimeKernel from this child module, which is allowed because the type is defined in the parent and the child sees its private fields. readable_entities collects the persisted entity names of every registered program once, in order. caller_position reads the step site and finds the orbital of the running trait, which is where a relative address resolves from.

run_agent_port takes an Effect and a binding context. A let-else destructures the Effect::Custom variant and otherwise returns a no-op result. It resolves each argument with resolve_data_checked, returning a failed result on the first fault, and then runs the unresolved-token check. The main part is a match on the operator name, with guards on several arms. It routes program/open, program/navigate, program/lazy and program/close to guest functions. For program/dispatch, program/inputs, program/tick and program/self it first checks whether the call names a guest handle, through guest_option, and then uses the guest version. Without a guest, program/inputs plans a reflection with plan_inputs and adds runtime reads, program/self returns the mounted tree or the running program, and program/dispatch goes to run_dispatch. An unknown name is a no-op. Every arm returns an EffectResult, so the match is one expression and every branch has the same type.

```mermaid
flowchart LR
A[run_agent_port] --> B[guest operators]
A --> C[program inputs]
A --> D[read named]
A --> E[run_dispatch]
A --> F[program self]
```

## Runtime reads and instance statistics
Lines: 213-388
with_runtime_reads adds optional parts to the reflection according to the options in the call. It parses the options with inputs_reads and turns the failure into an AgentPortFailure. If the call asks for state, it checks the orbital is registered, then collects each trait's instances from the state manager. The comment explains why instances are sorted: the table is a hash map, so rows are answered in id order and never in table order. For each instance it builds an object with trait, entityId, state and entity, where the entity is either the snapshot or the frame depending on the frames option. Further options add owners, ended sessions, turn statistics, per-step costs and counters including held bytes by table. The trace option asks the host through io.run, since only the host keeps the trace.

instances_by_trait groups every trait holding an instance and counts instances, sessions, entities and states. It uses BTreeSet and BTreeMap so the output order is stable, and the entry API with or_default to count in place. The sessions are found by splitting the stored key on a separator.

## Program reflection and reading by name
Lines: 390-462
running_program returns the program the calling orbital belongs to as a value. It finds the schema that contains the orbital and then looks in a cache of program values. The cache entry holds the schema it was built from, and Arc::ptr_eq checks it is still the same schema, which is the staleness test the registry comment describes. If it is stale, the schema is serialized with to_value and stored again.

run_read_named resolves the target entity through read_named_target, builds a plain Effect::Fetch of all rows and runs it through the ordinary executor, so the read policy for the viewer applies. The result is then matched as a pair of outcome and return value. Rows become the result, an executed outcome with something else is an error, a failed outcome carries its message, and any other outcome means no store is configured.

## Dispatch and completion
Lines: 464-543
run_dispatch plans the call with plan_dispatch, and the DispatchPlan enum has five variants. Failed and Refused return at once, with a refusal being a successful answer the model is told. Dispatch builds a qualified address of orbital, trait and event plus the payload. Request and Inbound build their own ask lists. The ask goes to the host once through io.run, and the answer is checked by program_answer. Errors keep both the message and the list of errors.

agent_port_completion_emit builds the declared completion for an agent port effect. A successful result becomes an emit of the success event carrying the result, and the key is added with a helper from the parent. A failed result reuses substrate_completion_emit and adds a kind field when the errors identify a guest failure. NoOp, Delegated and HostAsked produce no completion. The rest of the kernel calls run_agent_port from the host effects path.
