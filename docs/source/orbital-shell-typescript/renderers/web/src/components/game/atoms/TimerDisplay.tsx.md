## What this file is for
Lines: 1-26
This file defines TimerDisplay, an atom that shows a time in seconds in a small badge. It is presentational: it does not count time itself. A program supplies the seconds and the running flag.

TimerDisplayProps extends the aria attributes without A11yProps, plus A11yProps. Fields are seconds, running, format as a literal union of mm:ss, ss and countdown, size, className, lowThreshold, iconAsset and displayText. The last comment says text may come from the program's presentation expression.

```mermaid
flowchart LR
A[TimerDisplayProps] --> B[TimerDisplay]
C[formatTime] --> B
D[useTranslate] --> C
```

## Sizes and formatting
Lines: 28-51
sizeMap maps each size to classes. formatTime takes seconds, a format and a translate function of the type TranslateFunction imported from core. It floors the value and clamps at zero.

The ss format returns a translated string with a count parameter, so plural and language rules live in the translation catalogue. For the others, it splits into minutes with floor division and seconds with the remainder operator, and pads the seconds to two digits with padStart. The countdown format shows minutes only when above zero and otherwise bare seconds. The default branch pads both parts, giving mm:ss.

## The component
Lines: 53-88
Defaults are 90 seconds, running true, mm:ss and md. The isLow flag is true when lowThreshold is not null, seconds is at or below it, and seconds is above zero. The loose comparison != null accepts both null and undefined.

The Box joins class names with cn. A running timer gets a green border, a low timer gets red text, a border and a pulse, and otherwise the foreground colour applies. An optional icon sits first. Then the text is displayText when given, or the formatted time. The displayName is set at the end.

```mermaid
stateDiagram-v2
[*] --> Normal
Normal --> Low : seconds at or below threshold
Low --> Normal : seconds reset
Low --> [*] : seconds zero
```

## How the crate uses it
Lines: 88-88
There is no default export. Parents, such as the game HUD, are defined elsewhere. Note that the running flag only affects the border colour here.
