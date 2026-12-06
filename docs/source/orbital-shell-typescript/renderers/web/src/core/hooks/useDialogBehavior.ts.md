## What this file is for
Lines: 1-35
useDialogBehavior is the one hook that owns the keyboard behavior of modal dialogs, following the WAI-ARIA authoring practices. The header lists the rules. Focus moves into the dialog on open and returns to the opener on close. Tab and Shift Tab wrap inside the dialog. Escape reaches only the top-most open dialog, so stacked overlays close one at a time. A non-modal dialog, such as a popover, joins the Escape stack but does not take focus or trap Tab. Modal, Drawer and the rich Select all use it.

FOCUSABLE is a CSS selector string that lists elements a user can tab to, excluding disabled controls, hidden inputs and tabindex minus one.

openStack is a module-level Map keyed by a symbol, with a sequence number as the value, and openSequence is a counter. A symbol is a unique value, so every dialog instance has its own key. The comment explains that the order is taken at render time, since renders run parent first while effects run child first, so a parent and a nested dialog mounting together would otherwise end up in the wrong order. isTop loops over the map with for of and destructuring and finds the entry with the highest sequence.

## Options and setup
Lines: 37-60
focusables queries a container with querySelectorAll, with a generic HTMLElement type, and copies the result to an array. DialogBehaviorOptions has open, a containerRef typed RefObject of HTMLElement or null, onEscape, closeOnEscape, modal and returnFocusRef.

The hook returns void. It creates a symbol in a ref, so it stays constant. Two refs hold the latest onEscape and closeOnEscape values, reassigned each render so the effect never sees a stale closure. A third ref holds the sequence number. During render, the code assigns a number when open and none exists, and clears it when closed. Writing a ref during render is allowed here because the value is only read later.

## The effect
Lines: 62-115
The effect returns early if closed. It finds the opener, using the return focus ref or the currently focused element, narrowed with instanceof HTMLElement. It registers the dialog in the stack. For a modal whose container does not already hold focus, it focuses the first focusable element or the container, without scrolling.

onKeyDown is a closure registered on the document. It ignores events when this dialog is not on top. Escape stops propagation and calls the latest handler if closing on Escape is allowed. For Tab in a modal, it reads the focusable items. With none, it keeps focus on the container. If focus is outside, it moves to the first item. Shift Tab on the first item goes to the last, and Tab on the last goes to the first, which makes the wrap.

The cleanup removes the listener and the stack entry. It restores focus to the opener only when the opener is still in the document and focus is inside the dialog, on nothing or on the body, so it does not steal focus from where the user has moved.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : open true
Open --> Trapping : modal focus moved in
Trapping --> Closed : Escape or close
Closed --> [*] : focus returned
```
