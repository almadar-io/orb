## What this file is for
Lines: 1-7
This tiny module declares the seam a host answers gpu operator asks through. The kernel turns handle arguments into plain ids before the call and builds the sealed values from the answers, so a host only deals with ids and bytes. It sits in the host part of the base crate of orbital-core. The imports bring in OsError and OsOp from the os module and the Value type.

## The GpuAnswerer trait
Lines: 8-13
GpuAnswerer is a trait with the bounds Send and Sync, so one answerer can be shared across threads. The method answer takes the operation, a slice of argument Values, and returns a Result of a Value or an OsError. Handle arguments arrive as their plain ids, and byte arguments arrive as Value::Bytes. The method close_all drops every object the answerer holds when the host is torn down.

```mermaid
classDiagram
GpuAnswerer --> OsOp : answers
GpuAnswerer --> Value : returns
GpuAnswerer --> OsError : fails with
```

## How the crate uses it
Lines: 13-13
Hosts implement GpuAnswerer with a real graphics library, and the kernel calls answer for each gpu operation after unwrapping the sealed handle types listed in the sealed module. Those implementations and the call sites are defined outside this file.
