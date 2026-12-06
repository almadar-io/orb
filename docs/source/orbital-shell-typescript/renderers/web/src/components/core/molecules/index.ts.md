## What this file is for
Lines: 1-56
This is the barrel for the whole molecules folder of the web renderer. It has no logic: it re-exports components and their prop types from sibling files so other code can import them from one path. It uses the inline type modifier on type names, which marks them as erased at compile time.

The first lines export base molecules such as ErrorBoundary, JsonTreeEditor, FileTree, FormField and the loading, empty and error states. A group marked migrated molecules follows: Accordion, Alert, Breadcrumb, Modal, Pagination, Popover, Tabs, Toast, Tooltip, Drawer and many more. One line renames on export: Card is exported as ActionCard, with its props renamed to ActionCardProps, so it does not clash with a primitive of the same name. The last lines of this part export WizardProgress and WizardNavigation.

```mermaid
flowchart LR
A[index] --> B[base molecules]
A --> C[migrated molecules]
A --> D[Wizard parts]
```

## Markdown, quiz, calendar and form molecules
Lines: 57-121
The markdown group exports MarkdownContent and a long list from CodeBlock: the component, several types, and helper functions such as toCodeLanguage, registerCodeLanguageLoader, preloadCodeHighlighter, applyCompletion and applySuggestions. Mixing value exports and type exports in one statement is normal for this style.

Next come QuizBlock, ScaledDiagram, CalendarGrid, Gantt, the inspection form molecules including ViolationAlert, FlipCard, the pickers (GridPicker, AssetPicker, IconPicker, EmojiPicker), and chart molecules such as DateRangePicker, ChartLegend, LineChart and ProgressDots.

## Game, learning and visualization molecules
Lines: 122-206
The line export star from the game molecules path re-exports everything the game molecules folder exports. Export star forwards all names, which is shorter but hides what is forwarded. The learning canvases (MathCanvas, PhysicsCanvas, BiologyCanvas, ChemistryCanvas, AlgorithmCanvas, AlgoGraphCanvas) come from a sibling learning folder with their data types.

After that are GraphView, MapView, AnnotatedMedia, and a set of interaction molecules: NumberStepper, StarRating, UploadDropZone, Lightbox, DataGrid, DataList, TableView, StatDisplay, Meter, SwipeableRow, SortableList, Carousel, PullToRefresh, FeatureCard, FeatureGrid, AnimatedCounter, SocialProof and TagInput.

## Pattern, community and document molecules
Lines: 207-243
Decorative molecules GeometricPattern and EdgeDecoration come first. A group labelled Phase 10 holds generic primitives: VoteStack, LikertScale, MatrixQuestion, QrScanner, OptionConstraintGroup and PositionedCanvas, with constants such as DEFAULT_LIKERT_OPTION_KEYS. Another group holds molecules demoted from organisms: RichTextEditor with sanitizeRichHtml, DocumentPanel, DocumentDetails, ReplyTree, BranchingLogicBuilder, CommitRow, ChangeList and VersionDiff. For VersionDiff, the type DiffLine is exported under the name VersionDiffLine, so it does not collide with the DiffLine exported by CodeBlock.

The documentation molecules (DocBreadcrumb, DocPagination, DocSearch, DocSidebar, DocTOC) are noted in a comment as public surface for std behaviors. GradientDivider, BehaviorView and ModuleCard, the last two from the avl folder, close this part.

## Relocated molecules and the end of the file
Lines: 245-343
A group relocated from organisms holds presentational molecules: PageHeader, FormSection with FormLayout and FormActions, PropertyInspector, Header, Navigation, Section, Sidebar, Split, ConfirmDialog, WizardContainer, OrbitalVisualization, JazariStateMachine, ContentRenderer, Chart, SignaturePad, DocumentViewer and GraphCanvas. The line export star from the import folder follows, which forwards the three import molecules.

The learning-science blocks (ActivationBlock, ReflectionBlock, ConnectionBlock, BloomQuizBlock) are exported next. Two lines use export type only, for LessonSegment and LessonUserProgress from the organisms SegmentRenderer, which means only the types cross the boundary. parseMarkdownWithCodeBlocks comes from a lib helper. The file ends with FloatingToolbar, the agent activity feed pieces (AgentActivityFeed, AgentActivityRow, AgentThinkingRow, activityRowFacts, groupIntoConversations) and AgentChatFeed.

The rest of the renderer imports its molecules through this file. The pieces themselves are defined in the files named in each path.
