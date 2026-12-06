## What this file is for
Lines: 1-38
Icon is the main icon atom of the web renderer. The header explains that it renders from the active icon family, with canonical names in lucide kebab-case, and that it can be called with an icon component or a name. The use client directive and imports follow: A11yProps, domPassthrough, the LucideIcon type, HelpCircle, resolveLucideByName, cn, the family helpers and ColorToken.

Three types are exported: IconSize, IconAnimation, and a re-export of ColorToken using export type. IconInput is a union of LucideIcon and string, with a long comment saying it is the one type for every icon prop, so that tools can offer an icon picker.

## Resolving names
Lines: 40-64
colorTokenClasses is a Record from color tokens to Tailwind text classes. resolvedCache is a module-level Map from name to icon component, so repeated lookups are cheap. resolveIcon checks the cache, otherwise calls resolveLucideByName, stores the result and returns it. Because the map lives at module scope, it is shared by every component instance.

```mermaid
flowchart LR
A[resolveIcon] --> B[resolvedCache]
B -->|miss| C[resolveLucideByName]
C --> B
```

## Props and class tables
Lines: 66-101
IconProps extends A11yProps and lists icon, name, size, color, animation, className, strokeWidth and style, each documented. Two more Record tables map sizes and animations to classes. An empty string means no class for the none animation.

## The component
Lines: 103-189
Icon is a React.FC with defaults of md size and no animation. The comments explain three edge cases. A string icon is treated as a name. An empty string icon counts as unset so name still wins. A stroke width of zero counts as unset, because zero would hide the icon.

Hooks supply the family and a ref to the SVG. useMemo caches the resolved component and recomputes only when its inputs change. The inline style spreads a theme stroke variable only when no explicit stroke exists, then the caller style. The color is looked up with the in operator, which checks for a key, and otherwise used as a raw class string.

Three return paths follow: a direct component, a named component, and a HelpCircle fallback. Each passes the ref, class, stroke and style and spreads domPassthrough of the rest. FilterPill and GameIcon in the same folder build on Icon and its types.
