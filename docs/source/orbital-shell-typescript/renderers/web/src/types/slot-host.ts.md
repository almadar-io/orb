## What this file is for
Lines: 1-18

This file defines the manifest types for slot hosts. The header explains that a slot host is any shell that lays out named regions and mounts each through the UISlotComponent, for example a persona workspace with a sidebar, main area and drawer. A manifest is the declarative binding from each region to a compiler UI slot, and says whether the host's own stock content is replaced by slot content or shown alongside it. It is substrate code that lives in the UI package, so any host describes its regions the same way. The only import is the UISlot type from the core package.

## The manifest types
Lines: 19-36

SlotHostRegion is an interface with a slot of type UISlot and a mode that is the union replace or append, which mirrors the mode prop of the UISlotComponent exactly, as the comment says. SlotHostManifest is generic over RegionId, which is constrained with extends string and defaults to string. Its single field regions is a Record from RegionId to SlotHostRegion. A generic parameter with a constraint lets each host supply its own union of region names, such as activityBar, sidebar and main, so a lookup of a missing region fails to compile.

```mermaid
classDiagram
class SlotHostManifest
class SlotHostRegion
SlotHostManifest --> SlotHostRegion : regions
SlotHostRegion : slot
SlotHostRegion : mode
```

## The uniqueness guard
Lines: 38-62

assertUniqueSlotsPerHost takes a manifest and returns void. The comment states the invariant: one UI slot may be mounted by at most one region, because two regions sharing a slot would mount the component twice for the same context entry, so one region would lose its content or a portal slot would be portalled twice.

The function creates a Map from UISlot to RegionId. It loops over Object.entries of the regions, cast to an array of pairs because Object.entries loses the key type, and destructures each pair. For each region it looks up the slot. If another region was already recorded, it throws an Error whose message names both regions and the slot. Otherwise it records the slot with the current region. Throwing early, with both names in the message, lets a host find the conflict without re-deriving it.

The types barrel re-exports this file. Hosts such as persona shells declare a manifest and call the guard once, and UISlotComponent is defined elsewhere.

```mermaid
sequenceDiagram
participant Host
participant assertUniqueSlotsPerHost
participant Map
Host->>assertUniqueSlotsPerHost: manifest
assertUniqueSlotsPerHost->>Map: check slot
Map->>assertUniqueSlotsPerHost: seen or new
assertUniqueSlotsPerHost->>Host: throw on duplicate
```
