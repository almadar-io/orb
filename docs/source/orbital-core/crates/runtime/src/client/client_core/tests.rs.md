## What this file is for
Lines: 1-62

This is the test module of client_core.rs, pulled in by a mod tests declaration at the end of that file. It begins with use super::*, which brings every name of ClientCore's module into scope, including private ones, since a child module may see the private items of its parent. That is why tests can call fill_route and begin_mount directly.

Each test builds a small program as JSON with serde_json::json! and the from_json_value function, wraps it in a ClientKernel inside an Arc, and creates a core with with_client_kernel. render_ui_schema is the first fixture: one trait with an INIT and a SHOW transition that renders a page-header into main. The first test drives SHOW and checks the state, the main slot and the title, which proves the path of drive_blocking, process_response and ui_slots through the client kernel.

## Peers, embedding and skeletons
Lines: 64-269

split_control_paints_the_local_response_before_server_settlement checks begin_control and finish_control: the state changes and the slot is painted before the server leg settles.

peer_main_schema has three traits, where First embeds Child through traitEmbedIds. The tests assert that main writers stack in first-write order, a re-render keeps its place, a null render clears only its own source, and an embedded trait never writes main but remains in trait_content for splicing.

The skeleton tests build await rows with the helper await_row and set an awaiting motion of 300 milliseconds. They check that nothing shows before the delay, that a skeleton shows after it, that the embedded child gets its skeleton through trait_content_with_awaiting, that a portal slot such as modal never opens a skeleton, and that end_awaiting clears them. Passing a time value in, rather than reading a clock, makes this deterministic. The control test shows no skeleton when nothing matches or the theme turns them off.

```mermaid
flowchart LR
A[begin_awaiting] --> B[300 ms delay]
B --> C[awaiting_main_contents]
C --> D[end_awaiting]
```

## Pages, locale and navigation
Lines: 271-428

two_page_schema declares a list page and a detail page with a :id segment. The tests check that the page marked initial opens rather than the first, that the viewer locale follows the route, that a client started on a locale path paints that locale, and that an unmatched path enters the page marked not found while navigate_back returns where it was left. Another test shows that main holds only the current page's writers and that an unknown path keeps the page. Each assertion has a message, and tests named control_ prove the opposite case so a test cannot pass by accident.

## Emit delivery and control dispatch
Lines: 430-640

The emit tests defend a rule from the header of process_response: the kernel cascade is the one owner of emit delivery. They show a dispatch response carries no emits the cascade already delivered, that process_response never queues a delivered emit again so a listener runs once, and that an emitter handling its own emit runs it once. The listener count is read from a snapshot of the trait's entity.

The peer button tests show a control dispatches as the trait that rendered it, not as the active trait, that navigating to another orbital's page switches orbital and mounts it, and that a refused dispatch is reported in status_message rather than dropped. The matches! macro tests the shape of the Option and tuple.

## Route params, mounting and ticks
Lines: 646-953

routed_schema and localized_schema test page mounts. A mount runs only that page's traits with the route params as INIT payload, and an explicit navigate param wins over the route. A trait named by two pages starts again with the params of the page opened, and a segment that is no declared locale still arrives as the param. Other tests cover navigate_back, a navigate to the already open page doing no new mount, and a navigate effect mounting the page it lands on in the same blocking dispatch.

The tick tests use ticking_schema. A frame tick runs through the kernel frame and the same tick fires on the embedded kernel, a twin check. Off-screen presence pauses a whileVisible tick in the kernel, but the core reports every trait on screen, an interval tick waits out its interval, a tickless orbital and a bridge-only core run nothing, and a mount scopes the tick clock. split_frame checks begin_frame and finish_frame.

```mermaid
stateDiagram-v2
[*] --> Entered : navigate_to
Entered --> Mounted : mount_page_blocking
Mounted --> Entered : navigate to new params
Mounted --> Previous : navigate_back
```

## Host asks, page routes and embeds
Lines: 955-1199

The host ask tests check that a client host's answer fires the success route with the op's fields and the key, that a refusal fires the failure route with error, kind and key, that pending asks keep order, args and completion, and that begin_host_completion returns to the authored trait. Other tests check page_mount_route fills :id from the route, that fill_route keeps an unbound param, that a page mount also starts the traits its traits embed but not a stray trait, that a bare trait embed render becomes a main entry that names the embedded trait, and that i18n messages from kernel catalogs paint, with a control run without catalogs.

## Mount errors and refused rounds
Lines: 1201-1337

init_response builds an EventResponse from JSON. The tests show that an INIT effect failure becomes a MountFault painted as an error-state with the trait name and testid, that a clean INIT or a later failure keeps no fault, that a server answer's emit is never queued for the client, and that a refused mount round names every entering trait. Two routing tests show that a literal page declared after its param sibling is still chosen, and that a boot page with an empty path is never a navigation target.

## Host feed, lazy pages and the end of the file
Lines: 1339-1594

The host_feed module exists only under the client-http feature. Its host function starts a TcpListener on a random port, spawns threads to answer a ticket request and an event stream with one canned frame, and returns the url. The tests build a SyncServerBridge to that fake host and poll drain_host_feed until it reports an arrival. They check that a keyed completion folds into state and paint, that a peer persist runs its listener, and that unlistened bus frames and failed dispatches change nothing.

BlogFile implements the LazySource trait for a test and counts reads with an atomic counter. Tests show that navigating to a lazy page loads its program once and enters its page, and that with no lazy source the page stays and the status says why.

The last fixture and test show that a settled mount never queues emits its cascade already delivered. The rest of the crate does not use this file, because it compiles only under cfg(test).
