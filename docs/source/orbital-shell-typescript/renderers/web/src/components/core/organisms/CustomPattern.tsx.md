## What this file is for
Lines: 1-23
CustomPattern renders free form elements styled with Tailwind classes, for custom designs in a program's UI. The header says it uses Box with the as prop to produce different element types, supports nested children, and follows the closed circuit pattern, where an action prop names the event a click emits.

It imports the event bus hook, the class helper cn, and the Box, Typography, Button and Input atoms, plus a logger and several types from the core package, including AssetUrl and EventKey.

## Allowed elements
Lines: 29-96
ALLOWED_CUSTOM_COMPONENTS is a list of element names marked as const, which makes it a readonly tuple of string literals. AllowedCustomComponent is the union derived from it with typeof and an indexed access, so the type and the list stay equal. isAllowedComponent is a type predicate: when it returns true, the compiler treats the string as an AllowedCustomComponent. It uses includes with a cast, since includes on a tuple of literals will not accept a plain string.

INTERACTIVE_ELEMENTS is a Set of button and a, and isInteractiveElement checks it. HEADING_VARIANT_MAP is a Record from each heading tag to a Typography variant.

## Props
Lines: 98-135
CustomPatternProps has a required component of the allowed union, a className, a token or tokens, text content, an action event key with a payload, children, image fields src and alt, a link href and external flag, a disabled flag, and htmlProps. The htmlProps type is the HTML attributes of an element with the A11yProps keys removed, intersected with A11yProps, so accessibility props are typed exactly once. It also has the loading, error and entity props. The token prop is declared but the function does not read it.

## The component: click handling and common props
Lines: 141-225
CustomPattern gets emit from the bus. The first check validates the element name. For an unknown name it logs a warning and renders a dashed error Box that says Unknown component.

handleClick returns for a disabled element, lets the browser follow an a link that has an href and no action, and otherwise, when an action exists, stops the default behaviour and emits UI plus the action with the payload or an empty object. The content to render is the children, or the content string when there are none, chosen with the nullish coalescing operator.

commonProps is an object typed with the same HTML attribute intersection plus a disabled field. It starts with the class names and the html props, and later code adds an onClick when there is an action or the element is interactive, and disabled flags when disabled.

## The switch on element type
Lines: 227-407
A switch on the component name picks what to render. A button becomes the Button atom with the secondary variant. The a case renders a real anchor with target and rel for external links. An img renders an image with an empty alt by default. An input becomes the Input atom, and a label or any heading, span or paragraph becomes a Typography with a variant or as value. Because the heading cases fall through one after another, they share one body. A form is a Box with as form whose submit handler prevents the default and emits the action. The list and semantic elements, ul, ol, li, header, footer, section, article, nav, main and aside, are each a Box with a semantic as value. The div case and the default share one Box.

```mermaid
flowchart LR
A[component name] --> B{allowed}
B -->|no| C[error Box]
B -->|yes| D[switch]
D --> E[Button or Input]
D --> F[Typography]
D --> G[Box as element]
```

## Recursive configs
Lines: 409-494
CustomPatternConfig describes the same data as a plain object with type custom and an array of child configs, the shape a program's render_ui effect produces. isCustomPatternConfig is a type predicate over JsonValue or the config: it checks for a non null non array object with type equal to custom. renderCustomPattern destructures a config, renders each child by calling itself with the index as the key, and returns a CustomPattern element with the rendered children. This is a recursive function over a tree.

## Exports
Lines: 496-500
The last line re-exports the allowed list under a second name, CUSTOM_COMPONENT_TYPES, using an export with as. The component gets a displayName. A pattern renderer elsewhere in the shell calls renderCustomPattern; this file does not show that call.
