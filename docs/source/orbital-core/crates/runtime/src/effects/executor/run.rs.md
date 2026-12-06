## What this file is for
Lines: 1-6

This file runs effects: it routes one effect to the right place, and it holds the handlers for the effects that need no store, which are emit, set, render, navigate, spawn, log, service calls and custom effects. It is a child module of the executor, so it starts with a use of everything from the parent and adds an impl block to EffectExecutor. The persist and fetch effects are handled by sibling files, and this file calls into them.

Its central question is where an effect runs. The kernel can be a server, a client or both, and some effects only make sense on one side. The routing code at the top of execute answers that before any handler runs.

## execute, the router
Lines: 6-59

execute takes an effect and a binding context and returns an EffectResult. It opens a trace span first, entered with a guard that closes the span when the function ends. The routing then follows a series of checks.

A custom effect that is a trace subscription is placed by trace_site, which decides the site from the traits it names. A client site on a client asks the client host, a client site on a server is a failure with a message citing a rule, and a server site on a client is delegated. On a client, a cancel-call that names trace streams the host holds goes to the host. On a client, an effect whose operator runs on the server is delegated through delegate_to_server. On a server acting for a guest, a client-run custom effect is passed to the client host through ask_client_host. On a client, a custom effect is placed by looking up its operator: server runs are delegated, client runs are asked of the host, and an effect that runs anywhere falls through. An unknown operator is a failure with a message that tells the author to recompile the client program, and it is logged at error level.

Each check uses early return, so the control flow reads as a ladder of cases that stop as soon as one applies.

```mermaid
flowchart LR
A[execute] --> B{where does it run}
B -->|server only on client| C[delegate_to_server]
B -->|client only| D[ask_client_host]
B -->|here| E[do handler]
```

## The dispatch match
Lines: 60-155

After the routing, a match on the Effect enum calls the handler. Each arm destructures the variant's fields. Fields not needed are bound to an underscore, such as emit: underscore. The match covers every variant, so adding a variant to the Effect enum, which is defined in the base crate, would stop this code from compiling until it is handled. Persist calls do_persist, PersistBatch calls do_persist_batch, and Fetch calls do_fetch with the total mode defaulting to exact through unwrap_or.

CallService converts its optional key with a map and transpose, which flips an Option of a Result into a Result of an Option, so the question of a bad key can be answered in a match. Host effects such as random bytes, os, credentials, access checks and the browser effects return a noop result saying the kernel owns that I/O. Everything else goes to a do handler in this file.

execute_all takes a slice of S-expressions, parses each into an effect with parse_effect, and runs it, collecting the results. It returns a Result so a parsing error from the language data stops the loop with the question mark operator.

## Placement helpers
Lines: 157-286

delegate_to_server hands an effect to the delegate, if there is one, and returns delegated on success or failed on error. With no delegate it returns a noop saying the operator is server-only. trace_site works out where a trace subscription runs. It reads the trait names from the first argument, asks the trait modes function for each one, and puts each in a client list or a server list. A match on whether each list is empty returns the site, or an error when they are mixed or empty. The tuple of two booleans is matched in one expression.

host_held_streams handles a cancel-call on a client. It locks the set of stream keys, counts how many of the given keys the host holds, and returns None if none, so the call belongs to the server. A mix is refused, and an all-held case removes the keys and returns host_asked.

ask_client_host hands a client-run effect to the client host as a host ask. It validates the effect first. A host-ask operator must be relayed by a check in the base crate. A trace subscription needs a key and an onMessage route, and the key is remembered in the host_streams set. A streaming operator is checked with the same rules, and a plain host ask must declare only success and failure routes, since the host answers once and cannot cancel or stream. Each invalid combination returns a failure with a message that tells the author what to declare.

## The simple handlers
Lines: 288-519

do_emit sends an event on the bus when there is one, and is a noop otherwise. do_set only logs, since the state machine manager handles set. do_call_service calls the service handler with the caller derived from the context's user, and a missing handler is a failure, so a failure route runs and nothing waits forever. do_cancel_call turns the key into a list of strings, rejecting other kinds, and cancels each one through the service handler or the call canceller, chosen with Option::or.

do_render_ui, do_navigate, do_navigate_back, do_spawn and do_despawn follow one shape. Each builds the effect, returns a noop when the environment is the server, calls the handler if there is one, and otherwise returns a noop saying no handler is configured. A navigation host without a stack gives a noop for go back, not a failure, so headless runs still count the transition. do_log matches the level and writes through the matching tracing macro under a shared program target.

## Custom effects
Lines: 521-558

do_custom handles an effect with no built-in meaning. If the name is a substrate operator, the substrate handler runs it. A failure carries its structured errors as the result's return value. A server with no substrate host returns a failure built by a helper in the agent_ports module, and a client returns a noop because substrate operators run on the server leg. Any other name is an error logged and failed with the same helper.

The kernel calls execute for every effect of a transition and execute_persist_run for persist runs. The handler traits that these methods call are defined in the parent file, and the builder file sets them.
