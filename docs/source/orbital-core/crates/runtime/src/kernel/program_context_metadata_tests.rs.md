## What this file is for
Lines: 1-4
This is a single-test file in the kernel module. It checks that a program context, and a session fork of it, leave out the credential catalog and schemas that belong to the parent's apps. The file begins with the JSON loader, super::* and the json! macro, so everything it uses is defined elsewhere in the kernel.

## Building the scenario
Lines: 5-31
The test defines a closure named schema that builds an OrbitalSchema from JSON for any name. Each schema has one orbital and one trait with a secret config value whose default is a credential name, and a transition whose effect is credential-status. A closure called source returns a fresh in-memory entity source, cast to Arc<dyn EntitySource>, so each kernel gets its own store.

The parent kernel registers an App schema and sets a managed program. The test asserts the parent knows two credentials. Then program_context builds a child kernel for a new schema called Control. The child must hold exactly one credential, Control_CREDENTIAL, must not hold the App schema, must have no managed credentials, and still has an entity policy entry for App. Reaching into registry and grants fields with read locks shows the test is in the same module and sees private state.

```mermaid
flowchart LR
A[parent kernel] --> B[program_context]
B --> C[child kernel]
C --> D[fork_session]
D --> E[fork kernel]
```

## The session fork and the parent
Lines: 32-41
The child is forked with fork_session, and the same facts must hold for the fork: one credential, the policies still there, and no App schema. Finally the parent is checked again and must still know two credentials, so creating the child and the fork did not change it. The functions under test, program_context, fork_session and program_credentials, are defined in other kernel files.
