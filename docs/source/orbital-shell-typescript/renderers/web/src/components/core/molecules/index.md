# components/core/molecules

This folder holds the general molecules of the web renderer: about 130 components that are each built from atoms and do one job. They cover forms, lists and tables, charts, overlays, navigation, document tools, wizards, marketing blocks and more. Most are pure render: data comes in through props and user actions go out as declared events.

## Where it sits

```mermaid
flowchart LR
  atoms[src/core atoms]
  hooks[src/core hooks]
  mol[core/molecules]
  org[core/organisms]
  patterns[patterns]
  atoms --> mol
  hooks --> mol
  mol --> org
  mol --> patterns
```

Arrows point from a thing to the things that use it. Molecules import [atoms](../../../core/atoms/index.md) such as Box, Button, Icon and Typography, and hooks such as `useEventBus` and `useTranslate` from [`src/core`](../../../core/index.md). Organisms in [`../organisms/`](../organisms/index.md) compose them, and the barrel feeds the pattern surface. The parent is [`components/core`](../index.md).

## What it does, in plain terms

Each file defines one component and its props type. A few define small families, such as the three form layout components in `FormSection.tsx` or the wizard trio. Components that talk to the program do it through the event bus: they take an event name as a prop and emit it with a payload, they do not call program logic.

The barrel [`index.ts`](index.ts.md) lists everything in groups: base molecules, migrated molecules, markdown, quiz, calendar, forms, game and learning re-exports, graph and map views, interaction molecules, decorative patterns, community and document molecules, and the documentation set.

## Key concepts

- **Pure UI molecule.** Several headers use this phrase: no entity binding, data arrives as props.
- **Declared event.** A prop naming an event the component emits through `useEventBus`, for example a refresh or a page change.
- **Presence.** Overlays such as Modal, Popover and Drawer rely on the shared enter and exit animation from the atoms.
- **Portal.** Menus, tooltips and popovers draw outside the normal tree, using the themed portal helper from `lib`.
- **GridPicker.** A base chooser (search, category chips, scrolling grid). `EmojiPicker`, `IconPicker` and `AssetPicker` build on it.
- **Doc set.** `DocBreadcrumb`, `DocPagination`, `DocSearch`, `DocSidebar` and `DocTOC`, the public surface for documentation pages.

## How the code is organised

| Kind | Examples |
|---|---|
| Layout | [Container](Container.tsx.md), [Flex](Flex.tsx.md), [Grid](Grid.tsx.md), [SimpleGrid](SimpleGrid.tsx.md), [Split](Split.tsx.md), [Section](Section.tsx.md), [Card](Card.tsx.md) |
| Forms and inputs | [FormField](FormField.tsx.md), [FormSection](FormSection.tsx.md), [InputGroup](InputGroup.tsx.md), [NumberStepper](NumberStepper.tsx.md), [TagInput](TagInput.tsx.md), [SearchInput](SearchInput.tsx.md), [RelationSelect](RelationSelect.tsx.md), [RichTextEditor](RichTextEditor.tsx.md), [SignaturePad](SignaturePad.tsx.md), [UploadDropZone](UploadDropZone.tsx.md) |
| Pickers | [GridPicker](GridPicker.tsx.md), [EmojiPicker](EmojiPicker.tsx.md), [IconPicker](IconPicker.tsx.md), [AssetPicker](AssetPicker.tsx.md), [DateRangePicker](DateRangePicker.tsx.md) |
| Survey | [LikertScale](LikertScale.tsx.md), [MatrixQuestion](MatrixQuestion.tsx.md), [StarRating](StarRating.tsx.md), [BranchingLogicBuilder](BranchingLogicBuilder.tsx.md) |
| Lists and tables | [DataList](DataList.tsx.md), [DataGrid](DataGrid.tsx.md), [TableView](TableView.tsx.md), [SortableList](SortableList.tsx.md), [SwipeableRow](SwipeableRow.tsx.md), [Pagination](Pagination.tsx.md) |
| Charts and data views | [Chart](Chart.tsx.md), [LineChart](LineChart.tsx.md), [ChartLegend](ChartLegend.tsx.md), [StatDisplay](StatDisplay.tsx.md), [Meter](Meter.tsx.md), [GraphView](GraphView.tsx.md), [GraphCanvas](GraphCanvas.tsx.md), [MapView](MapView.tsx.md), [Gantt](Gantt.tsx.md), [CalendarGrid](CalendarGrid.tsx.md) |
| Overlays | [Modal](Modal.tsx.md), [Drawer](Drawer.tsx.md), [SidePanel](SidePanel.tsx.md), [Popover](Popover.tsx.md), [Tooltip](Tooltip.tsx.md), [Menu](Menu.tsx.md), [ConfirmDialog](ConfirmDialog.tsx.md), [Lightbox](Lightbox.tsx.md), [CommandPalette](CommandPalette.tsx.md) |
| Navigation | [Tabs](Tabs.tsx.md), [Breadcrumb](Breadcrumb.tsx.md), [Navigation](Navigation.tsx.md), [Sidebar](Sidebar.tsx.md), [Header](Header.tsx.md), [PageHeader](PageHeader.tsx.md), [ActivityRail](ActivityRail.tsx.md) |
| Status and feedback | [Alert](Alert.tsx.md), [Toast](Toast.tsx.md), [EmptyState](EmptyState.tsx.md), [ErrorState](ErrorState.tsx.md), [LoadingState](LoadingState.tsx.md), [Skeleton](Skeleton.tsx.md), [ErrorBoundary](ErrorBoundary.tsx.md) |
| Onboarding and wizards | [Coachmark](Coachmark.tsx.md), [OnboardingSpotlight](OnboardingSpotlight.tsx.md), [WizardContainer](WizardContainer.tsx.md), [WizardNavigation](WizardNavigation.tsx.md), [WizardProgress](WizardProgress.tsx.md) |
| Documents and versions | [DocumentPanel](DocumentPanel.tsx.md), [DocumentViewer](DocumentViewer.tsx.md), [DocumentDetails](DocumentDetails.tsx.md), [ContentRenderer](ContentRenderer.tsx.md), [FileTree](FileTree.tsx.md), [VersionDiff](VersionDiff.tsx.md), [CommitRow](CommitRow.tsx.md), [ChangeList](ChangeList.tsx.md) |
| Learning content | [QuizBlock](QuizBlock.tsx.md), [BloomQuizBlock](BloomQuizBlock.tsx.md), [ActivationBlock](ActivationBlock.tsx.md), [ConnectionBlock](ConnectionBlock.tsx.md), [ReflectionBlock](ReflectionBlock.tsx.md) |
| Marketing and decoration | [FeatureCard](FeatureCard.tsx.md), [FeatureGrid](FeatureGrid.tsx.md), [SocialProof](SocialProof.tsx.md), [AnimatedCounter](AnimatedCounter.tsx.md), [GeometricPattern](GeometricPattern.tsx.md), [EdgeDecoration](EdgeDecoration.tsx.md) |
| Agent and program views | [AgentChatFeed](AgentChatFeed.tsx.md), [AgentActivityFeed](AgentActivityFeed.tsx.md), [GuestView](GuestView.tsx.md), [JazariStateMachine](JazariStateMachine.tsx.md), [PropertyInspector](PropertyInspector.tsx.md), [NodeSlotEditor](NodeSlotEditor.tsx.md) |
| Sub-folders | `import/` holds three import-flow molecules ([ImportSourcePicker](import/ImportSourcePicker.tsx.md), [ImportPreviewTree](import/ImportPreviewTree.tsx.md), [ImportProgress](import/ImportProgress.tsx.md)). `markdown/` holds [MarkdownContent](markdown/MarkdownContent.tsx.md), [CodeBlock](markdown/CodeBlock.tsx.md), [BufferCodeBlock](markdown/BufferCodeBlock.tsx.md), [MermaidDiagram](markdown/MermaidDiagram.tsx.md) and [SelectionAnnotator](markdown/SelectionAnnotator.tsx.md). |
| Support | [index.ts](index.ts.md), [useDataDnd](useDataDnd.tsx.md) (drag and drop shared by DataList and DataGrid), [emojiItems](emojiItems.ts.md). |

## Reading order

1. [`index.ts`](index.ts.md), for the grouped surface.
2. [`Modal.tsx`](Modal.tsx.md), a typical overlay built from atoms and hooks.
3. [`DataList.tsx`](DataList.tsx.md), then [`DataGrid.tsx`](DataGrid.tsx.md), the schema-driven list and card grid.
4. [`GridPicker.tsx`](GridPicker.tsx.md), then [`IconPicker.tsx`](IconPicker.tsx.md), to see one base reused.
5. [`markdown/CodeBlock.tsx`](markdown/CodeBlock.tsx.md), the code viewer and editor.
6. [`WizardContainer.tsx`](WizardContainer.tsx.md), for a molecule that emits events through the bus.

## For contributors

**Declared events only.** A molecule that needs to tell the program something takes an event name as a prop and emits it through `useEventBus`. It does not decide what happens next.

**Keep molecules free of entity binding.** If a component needs one, it belongs in [`../organisms/`](../organisms/index.md). The organisms barrel notes that several components moved here for that reason.

**Adding one.** Add the file, then export it and its props type in `index.ts`. Reuse atoms for markup where one exists. Run pattern sync so the registry sees it.

**Tests.** The `__tests__` folder here, and one in `markdown/`, hold the tests. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
