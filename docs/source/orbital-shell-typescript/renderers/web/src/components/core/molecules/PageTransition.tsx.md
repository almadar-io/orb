## What this file is for
Lines: 1-41

This file defines PageTransition, a wrapper that replays an enter animation each time the page location changes, without remounting its children. Because the children stay mounted, their state survives. It sits in the web renderer's molecules folder, and it is router-agnostic: the consumer passes a key string such as the page path.

The header explains nesting. The innermost transition owns the animation, so a layout's content region wraps its children in a PageTransition and the outer one, in the preview host, steps aside. That way the sidebar and top bar do not re-animate.

The file defines PAGE_IN, the class name of the animation. ClaimPageTransition is a function type that returns a release function. PageTransitionScopeContext is a React context that carries a claim function or null. A context lets a component provide a value to everything below it without passing props.

PageTransitionProps extends A11yProps with a required locationKey, children and a className.

```mermaid
flowchart LR
A[PageTransition] -->|claimEnclosing| B[PageTransitionScopeContext]
B --> C[claim]
C --> A
```

## The component
Lines: 42-75

The component reads the enclosing claim function with useContext. It keeps a count of claims by inner transitions in useState. claim is a useCallback with a type argument, and it increments the count, then returns a function that decrements it, using the functional update form so it never reads stale state.

A useLayoutEffect calls the enclosing claim function and returns its release, so cleanup happens on unmount. A layout effect runs before the browser paints, which the comment says is needed so a claimed host never paints its own animation. The call uses optional chaining, since the enclosing value may be null.

owns is true when no inner transition claimed this one and motion is enabled, as reported by isMotionEnabled. A ref to the div and a ref holding the last key follow. A second layout effect compares the key and returns if it is unchanged. Otherwise it stores the new key and, when the element exists and this transition owns the animation, it removes the class, reads offsetWidth to force a reflow, and adds the class again. Reading a layout property in that way forces the browser to flush styles, so the animation restarts.

The returned tree is a Provider with the claim function, around a Box carrying a data attribute that says owner or claimed, and the animation class only when it owns. Which layouts mount it is defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> owner : claims zero
owner --> claimed : inner claim
claimed --> owner : release
```
