## What this file is for
Lines: 1-21
This file is the scene canvas's side of the accessibility and input method channel, described in the header as sections ten and twelve of the Rasm floor contract. A SceneHost from orbital_canvas holds a semantic tree of the canvas contents. This file lets the window layer, blitz-shell, read that tree out and push assistive technology actions, committed text, preedit text and editing keys back in.

SceneAccess is a crate private struct with one field, an Arc of a Mutex of SceneHost. Arc lets the window and the canvas share one host, and Mutex makes access to it exclusive, so it is safe across threads. The constructor is pub(crate), which is visibility limited to this crate.

```mermaid
flowchart LR
A[Window] --> B[SceneAccess]
B --> C[SceneHost]
```

## Mapping nodes and actions
Lines: 22-48
access_node copies a SemanticNode from the orbital_canvas mapper into a CanvasAccessNode from blitz_traits. Strings are cloned, and the rectangle is flattened into x, y, width and height. This is a plain conversion between two types from different crates, which is why neither can implement From for the other cleanly: the two crates do not depend on each other, and the shell crate sits between them.

access_action is a match on the CanvasAccessAction enum with four arms, Focus, Activate, Increment and Decrement, each returning the same named variant of AccessAction. A match on an enum must cover every variant, so adding a variant on either side forces this function to change.

## The CanvasAccessHost trait
Lines: 49-80
The impl block implements the CanvasAccessHost trait from blitz_traits for SceneAccess. nodes locks the mutex, calls semantic_tree and maps the nodes with iter, map and collect into a Vec. access_action, text_input and key_input each lock the host mutably and forward the call. text_input passes a composing flag for preedit text, and key_input converts the four modifier flags into the canvas KeyMods struct field by field.

The lock call returns a Result, and expect panics with a message if another thread panicked while holding the lock, which is called poisoning. The lock guard is dropped at the end of each method, which releases the mutex.

## Tests and how the crate uses this file
Lines: 81-160
The tests build a SemanticNode by hand and check that every field maps across, that disabled and checked states survive, and that each action maps to its counterpart. Other parts of the crate, defined elsewhere, create a SceneAccess from the canvas's shared host and register it so the window can find the host by the canvas's paint source id.
