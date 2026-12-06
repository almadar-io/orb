## What this file is for
Lines: 1-16
This file renders the law-reference-tooltip pattern, a tooltip that explains a legal reference such as a law and an article. The visible trigger is whatever children the pattern has, and the hover content shows the law, its name, a clause and a link. The drawing of the tooltip frame is not here. It uses TooltipFrame and TooltipTone from the tooltip molecule, defined elsewhere in the components folder.

LawReferenceTooltipRenderer is a unit struct, and the trait implementation returns the string law-reference-tooltip as the pattern name.

## Reading the reference
Lines: 17-35
render gets the reference object with as_object and and_then, which gives an Option of a Value. Each field is read through a closure that passes the reference to get_string: law and article default to an empty string through unwrap_or_default, and lawName, clause and link stay as Options. The position prop defaults to top. The root class merges relative and inline-block with the className prop. Using Option combinators means a missing reference simply leaves empty text.

## Trigger and content
Lines: 36-61
The trigger is an rsx fragment that renders the child patterns through view.render_child. The content is another fragment: a column with the law and article in a bold warning coloured span, the law name when present, a rule and the clause when a clause exists, and a link when one exists. The link opens in a new tab with rel noopener noreferrer, which stops the new page from reaching the opener, and its click handler stops propagation so the click does not trigger parents. The if let Some forms inside rsx show each optional part only when it exists.

## The tooltip frame
Lines: 62-78
The result is a span with the shared root attributes holding a TooltipFrame component. The props passed are the trigger, the content, the root class, a panel class string, the position, a show delay of two hundred milliseconds, no hide delay, an arrow and a foreground tone. Passing rsx fragments as props works because Element is a normal value.

```mermaid
flowchart LR
A[reference] --> B[content]
C[children] --> D[trigger]
B --> E[TooltipFrame]
D --> E
```

The registry, defined elsewhere, uses this renderer for its pattern name.
