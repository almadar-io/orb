## What this file is for
Lines: 1-10
This file defines a React context through which a host that runs a program inside its own view can hear every transition the program's kernel takes. The header gives the example of a split guest's view, which hears transitions as the verification observer does, without reaching into the kernel.

It imports createContext from React and the TransitionObserver type from the shell-runtime client trait types, defined elsewhere. TransitionTap is a type alias using an indexed access type: TransitionObserver with the key onTransition, which gives the type of that method. The alias therefore always matches the observer's method signature, even if it changes. TransitionTapContext is a context whose value is a TransitionTap or undefined, with undefined as the default, meaning no tap is installed.

```mermaid
flowchart LR
A[TransitionObserver] --> B[TransitionTap]
B --> C[TransitionTapContext]
```

Hooks in the circuit folder, defined elsewhere, read this context and call the tap on each transition.
