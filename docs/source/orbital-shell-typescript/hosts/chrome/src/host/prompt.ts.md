## What this file is for
Lines: 1-23
This file puts Chrome's built-in Prompt API behind the on-device model port. It imports the OnDeviceModelPort type from the core package, and ChromePortError, cancelled and isAborted from errors.js.

ChromeModelSession is an interface for one Prompt API session: prompt takes text and an options object with a responseConstraint and an optional abort signal and returns a Promise of a string, clone returns a Promise of another session, and destroy frees it. ChromeLanguageModel is Chrome's LanguageModel object, with an availability method that resolves to one of four strings and a create method. PROMPT_TIMEOUT_MS is 30000, written with a numeric separator, and the comment says Chrome's model service sometimes never answers a prompt, and without a deadline that would stall every call queued behind it. ChromePromptModelOptions has an optional timeoutMs.

```mermaid
classDiagram
ChromeLanguageModel --> ChromeModelSession : create
ChromeModelSession --> ChromeModelSession : clone
```

## The model port
Lines: 24-77
chromePromptModel takes a lookup function and options and returns an OnDeviceModelPort. The lookup is called at each call, because the model can arrive after the extension starts, and an absent API reads as unavailable. The port has two methods.

availability looks up the model and returns its availability or the string unavailable. prompt looks up the model, throws a ChromePortError with code MODEL_UNAVAILABLE if there is none, checks the abort signal, and then uses ??= to keep one base session promise. The comment says each prompt gets a clone of the base session so it starts clean without paying for a new session. If cloning fails, base is cleared so the next call retries, and the error is rethrown. After cloning it checks the signal again and destroys the session if aborted.

It then builds a deadline. A new AbortController is created, and a promise that never resolves, stopped, is typed Promise of never. Inside it, a timer rejects with a ChromePortError with code TIMEOUT_ERROR and details carrying the timeout, then aborts the controller. A caller abort listener, registered with the once option, rejects with cancelled and also aborts. Promise.race lets the actual prompt call and the stopped promise compete, and the first to settle decides the result. The finally block clears the timer, removes the caller listener and destroys the session, so cleanup runs on every path.

```mermaid
sequenceDiagram
Kernel->>PromptModel: prompt text schema
PromptModel->>Session: clone base
PromptModel->>Session: prompt with constraint
Session-->>PromptModel: string
PromptModel-->>Kernel: answer
```

The host index re-exports chromePromptModel, PROMPT_TIMEOUT_MS and the option and session types. The responseConstraint is the schema the kernel passes, so the shape of the answer is the kernel's decision.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Answered : prompt resolves
Waiting --> TimedOut : timer fires
Waiting --> Cancelled : caller aborts
```
