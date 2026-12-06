## What this file is for
Lines: 1-38
This file keeps a numbered mailbox of live frames for each client, so a client whose stream dropped can reopen and receive what it missed. It sits in the runtime crate of the Rust shell. It imports LiveBroadcastItem from orbital_core, the parking_lot Mutex, a HashMap and VecDeque, Arc, and the tokio broadcast channel.

The constant SENT_KEPT is 256 and is visible only to the parent module through pub(super). It is how many already sent frames stay, for a reopen naming an earlier frame, to cover what a dying socket swallowed.

Mailbox is a private struct. It holds a broadcast Receiver, the number of the last frame made, the number of the highest frame sent, a VecDeque of numbered frames, and a count of open streams. Its doc says it outlives the client's streams. LiveMailboxes holds a boot id string, a capacity, and a Mutex of a HashMap from client name to Arc of Mutex of Mailbox. Arc gives shared ownership, and the Mutex lets one thread at a time change the contents. MailPoll is an enum with Frame holding an id and a boxed item, Idle, and Ended. MailStream holds the shared mailbox, the client name, the boot id, the capacity and a cursor.

```mermaid
classDiagram
LiveMailboxes --> Mailbox : many by client
LiveMailboxes --> MailStream : open
MailStream --> Mailbox : shares
MailStream --> MailPoll : poll
```

## Opening a stream
Lines: 40-86
parse_since splits a frame id such as boot dash number at the last dash with rsplit_once, and parses the number. Both steps use the question mark on Option, so the function returns None on any failure. It returns borrowed slices tied to the input.

LiveMailboxes::new makes a boot id from the current time in milliseconds, written as hex. A new boot id each process start means ids from an older run never match. The method open takes the client, an optional since id, a closure to subscribe and a closure to ask whether a session ended. Two closure bounds appear: FnOnce for subscribe, since it runs at most once, and Fn for ended. It locks the map and calls retain to drop mailboxes with no stream whose session ended. Then it finds or creates the client's mailbox with entry and or_insert_with, so subscribe only runs for a new mailbox. The map lock is released with drop before the mailbox lock is taken.

The cursor is chosen under the mailbox lock. If the since id has the same boot and a number not past the last frame, the stream resumes from that number. It logs an error when the oldest kept frame is later than the next needed one, since items were lost, and pops frames the client has applied. Otherwise the cursor is the highest sent number, so a reopen with no id continues after the last sent frame.

```mermaid
stateDiagram-v2
[*] --> Parse
Parse --> Resume : same boot
Parse --> AfterSent : no id or other boot
Resume --> Stream
AfterSent --> Stream
Stream --> [*]
```

## Polling and dropping
Lines: 88-138
poll takes a closure admit and returns a MailPoll. It locks the mailbox and drains the receiver with try_recv in a loop. An item the filter admits gets the next number and is pushed to the back of the frame queue; refused items take no number. Empty ends the loop, a Lagged error logs how many items were skipped, and Closed sets a flag and ends the loop.

Frames beyond the capacity are popped from the front, with an error logged if one that was never sent is lost. Then partition_point, a binary search on the sorted queue, finds the first frame after the cursor. If there is none, it returns Ended when the channel closed, else Idle. let else makes the early return read flat. Otherwise it advances the cursor, raises the sent mark with max, trims sent frames older than the kept window, and returns a Frame whose id joins the boot id and the number, with the item boxed.

The Drop implementation decrements the stream count with saturating_sub, so a stream's end is noted automatically when it leaves scope. Drop is a trait whose method runs when a value is destroyed.

```mermaid
sequenceDiagram
participant S as MailStream
participant M as Mailbox
participant B as Broadcast
S->>M: lock
M->>B: try_recv
B->>M: item
M->>S: next frame after cursor
```

## The tests
Lines: 140-251
The test module covers behaviors by name. A frame made while no stream is open is sent when the client reopens, a frame written to a dead stream is sent again after the one the client names, and a reopen naming nothing starts after the last sent frame. A frame id from another boot is treated as none, an item the filter refuses takes no number, and sent frames beyond the kept window are dropped while unsent ones stay. A mailbox with no stream goes once its session ended and stays while the session lives. Helpers build items, poll a frame, and supply an ended closure that always says false. These tests name gap codes such as G-CROSS-853, defined elsewhere.

## How the crate uses it
Lines: 251-251
The pub(super) visibility means only the parent module in the runtime crate uses LiveMailboxes, MailStream and MailPoll, presumably in the server's live stream handler, which is defined elsewhere.
