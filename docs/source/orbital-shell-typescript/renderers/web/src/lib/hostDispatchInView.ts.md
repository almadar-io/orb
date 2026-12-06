## What this file is for
Lines: 1-6
This file holds one predicate used when a view receives the response to a host dispatch: does the response concern any trait this view owns? The doc comment lists the ways it can: the request's target trait, a trait its fanout settled or painted, or a frame it writes. A frame key is either a trait's own frame or a shared frame of the form with a dollar-shared prefix and an entity name. It imports the EventRequest and EventResponse types from core.

## The predicate
Lines: 7-18
hostDispatchInView takes the request, the response and two callbacks: owns, which says whether the view owns a trait, and ownsFrame, which says whether it owns a frame key. Passing the ownership questions as functions keeps the file free of any view state.

The checks run in order and return true at the first hit. First, a defined target trait that the view owns. Second, any key of response.states, the record of settled trait states, that the view owns; passing the owns function directly to some works because it takes a string. Third, the frames written: the code takes the response's frame operations, or an empty list, and flatMaps each op. A set op yields the keys of its record, a clear op yields nothing, and other ops yield their second element. Then ownsFrame is tested on those frame keys. Fourth, any client effect group whose trait name the view owns.

```mermaid
flowchart LR
A[target trait] --> E[view owns it]
B[response states] --> E
C[frames written] --> E
D[client effects by trait] --> E
```

The web client kernel code that applies host dispatch responses to a mounted view, defined elsewhere, uses this check to decide whether to repaint.
