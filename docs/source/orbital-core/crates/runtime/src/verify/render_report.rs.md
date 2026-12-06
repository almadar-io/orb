## What this file is for
Lines: 1-17
This small file defines the data shape of the Layer 2 client render report, the output of the orb verify command. The desktop program's render probe produces it and the orb binary reads it. It sits in the runtime crate's verify module and holds only types and one test.

The first lines import the std prelude under a cfg for builds without the std feature, a pattern used across the core crates so that Vec and String resolve on bare-metal builds. The serde Serialize and Deserialize traits are imported next.

RenderVerdict is a struct for one Layer 2 check. The probe fills name and offenders, and orb verify judges passed and detail through std-render-report, which is defined elsewhere. The offenders field has the serde attribute skip, so it is never written to or read from JSON and always starts empty after deserializing. The derives give debug printing, cloning, equality and serde support.

```mermaid
flowchart LR
A[Render probe] --> B[RenderReport]
B --> C[RenderVerdict]
B --> D[orb verify]
```

## The RenderReport struct
Lines: 19-40
RenderReport holds the item name, a vector of verdicts and the count of slots rendered. access_scoped_empty lists entity bindings that rendered empty where the entity's own read directive explains it. The doc comment says this is declared behavior under that viewer, not a defect, and names the L1 counterpart and the failure it prevents. The list is reported rather than silent.

traits is an Option of a vector, with the serde attributes default and skip_serializing_if is_none. Default lets the field be absent when reading, and skip_serializing_if leaves it out when writing, so a full unscoped probe has no traits key. stubbed is a Vec with the same pattern using Vec::is_empty. It lists patterns whose renderer declares a stub, reported and not failed.

```mermaid
classDiagram
RenderReport --> RenderVerdict : verdicts
RenderReport : item
RenderReport : slots_rendered
RenderReport : access_scoped_empty
RenderReport : stubbed
```

## The test and how the crate uses it
Lines: 42-73
The test module builds a report, serializes it with serde_json, reads it back with from_json_str from the base crate, and asserts equality. It then sets offenders on a clone and checks that the serialized text is identical to the original, which proves offenders never reach verify-report.json.

The verify module of the runtime crate and the orb binary use these types as the contract between the probe and the judge. How they are wired is defined elsewhere.
