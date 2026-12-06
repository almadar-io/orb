## What this file is for
Lines: 1-78
Typography is the text atom of the renderer, and many other atoms import it. It maps a variant name to a heading or paragraph element and a theme-aware style. The imports include cn, formatValue, INLINE_TEXT_ATTR from the inline text helper, domPassthrough and useFormatContext.

TypographyVariant is a union of sixteen names from h1 to label. TypographySize adds a none member, and the comment says none means the variant's own size applies. TypographyProps extends React.AriaAttributes without the A11yProps keys, plus A11yProps. It lists variant, level, color, align, weight, size, truncate, overflow, an as prop typed keyof React.JSX.IntrinsicElements, id, className, style, format, content and children. The type keyof of the intrinsic elements map is the union of all valid tag names, so as only accepts real HTML or SVG tags.

## Style tables
Lines: 80-161
variantStyles is a Record from variant to classes, where headings use a heading-voice class. colorStyles and weightStyles are plain objects. The comment on weightStyles explains why none maps to an empty string: an atom default must not clobber the weight baked into a variant, which once made a heading render tiny.

defaultElements is a Record from variant to a tag, so body maps to p and caption maps to span. typographySizeStyles and overflowStyles complete the tables. overflowStyles is keyed by plain string, so indexing is not checked for completeness.

```mermaid
flowchart LR
A[variant] --> B[variantStyles]
A --> C[defaultElements]
D[color weight size] --> E[class tables]
B --> F[createElement]
C --> F
E --> F
```

## The component
Lines: 163-225
Typography is a React.FC. The variant is the explicit one, else a heading from level using a template literal cast, else body1. The element is the as prop or the default tag.

The body is children or content. When format is set and the body is a string or number, formatValue, defined elsewhere, turns it into a date, time, number, currency or percent string using the format context.

Like Stack, the function uses React.createElement with a variable tag. The class list merges the variant, color, weight, size and alignment. The long comment explains why truncate adds min-w-0: a flex item will not shrink below its content width otherwise, so an ellipsis would do nothing. It also explains why the code writes only truncate rather than three separate classes, since tailwind-merge would treat them as one conflict group and drop the nowrap. A truncated span becomes a block. When no children exist and content is a string, a data attribute named by INLINE_TEXT_ATTR marks the text as editable in place, built with a computed key inside a conditional spread.

## How the crate uses it
Lines: 227-227
Almost every other atom and molecule in the crate imports Typography for text, as the files for DayCell, SectionHeader and Textarea show. The displayName line names it for tools.
