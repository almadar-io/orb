## What this file is for
Lines: 1-39

This file defines QuizBlock, a small card that shows a quiz question and hides the answer until the reader asks for it. The header says it emits no events and is not entity aware, so all interaction is local. It sits in the web renderer's molecules folder and uses the Card molecule from a sibling file, plus VStack, HStack, Typography, Button, Icon and Box atoms and an icon from the lucide-react library.

The doc comment on the props interface carries a capabilities tag with a list of phrases such as multiple-choice quiz and knowledge check. Tooling outside this file reads such tags to describe the pattern, though the comment text describes answer choices that this component does not actually render; it shows one question and one answer.

QuizBlockProps extends A11yProps and adds question, answer and className, all strings.

```mermaid
flowchart LR
A[QuizBlockProps] --> B[question]
A --> C[answer]
A --> D[A11yProps]
```

## The component
Lines: 40-85

QuizBlock is a React.FC that destructures the props and keeps the rest. It reads the translate function and holds one boolean in useState, revealed, starting false.

The Card receives the passthrough attributes and classes, joined with cn. The question row has a HelpCircle icon passed through the icon prop, which accepts an icon component, and the question text.

The answer is rendered with a ternary that gives either a Box or null. Returning null makes React render nothing. A ghost Button toggles revealed with a functional update, r mapped to not r, so it does not depend on the stale value. Its label and chevron icon switch with the state, where the icon is given by name here, unlike the question icon, which is a component. Both forms are accepted by the Icon atom.

The file has a single named export plus a displayName. Pages that embed quizzes in content are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> revealed : setRevealed toggle
revealed --> [*] : setRevealed toggle
```
