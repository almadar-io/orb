## What this file is for
Lines: 1-34

FlipCard is a two sided card in the web renderer of the TypeScript shell. The header separates it from FlipContainer: the container is the raw 3D transform atom, and FlipCard adds card styling, absolute face placement and front and back content props for programs written in the lolo language.

FlipCardProps extends A11yProps. Front and back are required props typed React.ReactNode, so a caller can pass any rendered content. flipped is an optional boolean that controls the state from outside, onFlip is a callback, and height is a Tailwind class string with a documented default. The capabilities tag in the doc comment lists flashcards, quizzes and reveal cards, which other tooling uses to match user intent to this component.

## The component
Lines: 35-71

FlipCard is a plain arrow function with a typed props parameter, not React.FC. It destructures the props with defaults of false for flipped and h-64 for height and keeps the rest for the DOM.

The component keeps no state. It is a controlled component: the parent owns the flipped value and updates it in response to onFlip, which is wired to the click of the container. That keeps the flip state in one place, which suits a runtime where state lives in the program.

Inside FlipContainer there are two Box faces, each positioned absolutely to fill the container. The front face has a rotateY of zero degrees and the back face has 180 degrees. Both set backfaceVisibility to hidden, so only the face turned toward the viewer shows. The container rotates the pair, which is the 3D transform the atom provides. domPassthrough filters leftover props.

```mermaid
flowchart LR
A[FlipCard] --> B[FlipContainer]
B --> C[Front face]
B --> D[Back face]
```

## How the crate uses it
Lines: 70-71

The file ends by setting displayName. Study and quiz patterns in the renderer use FlipCard. FlipContainer, Box and cn are defined in the renderer core, and the handling of the flip click is up to the program that renders the card.

```mermaid
stateDiagram-v2
Front --> Back : click and flipped true
Back --> Front : click and flipped false
```
