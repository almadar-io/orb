## What this file is for
Lines: 1-30
This file holds the draft state for form fields in the Dioxus renderer. A text field has two sources of truth: what the user types and what the program sends back as the field's value. If the program's value arrives late, it must not overwrite fresh typing. The file solves that with a small piece of state called a draft, with the policy that echoes of the user's own edits are recognised and dropped, while any other incoming value replaces the draft. The comment names the gap code G-CROSS-415.

DraftState is a generic struct over T with the last incoming value and a list of pending edits. The impl block puts bounds on T: Clone and PartialEq. A bound is a trait that the type parameter must implement, here so values can be copied and compared. The accept method returns Option of T. If the incoming value equals the last one it returns None. Otherwise it stores it and looks for the value in the pending list with iter and position. A match means this is an echo of an edit, so that entry is removed and None is returned. No match means the value came from outside, so the pending list is cleared and the value is returned to replace the draft. record pushes a new edit on the pending list.

```mermaid
stateDiagram-v2
[*] --> Settled
Settled --> Pending : record
Pending --> Settled : echo accepted
Pending --> Settled : external value
```

## FieldDraft and its hook
Lines: 31-72
FieldDraft is a Clone struct with a Signal of T, the shared state in Rc of RefCell, and an optional immediate value. The type parameter has a static lifetime bound, written as 'static, which says that T contains no borrowed data and can live as long as the component needs. The methods are pub(super), visible to the parent module only.

value returns the immediate external value if there is one, otherwise the signal's current value. signal returns a ReadSignal view. record pushes the edit on the pending list, clears the immediate value and sets the signal.

use_field_draft is a hook, a function that must be called in the same order on every render. It creates the shared state once with use_hook, creates the signal with use_signal, and calls accept with the incoming value on every render. When accept returns an external value, the signal is set to it. The function returns a FieldDraft that packages all three.

## Tests and how the crate uses this file
Lines: 73-257
The tests use a real VirtualDom. A thread local list of cases drives a ProbeField component that records what it painted. One test checks that fields keep their drafts when they are reordered and when echoes arrive late, and that the component scope is kept by the key. Two more test DraftState directly: rapid edits followed by delayed echoes keep the draft until an external clear, and the same policy works for vector values, as used by multi select.

Other atoms in this folder, such as input, select and radio, defined elsewhere, call use_field_draft so typing is never lost.
