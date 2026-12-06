## What this file is for
Lines: 1-89
This file is generated data for the tailwind class merger. The header says a script named gen-tw-merge-table.mjs wrote it from the tailwind-merge 2.6.1 default config plus the web renderer's cn.ts extension, and that it must not be edited by hand. It is loaded by tw_merge.rs, the parent module, through a path attribute and a private mod named table. The use super line imports the Def and V types from that parent, so this file holds only values.

The first item is THEME, a public static slice of pairs. Each pair has a theme key, such as colors, spacing or borderRadius, and a slice of Def entries. Def::V takes a validator kind like Length or ArbitraryValue, Def::S a fixed word like card-sm or full, and Def::T a reference to another theme key, such as borderColor pointing at colors. A static with a slice of references to constants needs no allocation, and the data lives in the program binary.

The Almadar extension shows in the entries: spacing adds card-sm, card-md, card-lg, dialog and section, and borderRadius adds container, interactive and pill. These are the design system's own tokens, so conflicts between them resolve like Tailwind's own classes.

```mermaid
flowchart LR
A[THEME] --> B[Def S word]
A --> C[Def V validator]
A --> D[Def T reference]
```

## Layout groups
Lines: 91-349
CLASS_GROUPS is the main table: a public static slice of pairs of a group name and a slice of Def. Each group names one family of classes that override each other. The first groups cover layout: aspect, container, columns, the break groups, box decoration, display, float, clear, isolation and object fit and position.

The nested form Def::O holds pairs of a path prefix and an inner list. A group such as aspect uses Def::O with the prefix aspect and the words auto, square and video, so the parser can reach aspect-square by walking one dash separated part at a time. An empty string in Def::S means the prefix alone is a class, as in rounded with no suffix.

The overflow, overscroll and position groups follow, then the inset family of top, right, bottom, left, start and end, all pointing at the inset theme key. The visibility, z index and flex basis groups end this range. Because every inset group refers to the same theme entry, one edit to the theme changes them all, which is the reason Def::T exists.

## Flex, grid and spacing
Lines: 350-658
The flex groups come next: direction, wrap, the flex shorthand, grow, shrink and order. They use the same prefix plus words layout. Def::V(V::Integer) lets order-3 match through a validator instead of a word.

The grid groups cover columns, rows, start and end lines, flow and auto sizing. The col-start-end group nests a span prefix inside the col prefix, which shows Def::O inside Def::O. The gap groups point to the gap theme key, and the justify, align and place groups list their keywords.

Spacing is a long run of one line groups: p, px, py, ps, pe, pt, pr, pb and pl for padding, then the margin family the same way, then space-x and space-y with their reverse variants. Every padding group refers to the padding theme and every margin group to margin, so arbitrary values and the Almadar spacing tokens work for all of them.

## Sizing and typography
Lines: 659-900
The sizing groups are w, min-w, max-w, h, min-h, max-h and size. The w and h groups have two Def::O entries each, the standard Tailwind keywords and the Almadar additions such as icon-default, button-sm, input-lg and row-compact. Two entries for one group is how the generator carries an extension without changing the library's own list.

The typography groups start with font size, where text-display-1 and text-display-2 are extra words that conflict with text-base. Then come font smoothing, style, weight and family, the font variant numeric groups with fvn prefixes, tracking, line clamp, leading, list styles and placeholder colors. Each group is a separate key, so text-sm and text-red-500 land in different groups, font-size and text-color, and do not remove each other.

```mermaid
flowchart LR
A[font-size] --> C[text prefix]
B[text-color] --> C
D[text-alignment] --> C
```

## Text, backgrounds and gradients
Lines: 901-1191
This part holds the rest of the typography groups: text alignment, color and opacity, decoration with its style, thickness and color, underline offset, transform, overflow, wrap, indent, vertical align, whitespace, word break, hyphens and content. Several of these share the text or decoration prefix. The trie in tw_merge.rs puts them in one tree, and the group is chosen by which word or validator matches, such as left or a color.

The background groups follow: attachment, clip, opacity, origin, position, repeat, size and image. bg-position uses V::ArbitraryPosition and bg-size uses V::ArbitrarySize, so square bracket values are told apart by their label, as in a bracket with position or length before a colon. bg-image nests a gradient-to prefix with eight directions.

## Colors, radius and borders
Lines: 1192-1480
bg-color uses the colors theme, and the gradient from, via and to groups come in two forms, one for stop positions with percent or length validators and one for colors. The rounded family has a general group and one group for each side and corner, all using the borderRadius theme.

The border groups are split by what they set: width for all sides and each side, color for each side, style, opacity, collapse and spacing. Divide, outline and ring groups follow the same pattern. The shadow group has two Def::O entries, the Tailwind sizes with V::ArbitraryShadow and the Almadar elevation words such as elevation-card and elevation-dialog. The shadow-color group uses V::Any. The split between border-w and border-color is what lets border-2 and border-red-500 live together.

## Filters, transitions and cursor
Lines: 1481-1800
Opacity and blend modes come first, then the filter groups blur, brightness, contrast, drop shadow, grayscale, hue rotate, invert, saturate and sepia, each repeated for backdrop filters. Each group points to a theme key defined at the top of the file, so a number validator is written once for all.

Table groups, transitions, duration, ease, delay and animate follow, then transform, scale, rotate, translate and skew, and the transform origin keywords. The accent, appearance and cursor groups end this range. The cursor group lists many keywords as separate Def::S entries, and each entry becomes a node in the trie, so the table size grows with the vocabulary.

## Scroll, touch and interaction
Lines: 1801-1992
The scroll margin groups, from scroll-m to scroll-ml, and the scroll padding groups, from scroll-p to scroll-pl, repeat the same shape: a prefix, V::ArbitraryValue and the spacing theme. Then come the snap groups for alignment, stop, type and strictness, which share the snap prefix with different words and so are separated by their keyword lists.

The touch groups are touch, touch-x, touch-y and touch-pz. The touch-x and touch-y groups use the touch-pan prefix, and touch-pz is a plain word, touch-pinch-zoom. Their conflict rules are given at the end of the file.

## Last class groups
Lines: 1993-2045
The select, will-change, fill, stroke width, stroke, screen reader and forced color adjust groups close CLASS_GROUPS. The fill and stroke groups accept colors or the word none, written as a Def::T and a Def::S in the same list. The stroke-w group uses length and number validators, so stroke-2 is a width but stroke-red-500 is a color.

## Conflict tables
Lines: 2047-2172
CONFLICTS is a static slice of pairs: a group and the groups it overrides when it appears later in a class list. For example p overrides px, py and the four side paddings, px overrides pr and pl, and inset overrides the inset axes and sides. Margin, rounded, border width, border color, scroll margin and scroll padding follow the same shape. Some conflicts are one directional, such as font-size overriding leading, while the fvn groups and the touch groups override each other in both directions.

CONFLICT_MODIFIERS is a small table with one entry, font-size and leading, used when a class has a slash postfix like text-sm/6 that sets the line height as well. The merge function in tw_merge.rs reads both tables when it builds its conflict set. These three statics, THEME, CLASS_GROUPS and the two conflict tables, are the whole contract between the generator and the merger.

```mermaid
flowchart LR
A[CLASS_GROUPS] --> D[config trie]
B[CONFLICTS] --> E[conflict map]
C[CONFLICT_MODIFIERS] --> E
D --> F[tw_merge]
E --> F
```
