## What this file is for
Lines: 1-5

This file holds the kernel's runners for effects the host answers: access checks, random bytes, credential effects, operating system calls, on-device models, browser tabs and page facts. It is one more impl block of RuntimeKernel in a child module, using super::star. Each runner takes an Effect and returns an EffectResult, which is either executed with a value, failed with a message, or a no-op.

## The access check
Lines: 6-98

run_access_check handles the access-check effect with no host ask. It uses let-else to confirm the effect variant, two closures, field and fail, to read request fields and build failures, and validates in order: the field viewer is refused in favor of identity, then entity, action, row and identity must be present, with a hint that identity may be null. The action string is matched to a PersistOperation enum, with the other arm formatting the bad value.

It looks up the entity's policies in the registry, builds a BindingContext and sets the user when the identity is an object. For Read it runs apply_read_access over a one row vector and says allowed when the row survives; for writes it picks the create, update or delete policy and calls check_mutation_access from the entity_access module, the one evaluator fetch and persist also use. The result is an object with a boolean allowed.

```mermaid
flowchart LR
A[Request] --> B[Validate fields]
B --> C[Find policies]
C --> D[Read or write check]
D --> E[allowed]
```

## Random bytes and credential effects
Lines: 100-254

run_random_bytes validates the byte count against RANDOM_BYTES_MAX, asks the host through self.io.random and returns base64url text. run_host_effect matches on the Effect enum. RandomBytes adds the optional key to the payload by taking the return value out with take and inserting; the match on Some of Value::Object with a mutable binding shows pattern matching with moves.

CredentialStatus and CredentialForget share an or pattern. They require a signed in principal when needed, parse the credential slot with parse_credential_status_slot, pick the scope, App or User, and call the io port. CredentialConnect builds a grant from the request and calls credential_connect, mapping a failure to an http failure with kind. CredentialAdmin first checks the program's admin credentials grant and then asks through crate::credential_admin::ask. Chained and_then calls on Result thread the error out. A catch all arm returns a noop.

## Operating system effects
Lines: 256-330

run_os runs an os effect through one journaled ask. It reads the key as call key text with transpose, requires a key for a stream operation other than StdinRead, and defines a closure keyed that adds the key to a payload. It then finds the answerer by trying each family in order with or_else on Option: mem_os, kernel_os, ffi_os, gpu_os and tls_os, with self.io.os as the last resort. Two versions of that chain exist, chosen by the wire-drivers cargo feature with cfg attributes. On error it records a denial note and returns the failure with the key still attached.

```mermaid
sequenceDiagram
participant E as Effect
participant K as Kernel
participant F as Families
participant H as Host
E->>K: run_os
K->>F: mem kernel ffi gpu tls
F->>K: none
K->>H: io os
H->>K: payload
```

## On device models, tabs and page facts
Lines: 332-499

run_on_device_model handles browser prompt and browser embed. The failure closure builds a payload with error, kind and key. Prompt requires text and schema as strings by destructuring a tuple with let-else. Embed checks the texts are a list of strings by collecting an iterator of Option into an Option of Vec, an empty list answers empty embeddings, and the vectors are mapped into nested arrays of Number.

run_browser_tab validates a tab call with parse_tab_call and then always fails, since the kernel has no tab driver and a std atom shapes the raw asks. run_page_facts parses the requested fields, asks the host and builds a flat payload where each fact not asked for is left at its default, an empty string or null.

## How the crate uses it
Lines: 501-507

The private keyed function adds a key to an object payload only when the call had one. The kernel's effect dispatch calls these runners; where, is defined elsewhere. The matching families named here, such as mem_os and gpu_os, are in sibling files.
