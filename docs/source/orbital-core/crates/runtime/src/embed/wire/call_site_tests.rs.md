## What this file is for
Lines: 1-13

This is a tiny test file for the wire module, included as a child test module, so a glob import of super gives it CallSite, CallRoutes and CallSiteWire. It checks how a call site travels over the wire. The helper site builds a CallSite with no orbital, the trait name Sup, follow_on false, a given entity id and default call routes.

## The wire round trip test
Lines: 14-24

The one test shows three things about the conversion between CallSite and its wire form CallSiteWire, using the From trait, which converts one type into another by value or by reference. A site with a row id keeps that id across the wire in both directions. A site whose entity id is the runtime singleton constant has no entity id on the wire, since the singleton is the absence of a frame. Reading the wire form back restores the singleton constant.

A control case parses an older wire site from a JSON string with from_json_str, with no entity id field, and shows it addresses the singleton. That shows the field is optional on input, which keeps older messages working.

```mermaid
flowchart LR
A[CallSite] -->|from| B[CallSiteWire]
B -->|from| A
C[old JSON] --> B
```

## How the crate uses it
Lines: 24-24

The test only runs under cfg test and nothing calls it. The conversions it checks are defined elsewhere in the wire module, and the embed layer uses them when it holds asks, such as in the client gpu file.
