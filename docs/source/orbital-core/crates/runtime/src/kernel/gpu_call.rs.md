## What this file is for
Lines: 1-60

This file implements the gpu family of operating system operations, rule EXEC-BOUND-2. The kernel checks every handle against its own table, keeps each device inside the bytes its grant allows, validates the command list, and reads the bytes of a Borrow out of its own memory. The host's answerer only sees plain ids and bytes, and the sealed handles it is answered with are minted here from the ids it returns. The table is staged with the step like the memory operations, so a step that parks and replays records once.

It imports helpers from the sibling mem_table module, the OsOp family types, grant types, the sealed handle kind names such as GPU_BUFFER, and a Mutex from orbital_core_base. HANDLE_KINDS is a constant array of seven string names. invalid builds an OsError of kind Invalid. DeviceEntry and HandleEntry record limits, usage and a live flag. A released entry stays in its table with live false so a later use answers closed. The HandleEntry kind is a static string slice, a lifetime of the whole program.

GpuTable keeps two BTreeMaps keyed by i64 ids. id_of takes an optional Value, filters it to a sealed value of the wanted kind and reads its id field, with a chain of Option combinators that ends in ok_or_else to become a Result.

```mermaid
flowchart LR
A[GpuTable] --> B[DeviceEntry]
A --> C[HandleEntry]
D[id_of] --> A
```

## The table and its budget
Lines: 61-183

The methods of GpuTable look up devices and handles and refuse dead ones with the closed error. handle checks that the entry has the right kind, is live, and that its device is still live. handle_of_any tries several kinds. add_device and add_handle refuse an id the host answered twice, and add_handle adds the bytes to the device's used count with saturating_add. release and close_device mark entries not live and give back bytes with saturating_sub. check_budget uses checked_add so an overflow is an error, and compares the total to the granted maxBytes. Checked arithmetic returns None on overflow, which is how Rust avoids silent wraparound.

## Staging and deferred answers
Lines: 185-238

GpuInner holds a committed table, an optional staged copy and a map of pending deferred asks. GpuState wraps it in a Mutex. seen runs a closure over the staged table if there is one, else the committed one; the closure parameter is impl FnOnce, a generic bound over a callable that runs once. staged clones the committed table on first write with get_or_insert_with. settle swaps the staged table in only when the step committed. defer and take_deferred remember what a keyed ask will do once its completion arrives. completed applies a change to both tables.

```mermaid
stateDiagram-v2
[*] --> Committed
Committed --> Staged : first write
Staged --> Committed : settle true
Staged --> Committed : settle false drops
```

## What to do with the answer
Lines: 240-372

After is an enum that records, before the ask, what the answer will do: Nothing, Open with max bytes, Close, Release, or Mint with a Minted value. Minted is an enum with variants Buffer, Texture, Sampler, Shader, Pipeline, BindGroup and QuerySet. Its kind method maps each variant to a name with a match, and value builds the sealed handle with the right fields. Plan pairs the ask values with an After.

with_field replaces one field of the answer record, answered_id reads an integer id, and mint_device is the single place a GpuDevice is minted, used by both the synchronous answer and the deferred completion.

## Validating descriptions
Lines: 374-480

record checks a value is an object and that its keys are among the required and optional names, returning a borrowed ValueMap with a lifetime tied to the input. text, optional_text, text_list, natural and optional_natural read typed fields; transpose turns an Option of Result into a Result of Option. within checks a range with checked_add. texel_bytes maps a texture format name to bytes per texel with a match on string patterns, and texture_bytes sums the mip levels, using checked arithmetic and the question mark on Option.

## Checking commands
Lines: 482-746

Scope holds a kernel reference, a table reference and a device id, with an anonymous lifetime. Its methods check each handle is live and on that same device, build the bytes of a write from bytes, a Borrow or base64 text, and map a list of ids. command validates one command record that must have exactly one entry out of write, compute, render, copy, clear, timestamp or read, with a match on the name. Each arm validates its record shape and handles and builds the fields to send; write and read check offsets with within. The command returns the grant kind it needs, such as Readback, Compute or Render, as an Option.

```mermaid
flowchart LR
A[Scope command] --> B[write]
A --> C[read]
A --> D[compute]
A --> E[render]
A --> F[3 more kinds]
```

## Answering a gpu op
Lines: 748-897

The RuntimeKernel impl begins with gpu_granted and gpu_max_bytes, which read the grants. gpu_os answers an op, and returns None outside the Gpu family. In a closure it plans the ask against the table, asks the host through self.io.os, notes whether the ask was deferred, then gpu_answered applies the After. Deferred asks are remembered under the host key. gpu_complete finishes a deferred ask when the completion arrives and settle_gpu ends the step.

```mermaid
sequenceDiagram
participant K as Kernel
participant T as Table
participant H as Host
K->>T: gpu_plan
K->>H: ask with ids
H->>K: answer
K->>T: stage change and mint
```

## Planning each operation
Lines: 899-1195

gpu_plan checks the argument count for the op with a match, builds two small closures plain and created that produce a Plan, then matches on the op. Device open validates the description and grants and reads maxBytes. Close and release check handles; a device cannot be released, only closed. Buffer and texture creation check the budget and compute exact bytes. Sampler, query, shader and pipeline creation validate their descriptions. Bind group creation checks that each binding names exactly one of buffer, texture or sampler and that every resource lives on the pipeline's device. Submit resolves the commands, collects the needed grant kinds and checks them once each.

Finally natural_value is a small helper that makes a non negative integer value.

## How the crate uses it
Lines: 1195-1195

The kernel routes every gpu operation to gpu_os, and the step runner calls settle_gpu at its end. The host that really talks to a graphics device is defined elsewhere; this file is the policy in front of it.
