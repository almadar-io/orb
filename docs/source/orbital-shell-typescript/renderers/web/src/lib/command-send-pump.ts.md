## What this file is for
Lines: 1-22
This module is the command send pump described in its header. Command-class events are a lossless ordered stream: two damage hits must land twice and the server must see them in the order the client executed them. Before this change the queue drain awaited the server round trip per entry, which put network latency on the input path and caused measured input lag.

The pump keeps ordering without that stall. Jobs run one at a time in enqueue order, so request N+1 leaves only after response N arrived. The caller's continuation runs when its own job settles, and the drain moves on at once. Tick-class traffic is lossy and goes through a different file, tick-send-relay, named in the header and defined elsewhere.

## The interface
Lines: 23-27
CommandSendPump is an interface with one member, enqueue, a generic function: given a job that returns a Promise of T, it returns a Promise of T. The type parameter keeps the caller's result type through the queue.

## The factory
Lines: 28-42
createCommandSendPump keeps a closure variable tail, a Promise of void that starts resolved. enqueue chains the job onto the tail with then, which gives FIFO order, because a then callback runs only after the previous promise settles. The returned promise is the job's own result.

The new tail is the result chained with two handlers that both return undefined, one for success and one for rejection. A rejected job therefore cannot wedge the chain: the tail swallows the rejection so later jobs still run, and only the job's caller sees it. This is the promise-chain mutex idiom, and it shows how closures hold private state without a class.

```mermaid
sequenceDiagram
participant C as Caller
participant P as Pump
participant S as Server
C->>P: enqueue job 1
C->>P: enqueue job 2
P->>S: run job 1
S->>P: response 1
P->>S: run job 2
```

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Running : enqueue
Running --> Running : next job
Running --> Idle : tail settles
```

## How the crate uses it
Lines: 42-42
The client kernel code in the renderer, defined elsewhere, creates a pump and sends command-class events through enqueue.
