## What this file is for
Lines: 1-29
This file is a state machine for the Cosmic Zoom view, written as a reducer for React's useReducer. The header says it manages which zoom level is shown, what is selected and the animation state. The reducer supports every level, from application through orbital and trait to transition, while the 2D cosmic view skips the orbital level by dispatching a jump action that lands directly on trait.

ZoomLevel is a union of four names. ZoomState holds the level, the selected orbital, trait and transition index, each of which may be null, an animating flag, an animation direction of in or out, and an animation target with a position and a scale or null.

## The action type
Lines: 31-48
ZoomAction is a discriminated union: every member has a type field with a string literal, and the other fields depend on it. Members cover zooming into an orbital, a trait or a transition with a target position, zooming out, animation complete, reset, switching trait, jumping to the trait circuit and selecting a trait. Comments explain the last two, added so the 2D view can skip the orbital level and so the breadcrumb has a trait name when a transition is clicked.

## Initial state
Lines: 50-62
initialZoomState is an exported constant at application level with nothing selected and no animation. RESET returns this same object.

## The reducer
Lines: 64-206
zoomReducer takes the current state and an action and returns the next state. It uses a switch on action.type, and inside each case the compiler narrows the action to the matching member, so fields like targetPosition are known to exist.

The three zoom-in cases check that the state is at the right level and not already animating, else return the state unchanged. Otherwise they set animating, direction in, a target with scale 3 and the selection. JUMP_TO_TRAIT_CIRCUIT only works from the application level and sets the level to trait at once, with no animation. SELECT_TRAIT only sets the selected trait at any level. ZOOM_OUT is ignored at application level or during an animation, and sets a direction of out with a target at scale 0.3.

ANIMATION_COMPLETE ends the animation. When zooming in, it moves one level deeper using a chained conditional: application to orbital, orbital to trait, otherwise transition. When zooming out, it goes back: transition to trait with its selection cleared, trait straight to application clearing the orbital and trait, and orbital to application. The comment says the 2D view skips the orbital level on the way back. SWITCH_TRAIT changes the selected trait at trait level without animation and clears the transition. The default case returns the state, which also keeps unknown actions harmless.

```mermaid
stateDiagram-v2
[*] --> application
application --> orbital : zoom in
orbital --> trait : zoom in
trait --> transition : zoom in
application --> trait : JUMP_TO_TRAIT_CIRCUIT
trait --> application : zoom out
```

## Breadcrumbs
Lines: 208-233
BreadcrumbSegment has an optional label, an optional translation key, optional parameters and a level. getBreadcrumbs always starts with the application crumb using a translation key, then adds a crumb for the selected orbital, trait and transition when each is set. The transition test compares to null, because index zero is a valid selection. The cosmic zoom component elsewhere runs the reducer and shows the crumbs.
