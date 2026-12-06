## What this file is for
Lines: 1-62
This file renders the pagination pattern: previous and next buttons, numbered page buttons, an optional page size select and a jump to page box. PaginationRenderer is a unit struct that implements the renderer trait at the bottom of the file.

Before the component come three helpers about events. page_emissions takes two Option<String> names, a declarative event and a callback, and a page number. It returns a Vec of name and Value pairs. The declarative event gets an object payload with page, and the callback gets the bare number, unless both names are equal, so one event is not sent twice. emit_page sends each pair to an optional sink, and emit_page_size does the same for the pageSize payload. Taking &Option<String> borrows the option instead of moving it.

```mermaid
flowchart LR
A[page_emissions] --> B[emit_page]
C[page_numbers] --> D[PaginationFrame]
E[NavButton] --> D
B --> D
```

## Page numbers
Lines: 63-129
PageItem is a Copy enum with Page(i64) and Ellipsis variants. A Copy type is duplicated on use instead of moved. page_numbers decides which entries to show for a current page, a total and a maximum count. With few pages it lists them all. Near the start it shows the first block, an ellipsis and the last page. Near the end it shows the first page, an ellipsis and the last block. In the middle it shows both ends with a window around the current page. Ranges like 1..=total are inclusive.

hstack_class, small_text and hidden_label are small builders of class strings and typography specs. The hidden label uses a container query class so the text shows only on wider containers.

## Button builders
Lines: 130-195
PageAction holds the two event names. Its fields method matches on a tuple of references: when an event is set it returns an action with an object payload, when only the callback is set a scalar payload, and none gives an empty Vec. The tuple match with underscore shows how to branch on two Options at once.

NavButton has a lifetime parameter written as 'a. It borrows string slices for the variant, aria label and class, and a lifetime says how long the borrow stays valid. Its spec method takes self by value, builds a Vec of field pairs by pushing each optional piece, and returns a button spec. Because it consumes self, the strings it owns move into the spec without copies.

## The component
Lines: 196-340
PaginationFrame reads the current page, total, visible count, totals, page size and the four event names. The size options either come from the props, filtered through filter_map and u32::try_from so bad values are dropped, or default to 10, 20, 50 and 100. can_choose_size is a boolean combining several conditions.

It then builds the previous and next buttons, disabled at the ends, the compact page of text, the page button specs and the Go button. In the page specs a match on PageItem gives an ellipsis typography or a NavButton, where the current page is primary. The code clones event names several times, once per closure, since each move closure owns its copies.

```mermaid
sequenceDiagram
participant U as User
participant F as PaginationFrame
participant S as sink
U->>F: press Enter in jump box
F->>F: parse and check range
F->>S: emit_page
```

## The tree and the test
Lines: 341-459
The rsx draws a nav with an optional total, a Select from dioxus_primitives for the page size, the button group and the optional jump input. The jump signal, made with use_signal and String::new, holds the typed text. On Enter or on the Go click the text is parsed, checked against one and the total, sent with emit_page, and cleared.

The impl names the pattern pagination. The test checks page_emissions: two different names give two events with the right payload shapes, and equal names give one.

## How the crate uses it
Lines: 459-459
The registry maps pagination to this renderer, and the helper types such as EventSink and OwnedDioxusView come from the renderer module defined elsewhere.
