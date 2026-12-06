## What this file is for
Lines: 1-35
useEditorCapabilities is a React hook placed next to CodeBlock. It connects four declarative bus listens, motion, operate, insert text and set mode, to a live textarea. The edit logic itself is in a separate pure module, editorMotions, which this file only calls. The hook is internal to the editable branch of CodeBlock and is not exported from a barrel.

The header states the undo and redo rule in four lines. Every capability edit is its own step. Keystrokes coalesce into one typing step while an INSERT mode session is open. With no session, keystrokes coalesce until the typed change contains whitespace, which gives word level undo. Undo, redo and every set mode close the open step.

## Argument and payload types
Lines: 37-86
EditorCapabilityEvents holds the four event names as strings. UseEditorCapabilitiesArgs holds the editor id, a RefObject to the textarea, the events, an optional onCaret callback, a focused flag and applyChange, the one change path shared with keystrokes. Its origin parameter is a union of two string literals.

The four payload types are intersections: EventPayload from the core package combined with an object type for each message. An intersection type has all fields of both parts. HistorySnapshot is a text and caret pair.

## Type guards and the typing delta
Lines: 88-136
Four functions named isMotionPayload and so on return payload is X. They are type predicates: when they return true, the compiler narrows the argument inside that branch. Each checks that the payload exists and that fields have the expected primitive types with typeof, since bus payloads arrive loosely typed.

typedDelta compares the previous and next strings. It finds the common prefix with a while loop, then the common suffix without overlapping the prefix, and returns the removed text joined with the inserted text. The undo rule uses this to decide whether a change contains whitespace.

## Hook state and history
Lines: 138-229
The result type returns caretMode, recordKeystroke, undo, redo and a set of captured keys. NO_KEYS is a shared empty ReadonlySet, used as a stable value so state does not change when there is nothing to capture.

The hook keeps React state for caret mode and captured keys, and many useRef values for things that must not trigger renders: the register for yank and delete, a linewise flag, the past and future stacks, and two booleans for the open typing step and the insert session. useCallback keeps function identities stable. pushHistoryStep closes the open step, pushes a snapshot and clears the redo stack. recordKeystroke opens a step when none is open, and closes it again when no insert session is open and the delta has whitespace. performUndo and performRedo move snapshots between the stacks, write the text and caret into the textarea directly, and call applyChange with the capability origin.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : keystroke
Open --> Closed : whitespace typed
Open --> Closed : undo or set mode
```

## Listening to the bus
Lines: 231-336
An effect resets the caret mode to bar when focus falls from true to false, using a ref to hold the previous value. Four calls of useEventListener subscribe to UI plus each event name. Every handler first ignores events for other editors by comparing editor ids and checking the payload guard.

The motion handler warns for an unknown motion, computes the moving end of the selection, calls applyMotion, and either extends a held selection from its anchor or moves the caret. The operate handler routes undo and redo to the history functions. For other operators it saves history, computes a range with motionRange, calls applyOperator with the register, stores the new register, and writes the result, except yank which only moves the caret. The insert text handler uses setRangeText. The set mode handler closes the typing step, records whether the mode is INSERT, sets the caret mode and builds a Set of captured keys, filtering to strings with a type predicate.

## How the crate uses it
Lines: 335-336
The hook returns its five values, and CodeBlock's editable branch uses the caret mode to draw the caret, the history functions for undo shortcuts, and the captured keys to decide which keystrokes to emit on the onKey event.
