## What this file is for
Lines: 1-73
This child module of sys.rs holds the desktop actions: notify, speak, brightness, volume and sleep. It starts with use super::*, so it sees everything the parent imported, including Command, Stdio, err, unsupported, object and the argument helpers. Every function is pub(super), so only sys.rs, which glob imports the module, can call them.

run_tool is the single place a tool is launched. It builds a Command with an argument array, so no shell parses anything, closes stdin, and waits for the output. A match on the result handles three cases. A successful status returns stdout as lossy UTF-8. A failed status becomes an Io error that includes the tool's stderr. A NotFound error from the spawn becomes unsupported with the message that the tool is not installed, which is how an absent tool is reported without inventing a value.

run_chain takes a slice of program and argument pairs and tries each in turn. It continues on an unsupported error and returns the first other result, so on Linux a notify can use notify-send and on macOS fall through to osascript. When no tool is installed, the error names every program tried. tool builds a pair with owned strings, and osascript builds the macOS script call. level_arg checks a number is finite and within 0 to 100, with an invalid error naming the argument. first_percent finds the first percent sign and parses the digits before it by collecting characters in reverse, then reversing them again.

```mermaid
flowchart LR
A[run_chain] --> B[run_tool]
B --> C[Command output]
B --> D[unsupported]
D --> A
```

## The actions
Lines: 75-231
notify reads a title, a body and an optional urgency limited to low, normal or critical, using a match with an or pattern bound to a name. Its chain tries notify-send and then osascript with the title and body passed as script arguments after a double dash, so they are never interpolated into script text. That is how it avoids script injection. speak chains espeak-ng, espeak and say.

brightness_get reads the Linux backlight directory and computes a rounded percent from brightness and max_brightness. brightness_set runs brightnessctl with a percent string. volume_get chains pactl, amixer and osascript and parses the answer with first_percent or as a plain number. volume_set and volume_mute are the same chains with different arguments, and mute chooses its words by a boolean. suspend chains systemctl, pm-suspend and pmset, and hibernate chains systemctl and pm-hibernate. Each returns an empty object on success.

The dispatch in sys.rs calls these after checking the desktop grant for the matching DesktopKind, so a program without that grant never reaches a tool.
