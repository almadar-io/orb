## What this file is for
Lines: 1-61
AgentChatFeed is the conversation view of the in-app assistant. The header says messages appear as bubbles by sender with a time, each turn's tool and model steps fold behind one Worked through N steps disclosure, replies carry a copy action, days are separated, and the feed follows new messages only while the reader is at the bottom, otherwise it shows a New messages cue. Raw LLM responses sit behind a switch inside the steps, remembered per host.

It reuses AgentActivityRow, AgentThinkingRow and activityRowFacts from AgentActivityFeed. AgentChatFeedProps has activities already filtered by the host, an emptyTitle, a localStorage key for the raw switch, an idPrefix, working, toolLabels and className. AgentToolLabel pairs a tool and a label. LabelOf is a function type alias. ChatTurn is a private interface with an optional request, steps, replies and a start time.

FOLLOW_SLACK_PX is a constant of 48 that says how near the bottom still counts as at the bottom. readFlag reads a boolean from localStorage inside try and catch, returning false if storage is blocked. Catch handles the exception, which is how this code deals with a failure that has no Result type.

```mermaid
flowchart LR
A[AgentChatFeed] --> B[TurnSteps]
A --> C[DaySeparator]
A --> D[CopyReply]
B --> E[StepRows]
```

## Grouping and small helpers
Lines: 63-147
isUserMessage and isReply classify an activity. A reply is a non user message or an error. groupTurns folds the list into turns. A user message or an empty list starts a turn: the steps array starts empty for prompts and replies and otherwise holds the activity, and replies gets the activity when it is a reply. Later items go to replies or steps of the current turn. The conditional spreads add request only when it exists.

dayKey uses toDateString to compare calendar days, and messageText returns the content only for messages. DaySeparator compares the key to today and yesterday, computed by subtracting a day in milliseconds, and otherwise formats the date with toLocaleDateString. Time prints a locale time. CopyReply keeps a copied flag, writes to navigator.clipboard through optional chaining, and resets after 1500 milliseconds with window.setTimeout. useCallback memoises the handler by its text dependency.

## Steps inside a turn
Lines: 149-198
StepRows removes successful tool results that have a declared label, because the labelled call row already says it was done. It then computes facts and maps to AgentActivityRow with a toolLabel from labelOf.

TurnSteps holds an open flag. It hides llm_response rows unless the raw switch is on, counts tool steps, and returns null when there is nothing to show. A function returning React.ReactElement or null lets a component render nothing. A ghost Button toggles open and sets aria-expanded. When open, a bordered column holds the raw switch, only if raw responses exist, and the step rows.

```mermaid
stateDiagram-v2
[*] --> Folded
Folded --> Open : click steps
Open --> Folded : click steps
```

## The feed and its scroll behavior
Lines: 200-247
AgentChatFeed builds labelOf with useMemo: a Map from tool name to label, and a function that looks up labels only for tool_call and tool_result. showRawLlm starts from readFlag through a lazy useState initializer. Three refs exist: the scroller, the end marker and atBottomRef, which stores a value that must not cause a render.

handleToggle writes the choice to state and to localStorage, ignoring failures in a catch with a comment. onScroll measures the distance to the bottom with scrollHeight minus scrollTop minus clientHeight, compares it to the slack, and clears the unseen flag when at bottom. jumpToLatest scrolls and resets. A useEffect on the activity count and working scrolls to the end if the reader was at bottom, and otherwise sets unseen so the cue appears. When there is nothing, an EmptyState is shown.

```mermaid
stateDiagram-v2
[*] --> Following
Following --> Reading : scroll up
Reading --> Unseen : new activity
Unseen --> Following : jump to latest
Reading --> Following : scroll to bottom
```

## Rendering turns
Lines: 249-313
The scroller Box has role log and aria-live polite. For each turn it decides whether to show a day separator by comparing with the previous turn, and whether the turn is live: the last, with working true and no replies yet. A live turn shows its steps open through StepRows, while other turns use TurnSteps. The request, replies and times are laid out in VStacks. Replies with message type get a copy button. After the turns come the thinking row and the end marker.

When unseen is true, a floating button with an arrow-down icon calls jumpToLatest. displayName is set on the last line.

## How the rest of the crate uses it
Lines: 313-313
The file exports AgentChatFeed, AgentChatFeedProps and AgentToolLabel. Hosts mount it in an assistant panel and pass the manifest-selected activities. The manifest, the translation keys and the TraceActivity type are defined elsewhere.
