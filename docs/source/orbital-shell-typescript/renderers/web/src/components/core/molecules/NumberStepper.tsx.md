## What this file is for
Lines: 1-48

This file defines NumberStepper, a small control with a minus button, a number and a plus button. It sits in the web renderer's molecules folder and composes the Icon atom with two native button elements. It can report changes through a direct callback or through the event bus, so it works both inside plain React code and inside an Orbital page.

useSafeEventBus wraps useEventBus in a try and catch. If the hook throws because no provider is mounted, the wrapper returns a stub object whose emit and on do nothing. This is error handling by fallback value: the component keeps working outside a runtime, for example in a story.

NumberStepperSize is a union of three string literals. NumberStepperProps extends A11yProps and lists value, min, max, step, size, disabled, onChange, action, actionPayload, className and label. The action field has the type EventEmit of an object with a numeric value, which names the event to emit. The JSDoc tags at-accessibleName and at-payloadFor are annotations read by tooling defined elsewhere.

```mermaid
flowchart LR
A[NumberStepperProps] --> B[onChange]
A --> C[action]
C --> D[useSafeEventBus]
A --> E[NumberStepperSize]
```

## Size table and constants
Lines: 49-69

sizeStyles is a Record keyed by the size union, so each size must define the three class strings for the button, the text and the icon. LONG_PRESS_DELAY of 400 milliseconds and LONG_PRESS_INTERVAL of 100 are module constants for press-and-hold repeat.

## Emitting a change and long press
Lines: 70-143

The component is a React.FC with defaults, such as step of one and value of zero. Two useRef objects hold timer handles. Their type is ReturnType of setInterval or setTimeout, which stays correct whether the environment types timers as numbers or objects. A ref keeps a value between renders without causing a new render.

isAtMin and isAtMax are computed on each render and compare only when the bound is defined.

emitChange is wrapped in useCallback with a dependency list. It snaps the new value to the step by dividing, rounding and multiplying, then clamps it between min and max, using minus and plus Infinity as defaults through the nullish operator. It calls onChange with optional call syntax, which does nothing when the function is undefined, and when action is set it emits UI: plus the action name with the extra payload spread and the final value last, so the value wins.

startLongPress sets a timeout that, after the delay, starts an interval repeating emitChange. stopLongPress clears both and nulls the refs. A useEffect returns stopLongPress as cleanup so no timer outlives the component. handleDecrement and handleIncrement do nothing at their bounds.

The interval callback captures the value from the render in which the press started, so repeated steps are computed from that value.

```mermaid
stateDiagram-v2
[*] --> startLongPress : onMouseDown
startLongPress --> intervalRef : LONG_PRESS_DELAY
intervalRef --> stopLongPress : onMouseUp
stopLongPress --> [*]
```

## The rendered group
Lines: 144-227

The root div has role group, and its aria-label falls back from the passed label to a translated default. Each button has type button so it never submits a form, and uses mouse and touch handlers to start and stop long press. disabled is true when the whole control is disabled or when the bound is reached. The center span has aria-live polite and aria-atomic so screen readers announce the new value as a whole.

The class lists are written with cn, with Tailwind classes and CSS variables for borders and focus rings, and the size table supplies the dimensions.

How other code uses NumberStepper is defined elsewhere. Within this file, it is a leaf component with both a callback path and an event-bus path.
