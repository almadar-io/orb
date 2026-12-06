## What this file is for
Lines: 1-60
This file renders the version-diff pattern, a view that compares two revisions of a text line by line, in a side by side or an inline layout. The doc comment says it mirrors the web VersionDiff molecule. VersionDiffRenderer has a NAME constant. Two constants control collapsing: CONTEXT_LINES is 3 and MIN_HIDDEN is 4.

Revision is a plain struct with id, label, optional author and timestamp, and content. Row is an enum with three variants: Header holding a String, Line holding a LineDiffLine and a bool for context, and Gap holding an id and a count. Enum variants can carry different data, which fits rows of a diff. parse_revisions uses filter_map and the question mark so a revision missing its id, label or content is skipped.

```mermaid
classDiagram
Row <|-- Header
Row <|-- Line
Row <|-- Gap
```

## Parsing and collapsing
Lines: 61-142
parse_kind maps a type string to the LineDiffKind enum: Added, Removed, or Unchanged. parse_context checks for context lines in supplied hunks. line_number turns a number into Option<usize>.

collapse_unchanged takes ownership of a Vec<Row> and a borrowed set of expanded gaps, and returns a new Vec. Two closures test whether a row is an unchanged line, using the matches macro with a guard, and whether an Option<&Row> is a line. A while loop walks the rows with two indexes. A run of unchanged rows from i to j keeps a head and a tail of context lines when they touch changed lines, and the rest is hidden. If fewer than MIN_HIDDEN rows would be hidden, or the gap id was expanded, all rows are kept. Otherwise a Gap row replaces the hidden ones. saturating_sub avoids underflow on usize. The result is shorter diffs with a button to expand.

The small helpers number_text, nonblank, emit and line_number_cell build text and spec pieces for the cells.

## State and the diff rows
Lines: 143-218
The Diff component parses the revisions and the optional hunks. It makes four signals: the before and after ids, the active view and a HashSet of expanded gaps. Props win over the signals, using unwrap_or_else. before_rev and after_rev are found with find and or_else chains, so the first revision is the fallback.

flagged is a Vec<Row> from a match. With hunks from the program, flat_map turns each hunk into a header row followed by its line rows, using std::iter::once and chain. Without hunks, compute_line_diff, from the renderer module, diffs the two revision texts. A for loop then counts added and removed lines with a match on the kind.

## The relay and the controls
Lines: 219-347
collapse_unchanged builds the rows to show. relay is an EventSink that handles five private events: __vd:before and __vd:after change a revision and send the select events, __vd:view toggles the layout, __vd:revert sends the revert event with the before id, and __vd:gap adds a gap id to the expanded set. peek followed by clone copies the set out of the signal before changing it.

The controls are specs: a git icon, a compare label, two select specs built by a closure named select that clones the options, language, added and removed badges, and a toggle button whose icon depends on the layout. The closure badge is a small function that builds a badge spec.

```mermaid
sequenceDiagram
participant S as select
participant R as relay
participant K as sink
S->>R: __vd:before with value
R->>R: set before signal
R->>K: select event
```

## Rendering the rows
Lines: 348-529
revert exists only when there are no hunks and a revert event is set. describe builds text such as a label by author with a timestamp. row_elements is a closure that takes Option<bool>. It maps each Row: a header becomes a header row, a gap becomes a button spec, and a line is drawn differently by mode. For side by side, Some(true) draws the before pane and Some(false) the after pane, and a line that belongs to the other side returns an empty rsx early. Colors come from a match on a tuple of two bools. For inline, a match on the kind picks the background, prefix and text color, and the context flag dims unchanged lines. The three Vec of rows are made once and drawn where needed.

## The tree and use
Lines: 530-595
The rsx draws a card with a header row of controls, an optional meta row with authors and times, and a scrolling region. The region shows an empty message when there are no hunks, two columns when side by side, or one column when inline. on_revert_present checks that one of two props is non empty. The impl of DioxusPatternRenderer names the pattern version-diff. The registry maps the name to this renderer, and compute_line_diff, LineDiffLine and LineDiffKind are defined in the renderer module.
