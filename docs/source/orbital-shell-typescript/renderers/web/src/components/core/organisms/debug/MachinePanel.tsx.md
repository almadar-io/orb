## What this file is for
Lines: 1-66

MachinePanel is the live view in the runtime debugger. It draws the orbital's flow of traits with their event wires, shows one trait's lolo source, and draws that trait's state machine. By default it follows the latest transition that ran. Clicking a unit in the flow pins that trait and replays its hops, and clicking again returns to following the run.

The imports bring in schema parsing helpers from lib (programTraits, tracePlayback, describedTransitionLines, traitFlowGraph), layout primitives, IconButton, CodeBlock, state molecules, StateMachineView from the parent folder, and FlowCanvas from the avl organisms. Types such as DependencyGraph, OrbitalSchema, TraitDescription, TraitValue and TransitionTrace come from the core package.

DescribeTrait is a function type returning a promise. MachinePanelProps takes the schema, the transitions that ran, and optional describe, descriptions, behavior, replayStepMs and dependencies. When describe is absent, the panel draws the machine alone.

describedValue is an exported function: given a program trait entry and a behavior name, it returns the TraitValue to describe or null. An imported trait carries its own source behavior, while a trait the program wrote itself uses the program's behavior name.

Described is a tagged union with the statuses loading, ready and failed, each carrying only the data that status needs. Two long Tailwind strings (COLUMN and FLOW_COLUMN) set the column growth on hover, and a Replay interface holds the step and whether playback is advancing.

```mermaid
stateDiagram-v2
[*] --> loading
loading --> ready : described
loading --> failed : error
```

## State and derived values
Lines: 67-107

MachinePanel is a function component with an explicit React.ReactElement return type. useMemo computes the program's trait entries from the schema. A second memo keeps only the transitions whose trait name belongs to the program, because the registry also holds server dispatch verdicts that do not hop.

Three useState values hold the pinned trait, the replay state and a Map of described traits keyed by name. The displayed trait name is the pinned one, else the latest one that ran, else the first entry, chained with the nullish coalescing operator. From it the code finds the entry, the flow unit containing that trait, the hops for this trait, the described value and a string key of the form behavior.traits.trait. The source is taken from the provided descriptions first, otherwise from the map.

The first useEffect loads the description. It returns early when nothing needs loading, otherwise it marks the key as loading and calls describe, which returns a promise whose then handler sets ready or failed. It uses the functional form of setState and builds a new Map each time so React sees a change. The second effect advances the replay with setTimeout and returns a cleanup function that clears the timer when the effect re-runs or the component unmounts.

## Handlers and playback
Lines: 109-141

pickUnit handles a click on a flow unit. If that unit is already pinned, it unpins and clears the replay. Otherwise it finds the member trait that ran last by reversing a copy of the run list and using find, falls back to the first member, pins it, and starts a replay at step zero when that trait has hops, playing only if there is more than one. stepTo clamps a step between zero and the last hop with Math.max and Math.min. togglePlay pauses or restarts, wrapping to zero at the end.

When no entry exists the panel returns an empty message. Otherwise shown is the hops up to the current replay step, and tracePlayback turns them into the active state, the active transition and the visited states. If the lolo source is loaded and a transition fired, describedTransitionLines gives the lines to highlight.

## Layout
Lines: 143-218

The machine element is a StateMachineView given the trait level and the playback values, with followActive on and the header hidden. The code element is a nested conditional: null when there is no way to describe the trait, a CodeBlock of lolo source with highlighted lines when ready, an ErrorState on failure, and a LoadingState otherwise.

The result is a VStack with data attributes for tests (the trait, whether it is following, the replay step). A toolbar with back, play or pause, and forward icon buttons plus a RangeSlider appears only while replaying. Below it is a row of three columns: the FlowCanvas at the trait-expanded level with the flow lens, the optional code, and the machine. displayName is set at the end.

How the crate uses it: it is registered in the component registry and shown as a tab of the runtime debugger, which supplies the schema and the transitions it has recorded.
