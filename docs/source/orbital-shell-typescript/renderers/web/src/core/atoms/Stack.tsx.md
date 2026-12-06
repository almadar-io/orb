## What this file is for
Lines: 1-68
Stack is the flex layout primitive. It lines up children vertically or horizontally with a consistent gap, and the file also exports VStack and HStack shorthands. It is a client component that talks to the event bus for click actions.

Four exported unions describe the choices: StackDirection, StackGap, StackAlign and StackJustify. StackProps extends React.AriaAttributes with the A11yProps keys removed, plus A11yProps. It lists direction, gap, align, justify, wrap, reverse, flex, className, style, children, an as prop of type React.ElementType, onClick, onKeyDown, id, an action typed EventKey, actionPayload and responsive. The as prop lets the caller choose the rendered tag.

## Style tables
Lines: 70-95
gapStyles, alignStyles and justifyStyles are Records from each union to Tailwind classes. Record over a union means every option must have a class.

## The Stack component
Lines: 97-173
Stack is a React.FC with defaults of vertical, medium gap, stretch alignment and start justification. The as prop is renamed to Component with a default of div, a capitalised name so it can be used as an element type.

handleClick emits UI colon action with the payload, or an empty object, then calls onClick. The direction class is chosen by nested ternaries over three flags. When responsive and horizontal, the stack is a column that becomes a row at the medium breakpoint. Reverse variants swap to the reverse flex classes. fullWidthChildren adds an arbitrary variant class when align is center, so children with a full-width class still stretch.

Instead of JSX, the function calls React.createElement with the component, a props object and the children. That is the same thing JSX compiles to, and it is useful when the tag is a variable. The props include the filtered rest, the joined classes, style, the click handler only when needed, and the keyboard, role and tabIndex props.

```mermaid
flowchart LR
A[direction and responsive] --> B[directionClass]
C[gap align justify] --> D[class tables]
B --> E[createElement]
D --> E
```

## VStack and HStack
Lines: 175-193
VStackProps and HStackProps are empty interfaces that extend StackProps with direction omitted. VStack and HStack are function components that fix the direction and spread the remaining props into Stack. The default export is Stack. Many other atoms in this folder, such as SectionHeader and LawReferenceTooltip, import VStack from this file.
