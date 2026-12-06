## What this file is for
Lines: 1-4
This file declares the types for author-supplied explanations on AVL diagrams. The header says an author can attach a note to a state, to a transition event and to an effect type, and that a diagram shows the note in a popover on hover or focus. It holds only interfaces, no runtime code. It sits in the web renderer's lib folder next to the other avl files, which are the diagram layout and conversion modules.

## The note type
Lines: 6-11
AvlNote has an optional title, a short heading, and a required body, the explanation. An interface describes the shape of an object, and a question mark after a field name makes it optional, so a note can be a body alone.

## The annotation map
Lines: 13-20
AvlAnnotations has three optional records. states is keyed by state name, transitions by transition event and effects by effect type, with a persist effect given as an example. Each is a Record from string to AvlNote, a type for an object used as a dictionary. Because all three are optional, a diagram can annotate only what it cares about.

```mermaid
classDiagram
AvlAnnotations --> AvlNote : states
AvlAnnotations --> AvlNote : transitions
AvlAnnotations --> AvlNote : effects
```

## How the crate uses it
Lines: 20-20
Diagram components import these types to accept annotations as input and to look a note up by name when drawing a popover. Which components do so is defined elsewhere.
