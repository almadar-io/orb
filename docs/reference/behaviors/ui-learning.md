<!-- Generated from the Orb site docs (/docs/reference/behaviors/ui-learning) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Learning instruments

43 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-learn-arrangement`

Put things in order: an ordering game where the learner lines items up from first to last, smallest to largest or closest to farthest (the steps of a process, events in time, objects ranked by size, distance or speed) and then checks the order. Generic build-an-ordering-then-grade instrument — a config-declared roster of items (each with a correct position index and an optional hint) is tapped one at a time from a remaining-items button row onto a growing sequence of ordered slots rendered on a math-canvas; a tapped item becomes unavailable, an Undo button removes the last placement, and once every slot is filled a Check button grades the arrangement with per-slot correct/wrong coloring, a score readout, and a verdict badge. Retry clears the placements and keeps the same roster. Item vocabulary is entirely config-declared, so the same mechanism serves any ordering task (process steps, chronology, procedure, ranking) standalone. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnArrangement from "std/behaviors/std-learn-arrangement"
```

Entity: `LearnArrangementScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnArrangementModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `PLACE`, `UNDO`, `CHECK`, `RETRY` | `ARRANGEMENT_SCENE`, `ARRANGEMENT_CHECKED`, `ARRANGEMENT_RESET`, `LEARN_ROUND_COMPLETE` |
| `LearnArrangementSim` | `ARRANGEMENT_SCENE`, `PLACE`, `UNDO`, `CHECK`, `RETRY` | `PLACE_PICKED`, `UNDO_PRESSED`, `CHECK_PRESSED`, `RETRY_PRESSED` |
| `LearnArrangementRasm` | `ARRANGEMENT_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `FIRE`, `REPAINT` | `FIRE`, `REPAINT`, `PLACE_PICKED`, `UNDO_PRESSED`, `CHECK_PRESSED`, `RETRY_PRESSED`, `RASM_PAINT`, `RASM_EXTENT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnArrangementModel` | `items` | `[LearnArrangementItem]` | Items |
| `LearnArrangementModel` | `matchMode` | `string` | Match Mode |
| `LearnArrangementModel` | `rosterSource` | `string` | Roster Source |
| `LearnArrangementModel` | `title` | `string` | Title |
| `LearnArrangementSim` | `animate` | `boolean` | Animate |
| `LearnArrangementSim` | `checkLabel` | `string` | Check Button Label |
| `LearnArrangementSim` | `correctColor` | `string` | Correct Slot Color |
| `LearnArrangementSim` | `emptySlotColor` | `string` | Empty Slot Color |
| `LearnArrangementSim` | `height` | `number` | Height |
| `LearnArrangementSim` | `incorrectColor` | `string` | Incorrect Slot Color |
| `LearnArrangementSim` | `interactive` | `boolean` | Interactive |
| `LearnArrangementSim` | `pendingColor` | `string` | Pending Slot Color |
| `LearnArrangementSim` | `retryLabel` | `string` | Retry Button Label |
| `LearnArrangementSim` | `slotBorderColor` | `string` | Slot Border Color |
| `LearnArrangementSim` | `slotFontSize` | `string` | Slot Text Size |
| `LearnArrangementSim` | `slotHeight` | `number` | Slot Height (px) |
| `LearnArrangementSim` | `slotLeft` | `number` | First Slot X (px) |
| `LearnArrangementSim` | `slotSpacing` | `number` | Slot Spacing (px) |
| `LearnArrangementSim` | `slotTextColor` | `string` | Slot Text Color |
| `LearnArrangementSim` | `slotWidth` | `number` | Slot Width (px) |
| `LearnArrangementSim` | `slotY` | `number` | Slot Row Y (px) |
| `LearnArrangementSim` | `summary` | `string` | Concept |
| `LearnArrangementSim` | `undoLabel` | `string` | Undo Button Label |
| `LearnArrangementSim` | `width` | `number` | Width |
| `LearnArrangementRasm` | `buttonHeight` | `number` | Minimum Button Height (px) |
| `LearnArrangementRasm` | `captionHeight` | `number` | Caption Height (px) |
| `LearnArrangementRasm` | `checkLabel` | `MessageKey` | Check Button Label |
| `LearnArrangementRasm` | `gap` | `number` | Gap (px) |
| `LearnArrangementRasm` | `id` | `string` | Id |
| `LearnArrangementRasm` | `pad` | `number` | Padding (px) |
| `LearnArrangementRasm` | `retryLabel` | `MessageKey` | Retry Button Label |
| `LearnArrangementRasm` | `slotHeight` | `number` | Slot Height (px) |
| `LearnArrangementRasm` | `slotWidth` | `number` | Slot Width (px) |
| `LearnArrangementRasm` | `summary` | `string` | Concept |
| `LearnArrangementRasm` | `titleHeight` | `number` | Title Height (px) |
| `LearnArrangementRasm` | `undoLabel` | `MessageKey` | Undo Button Label |
| `LearnArrangementRasm` | `verdictHeight` | `number` | Minimum Verdict Height (px) |
| `LearnArrangementRasm` | `z` | `number` | Z |

### `std-learn-circuit`

Generic DC circuit solver — a voltage source drives a config-declared list of resistors wired in series or in parallel, optionally through a capacitor for an RC transient. Steady state (total resistance, source current, each resistor's voltage drop and current, source power) is recomputed on every slider move; with a capacitor the capacitor voltage charges toward the source with time constant tau = R·C, one Euler step per tick, drawn live as a trace beside a bar per resistor showing its voltage share. Every name, unit and value is config-declared, so one mechanism serves a voltage divider, a current divider, a charging capacitor or a heater bank. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnCircuit from "std/behaviors/std-learn-circuit"
```

Entity: `CircuitScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CircuitSim` | `MODE_SELECTED`, `SOLVE`, `SET_R`, `TOGGLE_RUN`, `RUN`, `PAUSE`, `RESET`, `ADVANCE` | `SOLVE`, `ADVANCE`, `RUN_TOGGLED`, `SIM_RESET`, `RESISTANCE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CircuitSim` | `autoRun` | `boolean` | Auto Run |
| `CircuitSim` | `barWidth` | `number` | Bar Width |
| `CircuitSim` | `capacitance` | `number` | Capacitance |
| `CircuitSim` | `capacitorColor` | `string` | Capacitor Color |
| `CircuitSim` | `capacitorLabel` | `string` | Capacitor Label |
| `CircuitSim` | `currentLabel` | `string` | Current Label |
| `CircuitSim` | `currentUnit` | `string` | Current Unit |
| `CircuitSim` | `doneLabel` | `string` | Done Label |
| `CircuitSim` | `dt` | `number` | Time Step |
| `CircuitSim` | `duration` | `number` | Duration |
| `CircuitSim` | `gridStep` | `number` | Grid Step |
| `CircuitSim` | `height` | `number` | Chart Height |
| `CircuitSim` | `matchMode` | `string` | Match Mode |
| `CircuitSim` | `pauseLabel` | `string` | Pause Label |
| `CircuitSim` | `pausedLabel` | `string` | Paused Label |
| `CircuitSim` | `powerLabel` | `string` | Power Label |
| `CircuitSim` | `powerUnit` | `string` | Power Unit |
| `CircuitSim` | `resetLabel` | `string` | Reset Label |
| `CircuitSim` | `resistanceUnit` | `string` | Resistance Unit |
| `CircuitSim` | `resistors` | `[CircuitResistor]` | Resistors |
| `CircuitSim` | `runLabel` | `string` | Run Label |
| `CircuitSim` | `runningLabel` | `string` | Running Label |
| `CircuitSim` | `sourceColor` | `string` | Source Color |
| `CircuitSim` | `sourceLabel` | `string` | Source Label |
| `CircuitSim` | `sourceVolts` | `number` | Source Voltage |
| `CircuitSim` | `summary` | `string` | Concept |
| `CircuitSim` | `timeUnit` | `string` | Time Unit |
| `CircuitSim` | `title` | `string` | Title |
| `CircuitSim` | `topology` | `string` | Topology |
| `CircuitSim` | `totalLabel` | `string` | Total Label |
| `CircuitSim` | `voltageMax` | `number` | Voltage Max |
| `CircuitSim` | `voltageUnit` | `string` | Voltage Unit |
| `CircuitSim` | `width` | `number` | Chart Width |

### `std-learn-classify`

Generic classify-with-feedback instrument — items are presented one at a time on a current-item card (with an optional config-declared hint), the learner picks a category from an ordered stacked-backdrop ladder (the picked rung rings, the correct rung glows green, a wrong pick glows red), an explicit verdict beat shows a correct/incorrect badge plus a config-declared explanation, a progress readout tracks item k of n and a running score, and after the last item the learner reaches an end-of-round summary with a per-category breakdown and a Retry affordance. Category and item vocabulary is entirely config-declared, so the same mechanism serves any classification domain (needs hierarchies, checks-and-balances, sociological imagination, and beyond) on a biology-canvas. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnClassify from "std/behaviors/std-learn-classify"
```

Entity: `LearnClassifyScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnClassifyModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `PICK`, `ADVANCE`, `RETRY`, `TOGGLE_RUN` | `CLASSIFY_SCENE`, `ADVANCE`, `CLASSIFY_UPDATED`, `LEARN_ROUND_COMPLETE` |
| `LearnClassifySim` | `CLASSIFY_SCENE`, `PICK`, `NEXT_ITEM`, `RETRY`, `TOGGLE_RUN` | `CATEGORY_PICKED`, `ADVANCE_PRESSED`, `RETRY_PRESSED`, `TOGGLE_RUN_PRESSED` |
| `LearnClassifyRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `CLASSIFY_SCENE`, `RASM_MEASURED`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `CLASSIFY_PAINT` | `CLASSIFY_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `CATEGORY_PICKED`, `ADVANCE_PRESSED`, `RETRY_PRESSED`, `TOGGLE_RUN_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnClassifyModel` | `advanceMs` | `number` | Auto-Advance Interval (ms) |
| `LearnClassifyModel` | `autoRun` | `boolean` | Auto Run |
| `LearnClassifyModel` | `categories` | `[LearnClassifyOption]` | Categories |
| `LearnClassifyModel` | `items` | `[LearnClassifyItem]` | Items |
| `LearnClassifyModel` | `loopRound` | `boolean` | Loop Round |
| `LearnClassifyModel` | `matchMode` | `string` | Match Mode |
| `LearnClassifyModel` | `orderStride` | `number` | Order Stride |
| `LearnClassifyModel` | `penaltyPerMiss` | `number` | Penalty Per Miss |
| `LearnClassifyModel` | `pointsPerCorrect` | `number` | Points Per Correct |
| `LearnClassifyModel` | `rosterSource` | `string` | Roster Source |
| `LearnClassifyModel` | `scoreCap` | `number` | Score Cap |
| `LearnClassifyModel` | `title` | `string` | Title |
| `LearnClassifySim` | `advanceLabel` | `string` | Advance Button Label |
| `LearnClassifySim` | `animate` | `boolean` | Animate |
| `LearnClassifySim` | `backgroundColor` | `string` | Background Color |
| `LearnClassifySim` | `correctColor` | `string` | Correct Highlight Color |
| `LearnClassifySim` | `height` | `number` | Height |
| `LearnClassifySim` | `incorrectColor` | `string` | Incorrect Highlight Color |
| `LearnClassifySim` | `interactive` | `boolean` | Interactive |
| `LearnClassifySim` | `passScore` | `number` | Pass Score |
| `LearnClassifySim` | `penaltyPerMiss` | `number` | Penalty Per Miss |
| `LearnClassifySim` | `pointsPerCorrect` | `number` | Points Per Correct |
| `LearnClassifySim` | `retryLabel` | `string` | Retry Button Label |
| `LearnClassifySim` | `scoreCap` | `number` | Score Cap |
| `LearnClassifySim` | `showHint` | `boolean` | Show Hint |
| `LearnClassifySim` | `summary` | `string` | Concept |
| `LearnClassifySim` | `taper` | `number` | Taper |
| `LearnClassifySim` | `width` | `number` | Width |
| `LearnClassifyRasm` | `advanceLabel` | `string` | Advance Button Label |
| `LearnClassifyRasm` | `autoLabel` | `string` | Auto Label |
| `LearnClassifyRasm` | `barH` | `number` | Progress bar height |
| `LearnClassifyRasm` | `btnGap` | `number` | Button gap |
| `LearnClassifyRasm` | `btnH` | `number` | Button height |
| `LearnClassifyRasm` | `chartH` | `number` | Chart height |
| `LearnClassifyRasm` | `gap` | `number` | Gap |
| `LearnClassifyRasm` | `id` | `string` | Id |
| `LearnClassifyRasm` | `lineH` | `number` | Line height |
| `LearnClassifyRasm` | `nextW` | `number` | Next button width |
| `LearnClassifyRasm` | `pad` | `number` | Card padding |
| `LearnClassifyRasm` | `passScore` | `number` | Pass Score |
| `LearnClassifyRasm` | `pauseLabel` | `string` | Pause Label |
| `LearnClassifyRasm` | `penaltyPerMiss` | `number` | Penalty Per Miss |
| `LearnClassifyRasm` | `pointsPerCorrect` | `number` | Points Per Correct |
| `LearnClassifyRasm` | `retryLabel` | `string` | Retry Button Label |
| `LearnClassifyRasm` | `runW` | `number` | Auto button width |
| `LearnClassifyRasm` | `scoreW` | `number` | Score width |
| `LearnClassifyRasm` | `showHint` | `boolean` | Show Hint |
| `LearnClassifyRasm` | `taper` | `number` | Taper |
| `LearnClassifyRasm` | `z` | `number` | Z |

### `std-learn-compare`

Generic dual-view comparator — two instances of the same config-declared curve family (power y = A·xᴮ, linear y = A + B·x, or sine y = A·sin(B·x)) render overlaid on one canvas, each side driven by its own parameter pair of sliders, with a live delta readout of the two values at the midpoint x. Changing either side recomputes immediately, so the learner sees exactly how the two settings diverge. All labels and defaults are config-declared, so the same mechanism serves any side-by-side contrast: two interest rates compounding, two spring constants, two demand elasticities, two wave frequencies. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnCompare from "std/behaviors/std-learn-compare"
```

Entity: `CompareScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CompareSim` | `MODE_SELECTED`, `SET_PARAM` | `COMPARISON_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CompareSim` | `compareText` | `string` | Compare Text |
| `CompareSim` | `curveKind` | `string` | Curve Kind |
| `CompareSim` | `gridStep` | `number` | Grid Step |
| `CompareSim` | `height` | `number` | Height |
| `CompareSim` | `leftADefault` | `number` | Left A Default |
| `CompareSim` | `leftBDefault` | `number` | Left B Default |
| `CompareSim` | `leftColor` | `string` | Left Color |
| `CompareSim` | `leftLabel` | `string` | Left Label |
| `CompareSim` | `matchMode` | `string` | Match Mode |
| `CompareSim` | `paramALabel` | `string` | Parameter A Label |
| `CompareSim` | `paramAMax` | `number` | Parameter A Max |
| `CompareSim` | `paramAMin` | `number` | Parameter A Min |
| `CompareSim` | `paramAStep` | `number` | Parameter A Step |
| `CompareSim` | `paramBLabel` | `string` | Parameter B Label |
| `CompareSim` | `paramBMax` | `number` | Parameter B Max |
| `CompareSim` | `paramBMin` | `number` | Parameter B Min |
| `CompareSim` | `paramBStep` | `number` | Parameter B Step |
| `CompareSim` | `rightADefault` | `number` | Right A Default |
| `CompareSim` | `rightBDefault` | `number` | Right B Default |
| `CompareSim` | `rightColor` | `string` | Right Color |
| `CompareSim` | `rightLabel` | `string` | Right Label |
| `CompareSim` | `showAxes` | `boolean` | Show Axes |
| `CompareSim` | `showGrid` | `boolean` | Show Grid |
| `CompareSim` | `summary` | `string` | Concept |
| `CompareSim` | `title` | `string` | Title |
| `CompareSim` | `width` | `number` | Width |
| `CompareSim` | `xMax` | `number` | X Max |
| `CompareSim` | `xMin` | `number` | X Min |

### `std-learn-confusion`

Generic classification-threshold instrument for teaching evaluation metrics. Config-declared scored items (a score in a range plus the true class) are drawn along a score axis with a draggable decision threshold; every slider move recomputes the confusion matrix (TP, FP, TN, FN) and precision, recall, F1, accuracy and false positive rate, with zero-division cases defined as 0 and shown. An optional precision-recall or ROC curve (with trapezoid-rule AUC) marks the current threshold, and an optional goal (a metric target plus precision and recall floors) is graded on Check. Class names and every label are config-declared. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnConfusion from "std/behaviors/std-learn-confusion"
```

Entity: `ConfusionScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ConfusionSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `SET_THRESHOLD`, `CHECK`, `RESET` | `THRESHOLD_CHANGED`, `CONFUSION_CHECKED`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ConfusionSim` | `accuracyFormula` | `string` | Accuracy Formula |
| `ConfusionSim` | `accuracyLabel` | `string` | Accuracy Label |
| `ConfusionSim` | `actualLabel` | `string` | Actual Label |
| `ConfusionSim` | `attemptsLabel` | `string` | Attempts Label |
| `ConfusionSim` | `checkLabel` | `string` | Check Label |
| `ConfusionSim` | `curveKind` | `string` | Curve Kind |
| `ConfusionSim` | `f1Formula` | `string` | F1 Formula |
| `ConfusionSim` | `f1Label` | `string` | F1 Label |
| `ConfusionSim` | `f1ZeroReason` | `string` | F1 Zero Reason |
| `ConfusionSim` | `feedbackMet` | `string` | Feedback When Met |
| `ConfusionSim` | `feedbackMissed` | `string` | Feedback When Missed |
| `ConfusionSim` | `fnLabel` | `string` | False Negatives Label |
| `ConfusionSim` | `fpLabel` | `string` | False Positives Label |
| `ConfusionSim` | `fprFormula` | `string` | False Positive Rate Formula |
| `ConfusionSim` | `fprLabel` | `string` | False Positive Rate Label |
| `ConfusionSim` | `fprZeroReason` | `string` | False Positive Rate Zero Reason |
| `ConfusionSim` | `goalMetric` | `string` | Goal Metric |
| `ConfusionSim` | `goalValue` | `number` | Goal Value |
| `ConfusionSim` | `height` | `number` | Height |
| `ConfusionSim` | `items` | `[ConfusionItem]` | Items |
| `ConfusionSim` | `legendText` | `string` | Legend Text |
| `ConfusionSim` | `matchMode` | `string` | Match Mode |
| `ConfusionSim` | `minPrecision` | `number` | Minimum Precision |
| `ConfusionSim` | `minRecall` | `number` | Minimum Recall |
| `ConfusionSim` | `negativeLabel` | `string` | Negative Label |
| `ConfusionSim` | `positiveLabel` | `string` | Positive Label |
| `ConfusionSim` | `prCaption` | `string` | PR Caption |
| `ConfusionSim` | `precisionFormula` | `string` | Precision Formula |
| `ConfusionSim` | `precisionLabel` | `string` | Precision Label |
| `ConfusionSim` | `precisionZeroReason` | `string` | Precision Zero Reason |
| `ConfusionSim` | `predictedLabel` | `string` | Predicted Label |
| `ConfusionSim` | `recallFormula` | `string` | Recall Formula |
| `ConfusionSim` | `recallLabel` | `string` | Recall Label |
| `ConfusionSim` | `recallZeroReason` | `string` | Recall Zero Reason |
| `ConfusionSim` | `resetLabel` | `string` | Reset Label |
| `ConfusionSim` | `retryLabel` | `string` | Retry Label |
| `ConfusionSim` | `rocCaption` | `string` | ROC Caption |
| `ConfusionSim` | `rosterSource` | `string` | Roster Source |
| `ConfusionSim` | `scoreMax` | `number` | Score Max |
| `ConfusionSim` | `scoreMin` | `number` | Score Min |
| `ConfusionSim` | `solvedLabel` | `string` | Solved Label |
| `ConfusionSim` | `summary` | `string` | Concept |
| `ConfusionSim` | `thresholdDefault` | `number` | Threshold Default |
| `ConfusionSim` | `thresholdLabel` | `string` | Threshold Label |
| `ConfusionSim` | `thresholdMax` | `number` | Threshold Max |
| `ConfusionSim` | `thresholdMin` | `number` | Threshold Min |
| `ConfusionSim` | `thresholdStep` | `number` | Threshold Step |
| `ConfusionSim` | `title` | `string` | Title |
| `ConfusionSim` | `tnLabel` | `string` | True Negatives Label |
| `ConfusionSim` | `tpLabel` | `string` | True Positives Label |
| `ConfusionSim` | `tuningLabel` | `string` | Tuning Label |
| `ConfusionSim` | `width` | `number` | Width |
| `ConfusionSim` | `zeroDivisionTemplate` | `string` | Zero Division Template |

### `std-learn-coupled-sim`

Generic coupled-dynamics simulation — two named quantities evolve each tick under a config-selected interaction family (predator-prey: dP = aP − bPQ, dQ = cbPQ − dQ; epidemic: dS = −aSI, dI = aSI − bI; kinetics: dP = −aP, dQ = aP − bQ; exchange: two-way transfer between two reservoirs, dP = −aP + bQ + input and dQ = aP − bQ; threshold: Granovetter collective behaviour, dP = F(P) − P and dQ = F(P) − Q with F a logistic share of people whose join-threshold is at most P, a the mean threshold and b its spread in percent), drawn live as two time-series curves while Run is engaged. The two governing rates are exposed as sliders the learner can retune mid-run, and shock buttons inject or remove a burst of the first quantity so the learner feels how the coupled system absorbs disturbance. All names, coefficients, and scales are config-declared, so one mechanism serves rabbits and foxes, infection and recovery, reactant and product, adopters and churn. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnCoupledSim from "std/behaviors/std-learn-coupled-sim"
```

Entity: `CoupledSimScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CoupledSimSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `TOGGLE_RUN`, `SPEED_SET`, `RUN`, `PAUSE`, `RESET`, `SET_A`, `SET_B`, `SHOCK`, `ADVANCE` | `ADVANCE`, `RUN_TOGGLED`, `SIM_RESET`, `COEFS_CHANGED`, `SHOCK_APPLIED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CoupledSimSim` | `arrheniusBarrier` | `number` | Arrhenius Barrier |
| `CoupledSimSim` | `arrheniusFactor` | `number` | Arrhenius Factor |
| `CoupledSimSim` | `autoRun` | `boolean` | Auto Run |
| `CoupledSimSim` | `capacity` | `number` | Capacity |
| `CoupledSimSim` | `coefADefault` | `number` | Coefficient A Default |
| `CoupledSimSim` | `coefALabel` | `string` | Coefficient A Label |
| `CoupledSimSim` | `coefAMax` | `number` | Coefficient A Max |
| `CoupledSimSim` | `coefAMin` | `number` | Coefficient A Min |
| `CoupledSimSim` | `coefAStep` | `number` | Coefficient A Step |
| `CoupledSimSim` | `coefBDefault` | `number` | Coefficient B Default |
| `CoupledSimSim` | `coefBLabel` | `string` | Coefficient B Label |
| `CoupledSimSim` | `coefBMax` | `number` | Coefficient B Max |
| `CoupledSimSim` | `coefBMin` | `number` | Coefficient B Min |
| `CoupledSimSim` | `coefBStep` | `number` | Coefficient B Step |
| `CoupledSimSim` | `coefC` | `number` | Coefficient C |
| `CoupledSimSim` | `coefD` | `number` | Coefficient D |
| `CoupledSimSim` | `duration` | `number` | Duration |
| `CoupledSimSim` | `exchangeInput` | `number` | Exchange Input |
| `CoupledSimSim` | `gridStep` | `number` | Grid Step |
| `CoupledSimSim` | `height` | `number` | Height |
| `CoupledSimSim` | `kind` | `string` | Interaction Family |
| `CoupledSimSim` | `linearDriveP` | `number` | Linear Drive P |
| `CoupledSimSim` | `linearDriveQ` | `number` | Linear Drive Q |
| `CoupledSimSim` | `matchMode` | `string` | Match Mode |
| `CoupledSimSim` | `pColor` | `string` | P Color |
| `CoupledSimSim` | `pLabel` | `string` | P Label |
| `CoupledSimSim` | `pStart` | `number` | P Start |
| `CoupledSimSim` | `qColor` | `string` | Q Color |
| `CoupledSimSim` | `qLabel` | `string` | Q Label |
| `CoupledSimSim` | `qStart` | `number` | Q Start |
| `CoupledSimSim` | `rosterSource` | `string` | Roster Source |
| `CoupledSimSim` | `shockDownLabel` | `string` | Shock Down Label |
| `CoupledSimSim` | `shockSize` | `number` | Shock Size |
| `CoupledSimSim` | `shockUpLabel` | `string` | Shock Up Label |
| `CoupledSimSim` | `showCoefA` | `boolean` | Show Coefficient A |
| `CoupledSimSim` | `showCoefB` | `boolean` | Show Coefficient B |
| `CoupledSimSim` | `showQ` | `boolean` | Show Q |
| `CoupledSimSim` | `stepMode` | `string` | Step Mode |
| `CoupledSimSim` | `summary` | `string` | Concept |
| `CoupledSimSim` | `taskText` | `string` | Task Text |
| `CoupledSimSim` | `timeScale` | `number` | Time Scale |
| `CoupledSimSim` | `title` | `string` | Title |
| `CoupledSimSim` | `valueMax` | `number` | Value Max |
| `CoupledSimSim` | `width` | `number` | Width |

### `std-learn-derivation`

Generic goal-directed derivation/proof-builder instrument — config-declared starting lines (facts and two-sided links) sit in a scrollable derivation panel with per-line badges, a roster of config-declared candidate steps render as buttons, and picking one dynamically matches it against the CURRENT lines (a left/right side of some link plus a same/opposite negation sense) to derive a new line, appending it with config-declared badge styling on success or surfacing a config-declared feedback string on failure; an inline clock can auto-apply the first applicable candidate every autoApplyIntervalMs while running, a Reset restores the starting lines, and the goal is reached when a derived line's label matches the config-declared goal label. Left/right and same/opposite are structural roles, not domain vocabulary, so the same matching mechanism serves propositional inference, chained implications, precursor/product chemistry, or any other two-sided-relation derivation on a biology-canvas-free text panel. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnDerivation from "std/behaviors/std-learn-derivation"
```

Entity: `LearnDerivationScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnDerivationSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `APPLY_STEP`, `TOGGLE_RUN`, `RESET` | `DERIVATION_UPDATED`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnDerivationSim` | `autoApplyIntervalMs` | `number` | Auto-Apply Interval (ms) |
| `LearnDerivationSim` | `autoRun` | `boolean` | Auto Run |
| `LearnDerivationSim` | `autoRunOffMessage` | `string` | Auto Run Off Message |
| `LearnDerivationSim` | `autoRunOnMessage` | `string` | Auto Run On Message |
| `LearnDerivationSim` | `candidates` | `[LearnDerivationCandidate]` | Candidates |
| `LearnDerivationSim` | `goalLabel` | `string` | Goal |
| `LearnDerivationSim` | `goalPrefix` | `string` | Goal Caption Prefix |
| `LearnDerivationSim` | `goalReachedMessage` | `string` | Goal Reached Message |
| `LearnDerivationSim` | `height` | `number` | Height |
| `LearnDerivationSim` | `matchMode` | `string` | Match Mode |
| `LearnDerivationSim` | `negationSymbol` | `string` | Negation Symbol |
| `LearnDerivationSim` | `noStepAvailableMessage` | `string` | No Step Available Message |
| `LearnDerivationSim` | `premises` | `[LearnDerivationLine]` | Premises |
| `LearnDerivationSim` | `resetLabel` | `string` | Reset Button Label |
| `LearnDerivationSim` | `rosterSource` | `string` | Roster Source |
| `LearnDerivationSim` | `summary` | `string` | Concept |
| `LearnDerivationSim` | `title` | `string` | Title |
| `LearnDerivationSim` | `width` | `number` | Width |

### `std-learn-diagram`

Generic annotated-diagram instrument. Contract: a config-declared roster of labeled parts (id, label, description, x, y, radius, color) plus optional connector links (from, to, color, label); the whole diagram renders as circles connected by lines with always-visible part labels on a biology-canvas; the learner selects a part via its choice-button and the selected part is visually emphasized with a highlight ring and enlarged radius while its description renders in a caption card alongside a "part k of n selected" readout; a Clear button returns to the no-selection overview state where the caption card shows a config-declared overview text. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnDiagram from "std/behaviors/std-learn-diagram"
```

Entity: `LearnDiagramScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnDiagramModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `SELECT_PART`, `CLEAR_PART` | `LEARN_DIAGRAM_SCENE`, `PART_SELECTED`, `SELECTION_CLEARED` |
| `LearnDiagramSim` | `LEARN_DIAGRAM_SCENE`, `SELECT_PART`, `CLEAR_PART` | `PART_PICKED`, `CLEAR_PRESSED` |
| `LearnDiagramRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `LEARN_DIAGRAM_SCENE`, `RASM_MEASURED`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `DIAGRAM_RASM_PAINT` | `DIAGRAM_RASM_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `PART_PICKED`, `CLEAR_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnDiagramModel` | `links` | `[LearnDiagramLink]` | Links |
| `LearnDiagramModel` | `matchMode` | `string` | Match Mode |
| `LearnDiagramModel` | `overviewText` | `string` | Overview Text |
| `LearnDiagramModel` | `parts` | `[LearnDiagramPart]` | Parts |
| `LearnDiagramModel` | `rosterSource` | `string` | Roster Source |
| `LearnDiagramModel` | `title` | `string` | Title |
| `LearnDiagramSim` | `backgroundColor` | `string` | Background Color |
| `LearnDiagramSim` | `clearLabel` | `string` | Clear Button Label |
| `LearnDiagramSim` | `height` | `number` | Height |
| `LearnDiagramSim` | `highlightColor` | `string` | Highlight Color |
| `LearnDiagramSim` | `summary` | `string` | Concept |
| `LearnDiagramSim` | `width` | `number` | Width |
| `LearnDiagramRasm` | `badgeW` | `number` | Badge width |
| `LearnDiagramRasm` | `buttonH` | `number` | Button height |
| `LearnDiagramRasm` | `buttonW` | `number` | Button width |
| `LearnDiagramRasm` | `captionLineH` | `number` | Caption line height |
| `LearnDiagramRasm` | `clearLabel` | `string` | Clear Button Label |
| `LearnDiagramRasm` | `gap` | `number` | Gap |
| `LearnDiagramRasm` | `height` | `number` | Chart height |
| `LearnDiagramRasm` | `highlightColor` | `string` | Highlight Color |
| `LearnDiagramRasm` | `id` | `string` | Id |
| `LearnDiagramRasm` | `metaH` | `number` | Readout height |
| `LearnDiagramRasm` | `order` | `number` | Order |
| `LearnDiagramRasm` | `overviewLabel` | `string` | Overview badge |
| `LearnDiagramRasm` | `padding` | `number` | Padding |
| `LearnDiagramRasm` | `summary` | `string` | Concept |
| `LearnDiagramRasm` | `summaryH` | `number` | Summary height |
| `LearnDiagramRasm` | `titleH` | `number` | Title height |
| `LearnDiagramRasm` | `width` | `number` | Chart width |
| `LearnDiagramRasm` | `z` | `number` | Z |

### `std-learn-doser`

Generic monotone-accumulation dosing instrument — the learner adds a quantity in large or small config-declared increments (or lets it auto-drip on its own inline clock) and watches an accumulated dose climb through a config-declared roster of bands/zones (thresholds, labels, colors all config), rendered as a reservoir/source vessel pair plus a dose-history trace on a canvas. Crossing into a terminal band is irreversible — done latches true and only Reset revives it. Standalone by default it renders its own control strip AND scene canvas; set showCanvas false to embed only the control strip (via @trait.<name>) beneath a composed sibling trait that owns the domain-accurate scene — see std-chem-titration for the transport-sibling shape. Behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnDoser from "std/behaviors/std-learn-doser"
```

Entity: `DoserScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnDoserSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `ADD_SMALL`, `ADD_LARGE`, `TOGGLE_DRIP`, `RESET` | `ADD_SMALL`, `DOSE_ADDED`, `DOSE_RESET`, `DOSER_UPDATED`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnDoserSim` | `autoDrip` | `boolean` | Auto Drip |
| `LearnDoserSim` | `backgroundColor` | `string` | Background Color |
| `LearnDoserSim` | `bands` | `[DoserBand]` | Bands |
| `LearnDoserSim` | `capacity` | `number` | Capacity |
| `LearnDoserSim` | `dripIntervalMs` | `number` | Drip Interval (ms) |
| `LearnDoserSim` | `height` | `number` | Height |
| `LearnDoserSim` | `historyLength` | `number` | Dose History |
| `LearnDoserSim` | `matchMode` | `string` | Match Mode |
| `LearnDoserSim` | `quantityLabel` | `string` | Quantity Label |
| `LearnDoserSim` | `reservoirLabel` | `string` | Reservoir Label |
| `LearnDoserSim` | `rosterSource` | `string` | Roster Source |
| `LearnDoserSim` | `series` | `[string]` | Palette |
| `LearnDoserSim` | `showCanvas` | `boolean` | Show Canvas |
| `LearnDoserSim` | `sourceColor` | `string` | Source Color |
| `LearnDoserSim` | `sourceLabel` | `string` | Source Label |
| `LearnDoserSim` | `stepLarge` | `number` | Large Step |
| `LearnDoserSim` | `stepSmall` | `number` | Small Step |
| `LearnDoserSim` | `summary` | `string` | Concept |
| `LearnDoserSim` | `title` | `string` | Title |
| `LearnDoserSim` | `unit` | `string` | Unit |
| `LearnDoserSim` | `width` | `number` | Width |
| `LearnDoserSim` | `zoneReadoutLabel` | `string` | Zone Readout Label |

### `std-learn-estimate`

Guess a quantity: the learner estimates how big, how far, how many or how long something is, then sees the true answer and how close the guess was. Generic estimation drill — a config-declared prompt roster asks for a quantity, the learner commits an estimate on a slider and locks it in, and the guess is graded by relative-error band: within the exact band scores full points, within the close band partial, outside none, with the true answer and the learner's percentage error revealed after each lock-in and a running score across the round. All vocabulary and bands are config-declared, so the same mechanism serves any quantitative intuition: orders of magnitude, unit conversions, historical dates, population sizes, physical constants, probabilities. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnEstimate from "std/behaviors/std-learn-estimate"
```

Entity: `EstimateScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EstimateModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `SET_ESTIMATE`, `LOCK_IN`, `NEXT`, `RETRY` | `ESTIMATE_SCENE`, `ESTIMATE_JUDGED`, `PROMPT_ADVANCED`, `ROUND_RESTARTED`, `LEARN_ROUND_COMPLETE` |
| `EstimateSim` | `ESTIMATE_SCENE`, `SET_ESTIMATE`, `LOCK_IN`, `NEXT`, `RETRY` | `ESTIMATE_SET`, `LOCK_IN_PRESSED`, `NEXT_PRESSED`, `RETRY_PRESSED` |
| `EstimateRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `ESTIMATE_SCENE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `RASM_STEP`, `ESTIMATE_PAINT` | `ESTIMATE_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `ESTIMATE_SET`, `LOCK_IN_PRESSED`, `NEXT_PRESSED`, `RETRY_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EstimateModel` | `closePct` | `number` | Close Band |
| `EstimateModel` | `closePoints` | `number` | Close Points |
| `EstimateModel` | `exactPct` | `number` | Exact Band |
| `EstimateModel` | `exactPoints` | `number` | Exact Points |
| `EstimateModel` | `matchMode` | `string` | Match Mode |
| `EstimateModel` | `prompts` | `[EstimatePrompt]` | Prompts |
| `EstimateModel` | `rosterSource` | `string` | Roster Source |
| `EstimateModel` | `sliderDefault` | `number` | Slider Default |
| `EstimateModel` | `sliderMax` | `number` | Slider Max |
| `EstimateModel` | `sliderMin` | `number` | Slider Min |
| `EstimateModel` | `sliderStep` | `number` | Slider Step |
| `EstimateModel` | `title` | `string` | Title |
| `EstimateSim` | `exactPoints` | `number` | Exact Points |
| `EstimateSim` | `lockLabel` | `string` | Lock Label |
| `EstimateSim` | `nextLabel` | `string` | Next Label |
| `EstimateSim` | `retryLabel` | `string` | Retry Label |
| `EstimateSim` | `summary` | `string` | Concept |
| `EstimateRasm` | `barH` | `number` | Progress bar height |
| `EstimateRasm` | `btnH` | `number` | Button height |
| `EstimateRasm` | `btnW` | `number` | Button width |
| `EstimateRasm` | `capH` | `number` | Caption height |
| `EstimateRasm` | `exactPoints` | `number` | Exact Points |
| `EstimateRasm` | `gap` | `number` | Gap |
| `EstimateRasm` | `id` | `string` | Id |
| `EstimateRasm` | `lineH` | `number` | Line height |
| `EstimateRasm` | `lockLabel` | `string` | Lock Label |
| `EstimateRasm` | `lookSet` | `string` | Look set |
| `EstimateRasm` | `nextLabel` | `string` | Next Label |
| `EstimateRasm` | `pad` | `number` | Panel padding |
| `EstimateRasm` | `retryLabel` | `string` | Retry Label |
| `EstimateRasm` | `statusW` | `number` | Status width |
| `EstimateRasm` | `summary` | `string` | Concept |
| `EstimateRasm` | `titleH` | `number` | Title height |
| `EstimateRasm` | `z` | `number` | Z |

### `std-learn-fx-cues`

Headless pedagogy→fx translator: rides the bare-event cascade of the graded learning instruments (ANSWER_JUDGED, TAP_JUDGED, ESTIMATE_JUDGED, CLASSIFY_UPDATED, ARRANGEMENT_CHECKED, GOAL_CHECKED, LEARN_ROUND_COMPLETE, TRACE_DONE) and emits BURST cues for std-fx-particles to hold and a composed fx-overlay to play — correct/wrong beats, streak glow at a threshold, and a celebration on completion. Cues are typed FxCue config values carrying their own style (position, ttl, screen effect, color), so a lab opts in with two `uses` lines plus an overlay node and restyles or disables any cue purely through config; the instruments never learn about visuals, and this atom never learns about subjects. A new judged event elsewhere in the substrate means a new arm here — this listens list is the closed extension point. Renders nothing.

```clojure
uses LearnFxCues from "std/behaviors/std-learn-fx-cues"
```

Entity: `LearnFxCuesScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnFxCues` | `ANSWER_JUDGED`, `TAP_JUDGED`, `ESTIMATE_JUDGED`, `CLASSIFY_UPDATED`, `ARRANGEMENT_CHECKED`, `GOAL_CHECKED`, `LEARN_ROUND_COMPLETE`, `TRACE_DONE` | `BURST` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnFxCues` | `bandCues` | `[FxBandCue]` | Band Cues |
| `LearnFxCues` | `celebrationCue` | `FxCue` | Celebration Cue |
| `LearnFxCues` | `correctCue` | `FxCue` | Correct Cue |
| `LearnFxCues` | `progressCue` | `FxCue` | Progress Cue |
| `LearnFxCues` | `running` | `boolean` | Running |
| `LearnFxCues` | `streakCue` | `FxCue` | Streak Cue |
| `LearnFxCues` | `streakThreshold` | `number` | Streak Threshold |
| `LearnFxCues` | `verdictCues` | `[FxBandCue]` | Verdict Cues |
| `LearnFxCues` | `wrongCue` | `FxCue` | Wrong Cue |

### `std-learn-generate`

Generic instrument generator — GENERATE { subject, context } picks one learning instrument for a subject and writes its roster. It lists the installed behaviors under `scope` (optionally narrowed to the `instruments` allow-list), keeps those whose trait listens for ROSTER_LOADED (an instrument that takes its roster at runtime), asks the model to CHOOSE one, then to FILL a roster whose fields are exactly that instrument's ROSTER_LOADED payload; the tool loop checks the roster against those declared fields before it is accepted. GENERATED { behavior, mode, roster } carries the instrument, its mode (the behavior's name, the matchMode a lab router uses) and the roster as JSON, ready to send as that instrument's ROSTER_LOADED. It never writes a program: when no instrument in scope fits or the roster cannot be filled, it emits GENERATE_FAILED { error }. The instrument list is read once and kept for later requests.

```clojure
uses LearnGenerate from "std/behaviors/std-learn-generate"
```

Entity: `LearnGeneration` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnGenerate` | `CHOOSE`, `FILL`, `GENERATE`, `CATALOG_LISTED`, `GENERATE_FAILED`, `SOURCED`, `INSTRUMENTS_READY`, `ASSISTANT_REPLIED`, `TOOLS_FAILED` | `GENERATED`, `GENERATION_FAILED`, `CONVERSE`, `CATALOG_LISTED`, `SOURCED`, `INSTRUMENTS_READY`, `GENERATE_FAILED` |
| `LearnGenerateTools` | `TOOL_POLICY_SET`, `GuestAttached`, `GuestDetached`, `LIST_TOOLS`, `LIST_INPUTS_KNOWN`, `LIST_INPUTS_FAILED`, `CONVERSE`, `CANCEL`, `AgentIdentityReady`, `AgentIdentityRefused`, `INPUTS_KNOWN`, `INPUTS_FAILED`, `ToolsCancelled`, `GUEST_INPUTS_KNOWN`, `GUEST_INPUTS_FAILED`, `ToolsStep`, `ToolsRequested`, `ToolsReplied`, `ToolsFailed`, `RUN_NEXT`, `CALL_REPEATED`, `CALL_BEGIN`, `AgentActed`, `AgentActFailed`, `AgentLooked`, `AgentLookFailed`, `DISPATCHED`, `GUEST_ASK_REFUSED`, `GUEST_ASK_REFUSE_FAILED`, `DISPATCH_FAILED`, `READ_DONE`, `READ_FAILED`, `TOOL_CONFIRMED`, `TOOL_DECLINED`, `AWAIT_DISPATCHED`, `AWAIT_DISPATCH_FAILED`, `TOOL_RESULT`, `TOOL_FAILED` | `ASSISTANT_CONFIRM_REQUESTED`, `ASSISTANT_STEP`, `ASSISTANT_REPLIED`, `ASSISTANT_REPLY_FAILED`, `DELEGATE_REPLIED`, `DELEGATE_REPLY_FAILED`, `TOOLS_LISTED`, `TOOLS_LIST_FAILED`, `LLM_CALL_TOOLS`, `LLM_TOOLS_ANSWERED`, `LLM_CANCEL`, `TOOL_PENDING`, `AGENT_IDENTITY_REQUESTED`, `AGENT_ACT`, `AGENT_LOOK`, `AWAIT_DISPATCHED`, `AWAIT_DISPATCH_FAILED`, `INPUTS_KNOWN`, `INPUTS_FAILED`, `LIST_INPUTS_KNOWN`, `LIST_INPUTS_FAILED`, `GUEST_INPUTS_KNOWN`, `GUEST_INPUTS_FAILED`, `RUN_NEXT`, `CALL_BEGIN`, `CALL_REPEATED`, `DISPATCHED`, `DISPATCH_FAILED`, `GUEST_ASK_REFUSED`, `GUEST_ASK_REFUSE_FAILED`, `READ_DONE`, `READ_FAILED` |
| `LearnGenerateLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `LearnChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `LearnChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `LearnChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `LearnChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LearnChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnGenerate` | `chooseEvent` | `EventAddress` | Choose tool event |
| `LearnGenerate` | `fillEvent` | `EventAddress` | Fill tool event |
| `LearnGenerate` | `instruments` | `[string]` | Allowed instruments |
| `LearnGenerate` | `scope` | `[string]` | Behavior folders |
| `LearnGenerate` | `toolRoles` | `[string]` | Who may use the assistant's tools |
| `LearnGenerateTools` | `announces` | `string` | Who hears its answer? |
| `LearnGenerateTools` | `caller` | `string` | Whose tools are these? |
| `LearnGenerateTools` | `instructions` | `string` | How should the assistant behave? |
| `LearnGenerateTools` | `maxSteps` | `number` | Model round-trips per request |
| `LearnGenerateTools` | `quiet` | `boolean` | Run in the background? |
| `LearnGenerateTools` | `repeatCalls` | `string` | Run a repeated call again? |
| `LearnGenerateTools` | `repeatNote` | `string` | What a repeated call is told |
| `LearnGenerateTools` | `replyWithinMs` | `number` | How long to wait for a module's later answer |
| `LearnGenerateTools` | `resendOnCutoff` | `boolean` | Resend a cut-off first call |
| `LearnGenerateTools` | `tools` | `[std-agent-tool-loop::AgentTool]` | What may the assistant do? |
| `LearnGenerateLlm` | `basePath` | `string` | Chat base path |
| `LearnGenerateLlm` | `cache` | `boolean` | Response cache |
| `LearnGenerateLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `LearnGenerateLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `LearnGenerateLlm` | `contextReserve` | `number` | Room for the next call |
| `LearnGenerateLlm` | `contextTokens` | `number` | Context size |
| `LearnGenerateLlm` | `embedBasePath` | `string` | Embeddings base path |
| `LearnGenerateLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `LearnGenerateLlm` | `embedModel` | `string` | Embedding model |
| `LearnGenerateLlm` | `embedProvider` | `string` | Embedding provider |
| `LearnGenerateLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `LearnGenerateLlm` | `firstToolChoice` | `string` | First tool call |
| `LearnGenerateLlm` | `model` | `string` | Default chat model |
| `LearnGenerateLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `LearnGenerateLlm` | `provider` | `string` | Chat provider |
| `LearnGenerateLlm` | `providerOrder` | `[string]` | Provider order |
| `LearnGenerateLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `LearnGenerateLlm` | `providerSort` | `string` | Provider sort |
| `LearnGenerateLlm` | `reasoning` | `string` | Reasoning switch |
| `LearnGenerateLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `LearnGenerateLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `LearnGenerateLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `LearnGenerateLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `LearnChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `LearnChatRequest` | `bytesType` | `string` | Bytes content type |
| `LearnChatRequest` | `formEncoding` | `string` | Form encoding |
| `LearnChatRequest` | `formType` | `string` | Form content type |
| `LearnChatRequest` | `hostEnv` | `string` | Host variable |
| `LearnChatRequest` | `jsonType` | `string` | JSON content type |
| `LearnChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `LearnChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `LearnChatRequest` | `paginations` | `[string]` | Paginations |
| `LearnChatRequest` | `queryEncoding` | `string` | Query encoding |
| `LearnChatRequest` | `textType` | `string` | Text content type |
| `LearnChatRequest` | `timeoutMs` | `number` | Request timeout |
| `LearnChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `LearnChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `LearnChatHttp` | `alpn` | `[string]` | ALPN |
| `LearnChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `LearnChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LearnChatHttp` | `credential` | `secret` | Credential |
| `LearnChatHttp` | `credentialEncode` | `string` | Credential encode |
| `LearnChatHttp` | `credentialHeader` | `string` | Credential header |
| `LearnChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LearnChatHttp` | `credentialIn` | `string` | Credential placement |
| `LearnChatHttp` | `credentialName` | `string` | Credential name |
| `LearnChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LearnChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LearnChatHttp` | `credentialScope` | `string` | Credential scope |
| `LearnChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LearnChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LearnChatHttp` | `hexDigits` | `string` | Hex digits |
| `LearnChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LearnChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LearnChatHttp` | `lengthPattern` | `string` | Content length |
| `LearnChatHttp` | `maxBody` | `number` | Largest body |
| `LearnChatHttp` | `maxHead` | `number` | Largest head |
| `LearnChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LearnChatHttp` | `pool` | `string` | Connection pool |
| `LearnChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LearnChatHttp` | `port` | `number` | Port |
| `LearnChatHttp` | `recvBytes` | `number` | Read size |
| `LearnChatHttp` | `serverName` | `string` | Server name |
| `LearnChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LearnChatHttp` | `statusLinePattern` | `string` | Status line |
| `LearnChatHttp` | `streams` | `[string]` | Streams |
| `LearnChatHttp` | `targetPattern` | `string` | Target |
| `LearnChatHttp` | `tls` | `boolean` | TLS |
| `LearnChatHttp` | `tokenPattern` | `string` | Token |
| `LearnChatHttp` | `valuePattern` | `string` | Header value |

### `std-learn-goal-seek`

Generic goal-seek (inverse-problem) instrument — a config-declared target curve is drawn from a hidden parameter pair, and the learner tunes their own two parameters with sliders until their curve matches it, then presses Check to be graded against an RMS-distance tolerance. The curve family (power y = A·xᴮ, linear y = A + B·x, or sine y = A·sin(B·x)), the hidden target parameters, the tolerance, and every label are config-declared, so the same mechanism serves any inverse problem: fit a demand curve, match a projectile arc, tune a growth rate, recover a wave's amplitude and frequency. A live distance readout (optionally hidden for a harder variant) plays warmer/colder. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnGoalSeek from "std/behaviors/std-learn-goal-seek"
```

Entity: `GoalSeekScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GoalSeekSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `SET_PARAM_A`, `SET_PARAM_B`, `CHECK`, `RESET` | `PARAMS_CHANGED`, `GOAL_CHECKED`, `GOAL_RESET`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GoalSeekSim` | `checkLabel` | `string` | Check Label |
| `GoalSeekSim` | `curveKind` | `string` | Curve Kind |
| `GoalSeekSim` | `goalText` | `string` | Goal Text |
| `GoalSeekSim` | `gridStep` | `number` | Grid Step |
| `GoalSeekSim` | `height` | `number` | Height |
| `GoalSeekSim` | `learnerColor` | `string` | Learner Color |
| `GoalSeekSim` | `learnerLabel` | `string` | Learner Label |
| `GoalSeekSim` | `matchMode` | `string` | Match Mode |
| `GoalSeekSim` | `paramADefault` | `number` | Parameter A Default |
| `GoalSeekSim` | `paramALabel` | `string` | Parameter A Label |
| `GoalSeekSim` | `paramAMax` | `number` | Parameter A Max |
| `GoalSeekSim` | `paramAMin` | `number` | Parameter A Min |
| `GoalSeekSim` | `paramAStep` | `number` | Parameter A Step |
| `GoalSeekSim` | `paramBDefault` | `number` | Parameter B Default |
| `GoalSeekSim` | `paramBLabel` | `string` | Parameter B Label |
| `GoalSeekSim` | `paramBMax` | `number` | Parameter B Max |
| `GoalSeekSim` | `paramBMin` | `number` | Parameter B Min |
| `GoalSeekSim` | `paramBStep` | `number` | Parameter B Step |
| `GoalSeekSim` | `rosterSource` | `string` | Roster Source |
| `GoalSeekSim` | `showAxes` | `boolean` | Show Axes |
| `GoalSeekSim` | `showGrid` | `boolean` | Show Grid |
| `GoalSeekSim` | `showLiveDistance` | `boolean` | Show Live Distance |
| `GoalSeekSim` | `summary` | `string` | Concept |
| `GoalSeekSim` | `targetA` | `number` | Target A |
| `GoalSeekSim` | `targetB` | `number` | Target B |
| `GoalSeekSim` | `targetColor` | `string` | Target Color |
| `GoalSeekSim` | `targetLabel` | `string` | Target Label |
| `GoalSeekSim` | `title` | `string` | Title |
| `GoalSeekSim` | `tolerance` | `number` | Tolerance |
| `GoalSeekSim` | `width` | `number` | Width |
| `GoalSeekSim` | `xMax` | `number` | X Max |
| `GoalSeekSim` | `xMin` | `number` | X Min |

### `std-learn-grid-sim`

Generic grid-world simulation — a tappable cellular grid evolves under a config-selected local rule: life (Conway's birth-3, survive-2-or-3), spread (anything with an active 4-neighbour activates — wavefronts, fire, contagion), or diffusion (each cell relaxes toward its neighbourhood average with decay — heat, concentration). The learner seeds the world by tapping cells directly on the canvas, then Runs, Pauses, or single-Steps the evolution, with a generation counter and live active-cell census. Rule, grid dimensions, seeds, and palette are all config-declared, so one mechanism serves emergence, percolation, epidemic fronts, heat flow, and any local-rules-global-behaviour lesson. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnGridSim from "std/behaviors/std-learn-grid-sim"
```

Entity: `GridSimScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GridSimSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `TOGGLE_RUN`, `SPEED_SET`, `RUN`, `PAUSE`, `STEP`, `ADVANCE`, `TAP_CELL`, `SET_RULE`, `RESET`, `RESTORE` | `ADVANCE`, `RUN_TOGGLED`, `GRID_STEPPED`, `CELL_TOGGLED`, `RESTORE`, `RULE_CHANGED`, `GRID_RESET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GridSimSim` | `activeLabel` | `string` | Active Label |
| `GridSimSim` | `autoRun` | `boolean` | Auto Run |
| `GridSimSim` | `backgroundColor` | `string` | Background Color |
| `GridSimSim` | `blockedCells` | `[number]` | Blocked Cells |
| `GridSimSim` | `blockedColor` | `string` | Blocked Color |
| `GridSimSim` | `cellSize` | `number` | Cell Size |
| `GridSimSim` | `censusLabel` | `string` | Census Label |
| `GridSimSim` | `cols` | `number` | Columns |
| `GridSimSim` | `decay` | `number` | Decay |
| `GridSimSim` | `diffuseRate` | `number` | Diffuse Rate |
| `GridSimSim` | `groupBSeeds` | `[number]` | Second Group Seeds |
| `GridSimSim` | `height` | `number` | Height |
| `GridSimSim` | `lowColor` | `string` | Low Color |
| `GridSimSim` | `matchMode` | `string` | Match Mode |
| `GridSimSim` | `metricLabel` | `string` | Metric Label |
| `GridSimSim` | `midColor` | `string` | Mid Color |
| `GridSimSim` | `offColor` | `string` | Off Color |
| `GridSimSim` | `onColor` | `string` | On Color |
| `GridSimSim` | `regrowSteps` | `number` | Regrow Steps |
| `GridSimSim` | `rosterSource` | `string` | Roster Source |
| `GridSimSim` | `rows` | `number` | Rows |
| `GridSimSim` | `rule` | `string` | Rule |
| `GridSimSim` | `ruleChoices` | `[number]` | Rule Choices |
| `GridSimSim` | `ruleLabel` | `string` | Rule Label |
| `GridSimSim` | `seeds` | `[number]` | Seeds |
| `GridSimSim` | `spentLabel` | `string` | Spent Label |
| `GridSimSim` | `stepLabel` | `string` | Step Label |
| `GridSimSim` | `summary` | `string` | Concept |
| `GridSimSim` | `susceptibleLabel` | `string` | Susceptible Label |
| `GridSimSim` | `taskText` | `string` | Task Text |
| `GridSimSim` | `title` | `string` | Title |
| `GridSimSim` | `tolerance` | `number` | Tolerance |
| `GridSimSim` | `width` | `number` | Width |
| `GridSimSim` | `wolframRule` | `number` | Wolfram Rule |

### `std-learn-hotspot`

Generic spatial tap-to-identify instrument — a config-declared roster of labeled hotspots (id, label, x, y, radius, color) renders on a learning-canvas, and a config-declared prompt roster asks the learner to tap the right part directly on the canvas: a first-try hit scores, a miss names what was actually tapped and invites another try, and a hit reveals the part's explanation with a highlight ring before advancing. All vocabulary is config-declared, so the same mechanism serves any labeled scene: organs on a cell, countries on a sketch map, components on a circuit, bones on a skeleton. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnHotspot from "std/behaviors/std-learn-hotspot"
```

Entity: `HotspotScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HotspotSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `TAP_SHAPE`, `NEXT`, `RETRY` | `TAP_JUDGED`, `PROMPT_ADVANCED`, `ROUND_RESTARTED`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HotspotSim` | `backgroundColor` | `string` | Background Color |
| `HotspotSim` | `height` | `number` | Height |
| `HotspotSim` | `hitColor` | `string` | Hit Ring Color |
| `HotspotSim` | `matchMode` | `string` | Match Mode |
| `HotspotSim` | `nextLabel` | `string` | Next Label |
| `HotspotSim` | `prompts` | `[HotspotPrompt]` | Prompts |
| `HotspotSim` | `retryLabel` | `string` | Retry Label |
| `HotspotSim` | `rosterSource` | `string` | Roster Source |
| `HotspotSim` | `shapes` | `[HotspotShape]` | Hotspots |
| `HotspotSim` | `summary` | `string` | Concept |
| `HotspotSim` | `title` | `string` | Title |
| `HotspotSim` | `width` | `number` | Width |

### `std-learn-image-steps`

Generic stepped image-overlay instrument — an image with an ordered list of steps drawn over it as vector strokes, the image-backed sibling of std-learn-stepper. IMAGE_STEPS_SHOW { image, width, height, alt, steps, step } hands it the image (its URL and pixel size) and the steps, each a title, an instruction and strokes; a stroke is a polyline of points in image fractions (x and y each 0 to 1 from the top-left), open or closed, solid or dashed, in a color (a tone name, token or literal). The canvas takes its container's width and keeps the image's aspect; steps before the cursor stay drawn faded, the cursor step draws at full strength, later steps are hidden. Prev and Next move the cursor and clamp at either end, a photo toggle hides the image so only the strokes remain on the paper ground, and every move announces the stepped event { step, count }. All vocabulary (button labels, the step readout) is config-declared, so the same mechanism serves any stepped construction over a picture: drawing construction, anatomy layers, annotated diagrams, assembly steps.

```clojure
uses LearnImageSteps from "std/behaviors/std-learn-image-steps"
```

Entity: `LearnImageSteps` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnImageSteps` | `IMAGE_STEPS_SHOW`, `IMAGE_STEPS_NEXT`, `IMAGE_STEPS_PREV`, `IMAGE_STEPS_PHOTO`, `IMAGE_STEPS_RESIZED`, `IMAGE_STEPS_PAINT` | `IMAGE_STEPS_PAINT`, `IMAGE_STEPS_STEPPED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnImageSteps` | `dashLength` | `number` | Dash length |
| `LearnImageSteps` | `hidePhotoLabel` | `string` | Hide photo label |
| `LearnImageSteps` | `initialWidth` | `number` | Initial width |
| `LearnImageSteps` | `nextLabel` | `string` | Next label |
| `LearnImageSteps` | `paper` | `string` | Paper |
| `LearnImageSteps` | `pastOpacity` | `number` | Earlier steps opacity |
| `LearnImageSteps` | `photoOpacity` | `number` | Photo opacity |
| `LearnImageSteps` | `prevLabel` | `string` | Back label |
| `LearnImageSteps` | `showPhotoLabel` | `string` | Show photo label |
| `LearnImageSteps` | `slot` | `slot` | Slot |
| `LearnImageSteps` | `stepReadout` | `string` | Step readout |
| `LearnImageSteps` | `stepped` | `event` | Stepped event |
| `LearnImageSteps` | `strokeWidth` | `number` | Stroke width |

### `std-learn-live-sim`

Generic continuous particle-dynamics instrument — the live-integration sibling of std-physics-projectile: config-declared initial bodies (position, velocity, radius, color) fall under gravity, lose speed to damping, and bounce off the world bounds every tick while Run is engaged; Pause freezes the simulation and Reset restores the initial bodies. Gravity and damping are each exposed as a range-slider so the learner can retune the dynamics live, with a readout of elapsed ticks and a sample body's current speed. So the same mechanism serves any bouncing-particle domain (gas molecules, falling objects, orbit sketches, and beyond) on a physics-canvas. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnLiveSim from "std/behaviors/std-learn-live-sim"
```

Entity: `LiveSimScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LiveSimSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `TOGGLE_RUN`, `RUN`, `PAUSE`, `RESET`, `SET_GRAVITY`, `SET_DAMPING`, `SET_GRAVITATIONAL_CONSTANT`, `SET_SPEED`, `ADVANCE` | `ADVANCE`, `RUN_TOGGLED`, `SIM_RESET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LiveSimSim` | `backgroundColor` | `string` | Background Color |
| `LiveSimSim` | `bodies` | `[LiveSimBody]` | Bodies |
| `LiveSimSim` | `boundary` | `string` | Boundary |
| `LiveSimSim` | `damping` | `number` | Damping |
| `LiveSimSim` | `dampingLabel` | `string` | Damping Label |
| `LiveSimSim` | `forceLaw` | `string` | Force Law |
| `LiveSimSim` | `gravitationalConstant` | `number` | Gravitational Constant |
| `LiveSimSim` | `gravitationalConstantLabel` | `string` | G Label |
| `LiveSimSim` | `gravitationalConstantMax` | `number` | G Slider Max |
| `LiveSimSim` | `gravitationalConstantMin` | `number` | G Slider Min |
| `LiveSimSim` | `gravitationalConstantStep` | `number` | G Slider Step |
| `LiveSimSim` | `gravity` | `number` | Gravity |
| `LiveSimSim` | `gravityLabel` | `string` | Gravity Label |
| `LiveSimSim` | `height` | `number` | Height |
| `LiveSimSim` | `matchMode` | `string` | Match Mode |
| `LiveSimSim` | `mergeOnContact` | `boolean` | Merge On Contact |
| `LiveSimSim` | `restitution` | `number` | Restitution |
| `LiveSimSim` | `rosterSource` | `string` | Roster Source |
| `LiveSimSim` | `running` | `boolean` | Running |
| `LiveSimSim` | `showGravitationalConstantSlider` | `boolean` | Show G Slider |
| `LiveSimSim` | `showSpeedSlider` | `boolean` | Show Speed Slider |
| `LiveSimSim` | `showVelocity` | `boolean` | Show Velocity |
| `LiveSimSim` | `softening` | `number` | Softening Length |
| `LiveSimSim` | `speedLabel` | `string` | Speed Label |
| `LiveSimSim` | `speedMax` | `number` | Speed Slider Max |
| `LiveSimSim` | `speedMin` | `number` | Speed Slider Min |
| `LiveSimSim` | `speedScale` | `number` | Initial Speed Scale |
| `LiveSimSim` | `speedStep` | `number` | Speed Slider Step |
| `LiveSimSim` | `speedTarget` | `string` | Speed Target |
| `LiveSimSim` | `summary` | `string` | Concept |
| `LiveSimSim` | `title` | `string` | Title |
| `LiveSimSim` | `velocityScale` | `number` | Velocity Scale |
| `LiveSimSim` | `width` | `number` | Width |

### `std-learn-machine`

Generic state-machine runner — a config-declared transition table (state, symbol read, symbol written, head move, next state) runs live over an editable tape, one step per tick or per Step press. Each step finds the rule for the current state and the symbol under the head, writes, moves and changes state; the run halts when an accept state is reached (accept) or when no rule matches (reject). A finite automaton is the special case where every rule writes what it read and moves right; a Turing machine uses the full table. The tape cells with the highlighted head, the current state, the step count and the last rule applied are drawn live, and the learner can type their own input and reset. Every name and label is config-declared. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnMachine from "std/behaviors/std-learn-machine"
```

Entity: `MachineScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MachineSim` | `MODE_SELECTED`, `RENDER`, `SET_TAPE`, `TOGGLE_RUN`, `RUN`, `PAUSE`, `STEP`, `RESET`, `ADVANCE` | `RENDER`, `ADVANCE`, `RUN_TOGGLED`, `MACHINE_RESET`, `MACHINE_STEPPED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MachineSim` | `acceptLabel` | `string` | Accept Label |
| `MachineSim` | `acceptStates` | `[string]` | Accept States |
| `MachineSim` | `autoRun` | `boolean` | Auto Run |
| `MachineSim` | `blank` | `string` | Blank Symbol |
| `MachineSim` | `blankDisplay` | `string` | Blank Display |
| `MachineSim` | `headLabel` | `string` | Head Label |
| `MachineSim` | `headStart` | `number` | Head Start |
| `MachineSim` | `inputLabel` | `string` | Input Label |
| `MachineSim` | `inputPlaceholder` | `string` | Input Placeholder |
| `MachineSim` | `lastRuleLabel` | `string` | Last Rule Label |
| `MachineSim` | `matchMode` | `string` | Match Mode |
| `MachineSim` | `noRuleText` | `string` | No Rule Text |
| `MachineSim` | `pauseLabel` | `string` | Pause Label |
| `MachineSim` | `pausedLabel` | `string` | Paused Label |
| `MachineSim` | `rejectLabel` | `string` | Reject Label |
| `MachineSim` | `resetLabel` | `string` | Reset Label |
| `MachineSim` | `rules` | `[MachineRule]` | Rules |
| `MachineSim` | `runLabel` | `string` | Run Label |
| `MachineSim` | `runningLabel` | `string` | Running Label |
| `MachineSim` | `startState` | `string` | Start State |
| `MachineSim` | `stateLabel` | `string` | State Label |
| `MachineSim` | `states` | `[string]` | States |
| `MachineSim` | `stepLabel` | `string` | Step Label |
| `MachineSim` | `stepsLabel` | `string` | Steps Label |
| `MachineSim` | `summary` | `string` | Concept |
| `MachineSim` | `tape` | `[string]` | Initial Tape |
| `MachineSim` | `title` | `string` | Title |

### `std-learn-measure`

Generic measurement lab — a config-declared signal (sine A·sin(B·t), growth A·(1+B)ᵗ, or half-life decay A·(1/2)^(t/B)) evolves live while Run is engaged, drawing its trace across the chart, and the learner presses Probe to record the instantaneous value as a data point: recorded points accumulate on the chart with a running sample count and mean, teaching the discipline of sampling a changing quantity rather than reading a printed table. Pause freezes time mid-run and Reset clears the experiment. All vocabulary and dynamics are config-declared, so the same mechanism serves any measure-the-system exercise: temperature during a reaction, voltage on a discharging capacitor, population through a season, a pendulum's displacement. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnMeasure from "std/behaviors/std-learn-measure"
```

Entity: `MeasureScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MeasureSim` | `MODE_SELECTED`, `TOGGLE_RUN`, `SPEED_SET`, `RUN`, `PAUSE`, `PROBE`, `RESET` | `RUN_TOGGLED`, `PROBE_RECORDED`, `MEASURE_RESET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MeasureSim` | `amplitude` | `number` | Amplitude |
| `MeasureSim` | `duration` | `number` | Duration |
| `MeasureSim` | `gridStep` | `number` | Grid Step |
| `MeasureSim` | `height` | `number` | Height |
| `MeasureSim` | `matchMode` | `string` | Match Mode |
| `MeasureSim` | `probeColor` | `string` | Probe Color |
| `MeasureSim` | `probeLabel` | `string` | Probe Label |
| `MeasureSim` | `rate` | `number` | Rate |
| `MeasureSim` | `signalColor` | `string` | Signal Color |
| `MeasureSim` | `signalKind` | `string` | Signal Kind |
| `MeasureSim` | `summary` | `string` | Concept |
| `MeasureSim` | `taskText` | `string` | Task Text |
| `MeasureSim` | `title` | `string` | Title |
| `MeasureSim` | `valueLabel` | `string` | Value Label |
| `MeasureSim` | `valueMax` | `number` | Value Max |
| `MeasureSim` | `valueMin` | `number` | Value Min |
| `MeasureSim` | `width` | `number` | Width |

### `std-learn-param-explorer`

Generic parameter-explorer engine — two sliders drive a config-selected curve family (power y = A·xᴮ, linear y = A + B·x, sine y = A·sin(B·x), compound growth, or a dip window) sampled onto a math-canvas, with a live readout of both parameters and the curve's value at the midpoint x. Subject atoms narrow the curve family and parameter labels through config; this atom owns only the sample-and-recompute mechanics. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnParamExplorer from "std/behaviors/std-learn-param-explorer"
```

Entity: `ParamExplorerScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ParamExplorerSim` | `MODE_SELECTED`, `SET_PARAM_A`, `SET_PARAM_B` | `PARAMS_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ParamExplorerSim` | `animate` | `boolean` | Animate |
| `ParamExplorerSim` | `baseline` | `number` | Baseline |
| `ParamExplorerSim` | `color` | `string` | Curve Color |
| `ParamExplorerSim` | `curveKind` | `string` | Curve Kind |
| `ParamExplorerSim` | `gridStep` | `number` | Grid Step |
| `ParamExplorerSim` | `height` | `number` | Height |
| `ParamExplorerSim` | `interactive` | `boolean` | Interactive |
| `ParamExplorerSim` | `matchMode` | `string` | Match Mode |
| `ParamExplorerSim` | `paramADefault` | `number` | Parameter A Default |
| `ParamExplorerSim` | `paramALabel` | `string` | Parameter A Label |
| `ParamExplorerSim` | `paramAMax` | `number` | Parameter A Max |
| `ParamExplorerSim` | `paramAMin` | `number` | Parameter A Min |
| `ParamExplorerSim` | `paramAStep` | `number` | Parameter A Step |
| `ParamExplorerSim` | `paramBDefault` | `number` | Parameter B Default |
| `ParamExplorerSim` | `paramBLabel` | `string` | Parameter B Label |
| `ParamExplorerSim` | `paramBMax` | `number` | Parameter B Max |
| `ParamExplorerSim` | `paramBMin` | `number` | Parameter B Min |
| `ParamExplorerSim` | `paramBStep` | `number` | Parameter B Step |
| `ParamExplorerSim` | `showAxes` | `boolean` | Show Axes |
| `ParamExplorerSim` | `showGrid` | `boolean` | Show Grid |
| `ParamExplorerSim` | `summary` | `string` | Concept |
| `ParamExplorerSim` | `title` | `string` | Title |
| `ParamExplorerSim` | `width` | `number` | Width |
| `ParamExplorerSim` | `xMax` | `number` | X Max |
| `ParamExplorerSim` | `xMin` | `number` | X Min |
| `ParamExplorerSim` | `xShift` | `number` | X Shift |

### `std-learn-perturb`

Generic equilibrium-and-shock simulation — a single named quantity relaxes each tick toward an adjustable setpoint at an adjustable recovery rate (dV = k·(E − V)), drawn live against the setpoint line. Shock buttons knock the quantity up or down mid-run and the learner watches it recover; moving the setpoint slider mid-run makes the system chase a new equilibrium, and the recovery-rate slider shows sluggish versus snappy regulation. All names and scales are config-declared, so one mechanism serves every negative-feedback lesson: body temperature homeostasis, a thermostat, market price around equilibrium, blood glucose, reservoir level, ecological resilience. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnPerturb from "std/behaviors/std-learn-perturb"
```

Entity: `PerturbScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PerturbSim` | `MODE_SELECTED`, `TOGGLE_RUN`, `SPEED_SET`, `RUN`, `PAUSE`, `RESET`, `SET_POINT`, `SET_FORCING`, `SET_RATE`, `SHOCK`, `ADVANCE` | `ADVANCE`, `RUN_TOGGLED`, `SIM_RESET`, `SETPOINT_CHANGED`, `FORCING_CHANGED`, `RATE_CHANGED`, `SHOCK_APPLIED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PerturbSim` | `autoRun` | `boolean` | Auto Run |
| `PerturbSim` | `base` | `number` | Equilibrium Base |
| `PerturbSim` | `driveAmplitude` | `number` | Drive Amplitude |
| `PerturbSim` | `drivePeriod` | `number` | Drive Period |
| `PerturbSim` | `drivePhase` | `number` | Drive Phase |
| `PerturbSim` | `duration` | `number` | Duration |
| `PerturbSim` | `equilibrium` | `string` | Equilibrium |
| `PerturbSim` | `forcings` | `[PerturbForcing]` | Forcings |
| `PerturbSim` | `gridStep` | `number` | Grid Step |
| `PerturbSim` | `height` | `number` | Height |
| `PerturbSim` | `matchMode` | `string` | Match Mode |
| `PerturbSim` | `rateDefault` | `number` | Rate Default |
| `PerturbSim` | `rateLabel` | `string` | Rate Label |
| `PerturbSim` | `rateMax` | `number` | Rate Max |
| `PerturbSim` | `rateMin` | `number` | Rate Min |
| `PerturbSim` | `rateStep` | `number` | Rate Step |
| `PerturbSim` | `setpointColor` | `string` | Setpoint Color |
| `PerturbSim` | `setpointDefault` | `number` | Setpoint Default |
| `PerturbSim` | `setpointLabel` | `string` | Setpoint Label |
| `PerturbSim` | `setpointMax` | `number` | Setpoint Max |
| `PerturbSim` | `setpointMin` | `number` | Setpoint Min |
| `PerturbSim` | `setpointStep` | `number` | Setpoint Step |
| `PerturbSim` | `shockDownLabel` | `string` | Shock Down Label |
| `PerturbSim` | `shockSize` | `number` | Shock Size |
| `PerturbSim` | `shockUpLabel` | `string` | Shock Up Label |
| `PerturbSim` | `summary` | `string` | Concept |
| `PerturbSim` | `taskText` | `string` | Task Text |
| `PerturbSim` | `title` | `string` | Title |
| `PerturbSim` | `valueColor` | `string` | Value Color |
| `PerturbSim` | `valueLabel` | `string` | Value Label |
| `PerturbSim` | `valueMax` | `number` | Value Max |
| `PerturbSim` | `valueMin` | `number` | Value Min |
| `PerturbSim` | `valueStart` | `number` | Value Start |
| `PerturbSim` | `width` | `number` | Width |

### `std-learn-predict`

Generic predict-then-reveal instrument — each config-declared scenario states a setup and a question, the learner commits to one of the predicted outcomes, and only then does the outcome play out: a timed reveal draws the scenario's declared value frames one by one as a growing curve with per-frame captions, ending in a verdict against the committed prediction and the scenario's explanation, with a running score across scenarios. All vocabulary is config-declared, so the same mechanism serves any commit-before-you-see teaching beat: what happens to the population, which way does the price move, does the reaction speed up, where does the phase go next. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnPredict from "std/behaviors/std-learn-predict"
```

Entity: `PredictScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PredictModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `PREDICT`, `NEXT`, `RETRY` | `PREDICT_SCENE`, `PREDICTION_COMMITTED`, `SCENARIO_ADVANCED`, `ROUND_RESTARTED`, `LEARN_ROUND_COMPLETE` |
| `PredictSim` | `PREDICT_SCENE`, `PREDICT`, `NEXT`, `RETRY` | `PREDICT_PICKED`, `NEXT_PRESSED`, `RETRY_PRESSED` |
| `PredictRasm` | `PREDICT_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `PREDICT_RASM_PAINT` | `PREDICT_RASM_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `PREDICT_PICKED`, `NEXT_PRESSED`, `RETRY_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PredictModel` | `gridStep` | `number` | Grid Step |
| `PredictModel` | `height` | `number` | Height |
| `PredictModel` | `matchMode` | `string` | Match Mode |
| `PredictModel` | `nextLabel` | `string` | Next Label |
| `PredictModel` | `retryLabel` | `string` | Retry Label |
| `PredictModel` | `revealColor` | `string` | Reveal Color |
| `PredictModel` | `revealLabel` | `string` | Reveal Label |
| `PredictModel` | `rosterSource` | `string` | Roster Source |
| `PredictModel` | `scenarios` | `[PredictScenario]` | Scenarios |
| `PredictModel` | `summary` | `string` | Concept |
| `PredictModel` | `title` | `string` | Title |
| `PredictModel` | `valueMax` | `number` | Value Max |
| `PredictModel` | `valueMin` | `number` | Value Min |
| `PredictModel` | `width` | `number` | Width |
| `PredictSim` | `gridStep` | `number` | Grid step |
| `PredictSim` | `height` | `number` | Chart height |
| `PredictSim` | `nextLabel` | `string` | Next label |
| `PredictSim` | `retryLabel` | `string` | Retry label |
| `PredictSim` | `summary` | `string` | Summary |
| `PredictSim` | `valueMax` | `number` | Highest value |
| `PredictSim` | `valueMin` | `number` | Lowest value |
| `PredictSim` | `width` | `number` | Chart width |
| `PredictRasm` | `actionW` | `number` | Action button width |
| `PredictRasm` | `barH` | `number` | Progress height |
| `PredictRasm` | `buttonH` | `number` | Button height |
| `PredictRasm` | `chartH` | `number` | Chart height |
| `PredictRasm` | `chartPad` | `number` | Chart label space |
| `PredictRasm` | `gap` | `number` | Gap |
| `PredictRasm` | `gridStep` | `number` | Grid step |
| `PredictRasm` | `id` | `string` | Id |
| `PredictRasm` | `lineH` | `number` | Line height |
| `PredictRasm` | `lookSet` | `string` | Look set |
| `PredictRasm` | `nextLabel` | `MessageKey` | Next label |
| `PredictRasm` | `order` | `number` | Focus order |
| `PredictRasm` | `pad` | `number` | Panel padding |
| `PredictRasm` | `retryLabel` | `MessageKey` | Retry label |
| `PredictRasm` | `statusW` | `number` | Status width |
| `PredictRasm` | `summary` | `string` | Summary |
| `PredictRasm` | `valueMax` | `number` | Highest value |
| `PredictRasm` | `valueMin` | `number` | Lowest value |
| `PredictRasm` | `z` | `number` | Z |

### `std-learn-sample-accumulator`

Generic sample-accumulator engine — a Draw button adds a batch of pseudo-random samples from a config-selected source (uniform 0..1, or a coin flip weighted by bias) into a fixed-bin histogram on a math-canvas, with running sample count, running mean, and (for the coin source) observed proportion vs bias. Subject atoms narrow the source kind and labels through config; this atom owns only the draw-and-accumulate mechanics. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnSampleAccumulator from "std/behaviors/std-learn-sample-accumulator"
```

Entity: `SampleAccumulatorScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SampleAccumulatorSim` | `MODE_SELECTED`, `DRAW`, `SET_BATCH_SIZE`, `SET_TEMPERATURE`, `SET_DRIFT`, `SET_THRESHOLD`, `SET_NOISE`, `RESET` | `SAMPLES_DRAWN`, `ACCUMULATOR_RESET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SampleAccumulatorSim` | `batchSize` | `number` | Batch Size |
| `SampleAccumulatorSim` | `bias` | `number` | Bias |
| `SampleAccumulatorSim` | `binCount` | `number` | Bin Count |
| `SampleAccumulatorSim` | `categoryLabels` | `[string]` | Category labels |
| `SampleAccumulatorSim` | `color` | `string` | Bar Color |
| `SampleAccumulatorSim` | `ddmDrift` | `number` | ddmDrift |
| `SampleAccumulatorSim` | `ddmDriftLabel` | `string` | ddmDriftLabel |
| `SampleAccumulatorSim` | `ddmDriftMax` | `number` | ddmDriftMax |
| `SampleAccumulatorSim` | `ddmDriftMin` | `number` | ddmDriftMin |
| `SampleAccumulatorSim` | `ddmDriftStep` | `number` | ddmDriftStep |
| `SampleAccumulatorSim` | `ddmLastLabel` | `string` | ddmLastLabel |
| `SampleAccumulatorSim` | `ddmLowerLabel` | `string` | ddmLowerLabel |
| `SampleAccumulatorSim` | `ddmMaxSteps` | `number` | ddmMaxSteps |
| `SampleAccumulatorSim` | `ddmMeanLabel` | `string` | ddmMeanLabel |
| `SampleAccumulatorSim` | `ddmNoise` | `number` | ddmNoise |
| `SampleAccumulatorSim` | `ddmNoiseLabel` | `string` | ddmNoiseLabel |
| `SampleAccumulatorSim` | `ddmNoiseMax` | `number` | ddmNoiseMax |
| `SampleAccumulatorSim` | `ddmNoiseMin` | `number` | ddmNoiseMin |
| `SampleAccumulatorSim` | `ddmNoiseStep` | `number` | ddmNoiseStep |
| `SampleAccumulatorSim` | `ddmStart` | `number` | ddmStart |
| `SampleAccumulatorSim` | `ddmThreshold` | `number` | ddmThreshold |
| `SampleAccumulatorSim` | `ddmThresholdLabel` | `string` | ddmThresholdLabel |
| `SampleAccumulatorSim` | `ddmThresholdMax` | `number` | ddmThresholdMax |
| `SampleAccumulatorSim` | `ddmThresholdMin` | `number` | ddmThresholdMin |
| `SampleAccumulatorSim` | `ddmThresholdStep` | `number` | ddmThresholdStep |
| `SampleAccumulatorSim` | `ddmTrialsLabel` | `string` | ddmTrialsLabel |
| `SampleAccumulatorSim` | `ddmUndecidedLabel` | `string` | ddmUndecidedLabel |
| `SampleAccumulatorSim` | `ddmUpperLabel` | `string` | ddmUpperLabel |
| `SampleAccumulatorSim` | `height` | `number` | Height |
| `SampleAccumulatorSim` | `logits` | `[number]` | Logits |
| `SampleAccumulatorSim` | `matchMode` | `string` | Match Mode |
| `SampleAccumulatorSim` | `sourceKind` | `string` | Source Kind |
| `SampleAccumulatorSim` | `summary` | `string` | Concept |
| `SampleAccumulatorSim` | `temperature` | `number` | Temperature |
| `SampleAccumulatorSim` | `temperatureLabel` | `string` | Temperature label |
| `SampleAccumulatorSim` | `temperatureMax` | `number` | Temperature max |
| `SampleAccumulatorSim` | `temperatureMin` | `number` | Temperature min |
| `SampleAccumulatorSim` | `temperatureStep` | `number` | Temperature step |
| `SampleAccumulatorSim` | `title` | `string` | Title |
| `SampleAccumulatorSim` | `topP` | `number` | Top-p |
| `SampleAccumulatorSim` | `width` | `number` | Width |

### `std-learn-sandbox`

Generic toggle-a-system→consequence instrument — a config-declared roster of elements (each with a weight and a default enabled state) sits on a biology-canvas connected by config-declared links; each element has a toggle button, and toggling recomputes a derived total (the summed weight of enabled elements) against a config-declared threshold, with a readout stating whether the system currently holds. Links to or from a disabled element render dimmed. Reset restores every element to its config-declared default. Element and link vocabulary is entirely config-declared, so the same mechanism serves any threshold-system exploration (coalition building, load balancing, ecosystem tipping points, circuit continuity) standalone. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnSandbox from "std/behaviors/std-learn-sandbox"
```

Entity: `LearnSandboxScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnSandboxSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `TOGGLE`, `RESET` | `SYSTEM_CHANGED`, `SANDBOX_RESET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnSandboxSim` | `animate` | `boolean` | Animate |
| `LearnSandboxSim` | `backgroundColor` | `string` | Background Color |
| `LearnSandboxSim` | `disabledColor` | `string` | Disabled Node Color |
| `LearnSandboxSim` | `disabledEdgeColor` | `string` | Disabled Edge Color |
| `LearnSandboxSim` | `elements` | `[LearnSandboxElement]` | Elements |
| `LearnSandboxSim` | `enabledColor` | `string` | Enabled Node Color |
| `LearnSandboxSim` | `enabledEdgeColor` | `string` | Enabled Edge Color |
| `LearnSandboxSim` | `height` | `number` | Height |
| `LearnSandboxSim` | `interactive` | `boolean` | Interactive |
| `LearnSandboxSim` | `links` | `[LearnSandboxLink]` | Links |
| `LearnSandboxSim` | `matchMode` | `string` | Match Mode |
| `LearnSandboxSim` | `nodeRadius` | `number` | Node Radius |
| `LearnSandboxSim` | `outcomeLabel` | `string` | Outcome Label |
| `LearnSandboxSim` | `resetLabel` | `string` | Reset Button Label |
| `LearnSandboxSim` | `rosterSource` | `string` | Roster Source |
| `LearnSandboxSim` | `summary` | `string` | Concept |
| `LearnSandboxSim` | `threshold` | `number` | Threshold |
| `LearnSandboxSim` | `title` | `string` | Title |
| `LearnSandboxSim` | `width` | `number` | Width |

### `std-learn-scatter-fit`

Generic scatter-plot fitting instrument — points on a math-canvas (config-declared axis ranges/labels/colors) with a live least-squares refit: slope, intercept, r, and R² recompute as points are added (button or auto-add tick, up to maxPoints) or dragged. An optional guess-then-reveal mode lets the learner drag slope/intercept sliders to propose a line, scored against the fit until Reveal Fit; dashed residual segments and the r/R² readout are config-toggleable. Run/Pause drives a fixed-interval auto-add tick, Reset reseeds from the configured point roster. SCATTER_FIT_UPDATED broadcasts the fit after every learner action, tick, or reset. Every button label, caption, curve label/color, and narration phrase is config-declared so the same mechanism serves any scatter-fit domain (correlation, physics data fitting, trend lines, and beyond) on a math-canvas. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnScatterFit from "std/behaviors/std-learn-scatter-fit"
```

Entity: `LearnScatterFitScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnScatterFitSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `ADD_POINT`, `DRAG_POINT`, `GUESS_LINE`, `REVEAL_FIT`, `TOGGLE_RUN`, `RESET` | `LEARN_SCATTER_FIT_UPDATED`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnScatterFitSim` | `addPointLabel` | `string` | Add Point Button Label |
| `LearnScatterFitSim` | `animate` | `boolean` | Animate |
| `LearnScatterFitSim` | `autoRun` | `boolean` | Auto Run |
| `LearnScatterFitSim` | `axisXMax` | `number` | X Axis Max |
| `LearnScatterFitSim` | `axisXMin` | `number` | X Axis Min |
| `LearnScatterFitSim` | `axisYMax` | `number` | Y Axis Max |
| `LearnScatterFitSim` | `axisYMin` | `number` | Y Axis Min |
| `LearnScatterFitSim` | `fitColor` | `string` | Fit Curve Color |
| `LearnScatterFitSim` | `fitLabel` | `string` | Fit Curve Label |
| `LearnScatterFitSim` | `gridStep` | `number` | Grid Step |
| `LearnScatterFitSim` | `guessColor` | `string` | Guess Curve Color |
| `LearnScatterFitSim` | `guessInterceptCaption` | `string` | Guess Intercept Caption |
| `LearnScatterFitSim` | `guessInterceptMax` | `number` | Guess Intercept Max |
| `LearnScatterFitSim` | `guessInterceptMin` | `number` | Guess Intercept Min |
| `LearnScatterFitSim` | `guessInterceptStep` | `number` | Guess Intercept Step |
| `LearnScatterFitSim` | `guessLabel` | `string` | Guess Curve Label |
| `LearnScatterFitSim` | `guessMode` | `boolean` | Guess Mode |
| `LearnScatterFitSim` | `guessSlopeCaption` | `string` | Guess Slope Caption |
| `LearnScatterFitSim` | `guessSlopeMax` | `number` | Guess Slope Max |
| `LearnScatterFitSim` | `guessSlopeMin` | `number` | Guess Slope Min |
| `LearnScatterFitSim` | `guessSlopeStep` | `number` | Guess Slope Step |
| `LearnScatterFitSim` | `height` | `number` | Height |
| `LearnScatterFitSim` | `initialPoints` | `[LearnScatterFitPoint]` | Initial Points |
| `LearnScatterFitSim` | `interactive` | `boolean` | Interactive |
| `LearnScatterFitSim` | `matchMode` | `string` | Match Mode |
| `LearnScatterFitSim` | `maxPoints` | `number` | Max Points |
| `LearnScatterFitSim` | `narrationAddedTemplate` | `string` | Added Narration Template |
| `LearnScatterFitSim` | `narrationAutoAddingTemplate` | `string` | Auto-Adding Narration |
| `LearnScatterFitSim` | `narrationFitRevealedTemplate` | `string` | Fit Revealed Narration Template |
| `LearnScatterFitSim` | `narrationGuessUpdatedTemplate` | `string` | Guess Updated Narration Template |
| `LearnScatterFitSim` | `narrationLoadedTemplate` | `string` | Loaded Narration Template |
| `LearnScatterFitSim` | `narrationMaxReachedSuffix` | `string` | Max Reached Narration Suffix |
| `LearnScatterFitSim` | `narrationMovedTemplate` | `string` | Moved Narration Template |
| `LearnScatterFitSim` | `narrationPausedTemplate` | `string` | Paused Narration |
| `LearnScatterFitSim` | `newPointColor` | `string` | New Point Color |
| `LearnScatterFitSim` | `newPointRadius` | `number` | New Point Radius |
| `LearnScatterFitSim` | `pauseLabel` | `string` | Pause Button Label |
| `LearnScatterFitSim` | `pointMarginPct` | `number` | Point Margin Percent |
| `LearnScatterFitSim` | `resetLabel` | `string` | Reset Button Label |
| `LearnScatterFitSim` | `residualColor` | `string` | Residual Color |
| `LearnScatterFitSim` | `residualDash` | `string` | Residual Dash Style |
| `LearnScatterFitSim` | `revealLabel` | `string` | Reveal Fit Button Label |
| `LearnScatterFitSim` | `rosterSource` | `string` | Roster Source |
| `LearnScatterFitSim` | `runLabel` | `string` | Run Button Label |
| `LearnScatterFitSim` | `showAxes` | `boolean` | Show Axes |
| `LearnScatterFitSim` | `showGrid` | `boolean` | Show Grid |
| `LearnScatterFitSim` | `showR` | `boolean` | Show r and R² |
| `LearnScatterFitSim` | `showResiduals` | `boolean` | Show Residuals |
| `LearnScatterFitSim` | `showTickLabels` | `boolean` | Show Tick Labels |
| `LearnScatterFitSim` | `summary` | `string` | Concept |
| `LearnScatterFitSim` | `title` | `string` | Title |
| `LearnScatterFitSim` | `width` | `number` | Width |

### `std-learn-scenario`

Generic branching decision scenario — a config-declared node graph of situations and choices plays out as a choose-your-path story with modeled consequences: every choice shifts two config-named metrics, appends to a visible decision log, and moves to its declared next node, until a node with no choices ends the run with the final metrics and the full path. This simulates decisions rather than browsing records: the learner feels trade-offs compound. All vocabulary is config-declared, so the same mechanism serves any consequence-chain lesson: fiscal policy choices, ecosystem interventions, historical what-ifs, medical triage, engineering trade-offs. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnScenario from "std/behaviors/std-learn-scenario"
```

Entity: `ScenarioScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ScenarioModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `CHOOSE`, `RESTART` | `SCENARIO_SCENE`, `CHOICE_MADE`, `SCENARIO_RESTARTED` |
| `ScenarioSim` | `SCENARIO_SCENE`, `CHOOSE`, `RESTART` | `CHOOSE_PICKED`, `RESTART_PRESSED` |
| `ScenarioRasm` | `SCENARIO_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `SCENARIO_RASM_PAINT` | `SCENARIO_RASM_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `CHOOSE_PICKED`, `RESTART_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ScenarioModel` | `matchMode` | `string` | Match Mode |
| `ScenarioModel` | `metricAStart` | `number` | Metric A Start |
| `ScenarioModel` | `metricBStart` | `number` | Metric B Start |
| `ScenarioModel` | `nodes` | `[ScenarioNode]` | Nodes |
| `ScenarioModel` | `rosterSource` | `string` | Roster Source |
| `ScenarioModel` | `startId` | `string` | Start Node |
| `ScenarioModel` | `title` | `string` | Title |
| `ScenarioSim` | `metricALabel` | `string` | Metric A label |
| `ScenarioSim` | `metricBLabel` | `string` | Metric B label |
| `ScenarioSim` | `restartLabel` | `string` | Restart label |
| `ScenarioSim` | `summary` | `string` | Summary |
| `ScenarioRasm` | `buttonGap` | `number` | Button gap |
| `ScenarioRasm` | `buttonH` | `number` | Button height |
| `ScenarioRasm` | `decisionLabel` | `string` | Decision label |
| `ScenarioRasm` | `decisionsLabel` | `string` | Decisions label |
| `ScenarioRasm` | `endedLabel` | `string` | Ended label |
| `ScenarioRasm` | `gap` | `number` | Gap |
| `ScenarioRasm` | `id` | `string` | Id |
| `ScenarioRasm` | `lineH` | `number` | Line height |
| `ScenarioRasm` | `lookSet` | `string` | Look set |
| `ScenarioRasm` | `metricALabel` | `string` | Metric A label |
| `ScenarioRasm` | `metricBLabel` | `string` | Metric B label |
| `ScenarioRasm` | `order` | `number` | Order |
| `ScenarioRasm` | `outcomeLabel` | `string` | Outcome label |
| `ScenarioRasm` | `pad` | `number` | Panel padding |
| `ScenarioRasm` | `restartLabel` | `MessageKey` | Restart label |
| `ScenarioRasm` | `restartW` | `number` | Restart width |
| `ScenarioRasm` | `summary` | `string` | Summary |
| `ScenarioRasm` | `z` | `number` | Z |

### `std-learn-sim-3d`

Generic 3D simulation-transport (clock) instrument. Contract: the atom owns the transport and the clock but NOT the physics — a Play/Pause toggle, Reset and a SPEED_SET 0.5x/1x/2x/4x group (RUN and PAUSE inputs let a sibling drive the clock directly) drive a running flag and speed multiplier, and a 32ms tick advances steps and simTime by dt x speedMultiplier, emitting SIM_3D_TICK { dt, simTime } each step WITHOUT rendering; a composed sibling trait transitions directly on the SIM_3D_TICK / SIM_3D_UPDATED broadcasts (the same bare-event cascade the lab routers use), applies the domain physics, and owns the scene render — this atom renders no canvas. A caption readout shows steps, sim time, and current speed. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnSim3d from "std/behaviors/std-learn-sim-3d"
```

Entity: `Learn3DSimScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Learn3DSimTransport` | `MODE_SELECTED`, `TOGGLE_RUN`, `SPEED_SET`, `RUN`, `PAUSE`, `RESET` | `SIM_3D_TICK`, `SIM_3D_UPDATED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Learn3DSimTransport` | `chrome` | `boolean` | Chrome |
| `Learn3DSimTransport` | `dt` | `number` | Timestep |
| `Learn3DSimTransport` | `matchMode` | `string` | Match Mode |
| `Learn3DSimTransport` | `running` | `boolean` | Running |
| `Learn3DSimTransport` | `summary` | `string` | Concept |
| `Learn3DSimTransport` | `title` | `string` | Title |

### `std-learn-slope-probe`

Headless derivative probe for graph-riding learning boards: while the body authority's BODY_MOVED reports its `skating` flag (body riding the curve), it brackets the configured curve around the body's x and derives the local calculus readout — the slope dy/dx, a tangent-line segment of half-width `window` centered on the contact point, a rise-over-run triangle (run `triRun`, rise slope·run), and the glow window of curve samples around the contact — all written to a [runtime, shared] entity so the board renders the math the player is physically riding. Emits the sparse SLOPE_CHANGED signal only when the slope crosses a 0.5 bucket boundary, so fx and HUD meters react to *changes* in steepness without paying a per-tick event. The curve is the same sample table the body skates and the canvas draws — one source, three views. Renders nothing.

```clojure
uses LearnSlopeProbe from "std/behaviors/std-learn-slope-probe"
```

Entity: `SlopeProbeState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnSlopeProbe` | `SET_CURVE`, `BODY_MOVED`, `RESTART` | `SLOPE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnSlopeProbe` | `curve` | `[ProbeSample]` | Curve |
| `LearnSlopeProbe` | `running` | `boolean` | Running |
| `LearnSlopeProbe` | `triRun` | `number` | Triangle Run |
| `LearnSlopeProbe` | `window` | `number` | Tangent Window |

### `std-learn-speed-drill`

Generic speeded-response drill — a config-declared item roster of prompt + options runs against a live countdown: answering while the clock runs scores the base points plus a speed bonus proportional to the time left, letting the clock hit zero counts as a miss and reveals the answer, and a streak counter rewards consecutive hits with an end-of-round summary of score and best streak. All vocabulary and timing is config-declared, so the same mechanism serves any fluency drill: times tables, sight vocabulary, chemical symbols, flag recognition, interval identification — anywhere fast retrieval is the skill. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnSpeedDrill from "std/behaviors/std-learn-speed-drill"
```

Entity: `SpeedDrillScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SpeedDrillSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `ANSWER`, `NEXT`, `RETRY` | `ANSWER_JUDGED`, `PROMPT_ADVANCED`, `ROUND_RESTARTED`, `LEARN_ROUND_COMPLETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SpeedDrillSim` | `basePoints` | `number` | Base Points |
| `SpeedDrillSim` | `emptyDescription` | `string` | Empty description |
| `SpeedDrillSim` | `emptyTitle` | `string` | Empty title |
| `SpeedDrillSim` | `items` | `[SpeedDrillItem]` | Items |
| `SpeedDrillSim` | `matchMode` | `string` | Match Mode |
| `SpeedDrillSim` | `nextLabel` | `string` | Next Label |
| `SpeedDrillSim` | `retryLabel` | `string` | Retry Label |
| `SpeedDrillSim` | `rosterSource` | `string` | Roster Source |
| `SpeedDrillSim` | `speedBonus` | `number` | Speed Bonus |
| `SpeedDrillSim` | `summary` | `string` | Concept |
| `SpeedDrillSim` | `timeLimit` | `number` | Time Limit |
| `SpeedDrillSim` | `title` | `string` | Title |

### `std-learn-stepper`

Generic staged-sequence instrument — the learner moves a Next/Prev cursor across an ordered roster of stages laid out as a timeline: a legend names each category color, the cursor stage rings and grows while past/future stages stay visually distinct by reveal state, the current stage label and description render prominently in a card, a per-category running tally updates live, progress reads stage k of n, and the Prev/Next cursor clamps deliberately at either end with a narrated note rather than silently doing nothing. The category-lens filter dims non-matching stages instead of hiding them, keeping the whole timeline in view. Stage and category vocabulary is entirely config-declared, so the same mechanism serves any ordered-sequence domain (periodization timelines, phase cycles, stellar evolution, and beyond) on a math-canvas. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnStepper from "std/behaviors/std-learn-stepper"
```

Entity: `LearnStepperScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnStepperModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `NEXT`, `PREV`, `FILTER_CATEGORY`, `RESET_STEPPER` | `LEARN_STEPPER_SCENE`, `STEPPER_ADVANCED` |
| `LearnStepperSim` | `LEARN_STEPPER_SCENE`, `NEXT`, `PREV`, `FILTER_CATEGORY`, `RESET_STEPPER` | `NEXT_PRESSED`, `PREV_PRESSED`, `FILTER_PICKED`, `RESET_PRESSED` |
| `LearnStepperRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `LEARN_STEPPER_SCENE`, `RASM_MEASURED`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `STEPPER_RASM_PRESS`, `STEPPER_RASM_PAINT` | `STEPPER_RASM_PAINT`, `STEPPER_RASM_PRESS`, `RASM_PAINT`, `RASM_EXTENT`, `NEXT_PRESSED`, `PREV_PRESSED`, `FILTER_PICKED`, `RESET_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnStepperModel` | `allSummary` | `string` | All-Lens Summary |
| `LearnStepperModel` | `atEndNote` | `string` | At-End Note |
| `LearnStepperModel` | `categories` | `[LearnStepperCategory]` | Categories |
| `LearnStepperModel` | `categorySummaries` | `[LearnStepperCategorySummary]` | Category Summaries |
| `LearnStepperModel` | `matchMode` | `string` | Match Mode |
| `LearnStepperModel` | `maxPosition` | `number` | Max Position |
| `LearnStepperModel` | `minPosition` | `number` | Min Position |
| `LearnStepperModel` | `rosterSource` | `string` | Roster Source |
| `LearnStepperModel` | `stages` | `[LearnStepperStage]` | Stages |
| `LearnStepperModel` | `startPrompt` | `string` | Start Prompt |
| `LearnStepperModel` | `title` | `string` | Title |
| `LearnStepperSim` | `allLabel` | `string` | All Filter Label |
| `LearnStepperSim` | `animate` | `boolean` | Animate |
| `LearnStepperSim` | `axisMarginLeft` | `number` | Axis Left Margin |
| `LearnStepperSim` | `axisMarginRight` | `number` | Axis Right Margin |
| `LearnStepperSim` | `axisY` | `number` | Axis Y |
| `LearnStepperSim` | `backgroundColor` | `string` | Background Color |
| `LearnStepperSim` | `height` | `number` | Height |
| `LearnStepperSim` | `interactive` | `boolean` | Interactive |
| `LearnStepperSim` | `markerHighlightRadius` | `number` | Marker Highlight Radius |
| `LearnStepperSim` | `markerRadius` | `number` | Marker Radius |
| `LearnStepperSim` | `summary` | `string` | Concept |
| `LearnStepperSim` | `unreachedColor` | `string` | Unreached Marker Color |
| `LearnStepperSim` | `width` | `number` | Width |
| `LearnStepperRasm` | `allLabel` | `string` | All Filter Label |
| `LearnStepperRasm` | `axisMarginLeft` | `number` | Axis Left Margin |
| `LearnStepperRasm` | `axisMarginRight` | `number` | Axis Right Margin |
| `LearnStepperRasm` | `axisY` | `number` | Axis Y |
| `LearnStepperRasm` | `barH` | `number` | Progress bar height |
| `LearnStepperRasm` | `btnH` | `number` | Button height |
| `LearnStepperRasm` | `btnW` | `number` | Button width |
| `LearnStepperRasm` | `cardTitleH` | `number` | Card title height |
| `LearnStepperRasm` | `chartH` | `number` | Timeline height |
| `LearnStepperRasm` | `gap` | `number` | Gap |
| `LearnStepperRasm` | `id` | `string` | Id |
| `LearnStepperRasm` | `legendY` | `number` | Legend Y |
| `LearnStepperRasm` | `lensH` | `number` | Lens button height |
| `LearnStepperRasm` | `lensW` | `number` | Lens button width |
| `LearnStepperRasm` | `lineH` | `number` | Line height |
| `LearnStepperRasm` | `lookSet` | `string` | Look set |
| `LearnStepperRasm` | `markerHighlightRadius` | `number` | Marker Highlight Radius |
| `LearnStepperRasm` | `markerRadius` | `number` | Marker Radius |
| `LearnStepperRasm` | `nextKey` | `MessageKey` | Next label |
| `LearnStepperRasm` | `pad` | `number` | Card padding |
| `LearnStepperRasm` | `pillH` | `number` | Pill height |
| `LearnStepperRasm` | `pillW` | `number` | Badge width |
| `LearnStepperRasm` | `prevKey` | `MessageKey` | Prev label |
| `LearnStepperRasm` | `resetKey` | `MessageKey` | Reset label |
| `LearnStepperRasm` | `rowGap` | `number` | Row gap |
| `LearnStepperRasm` | `summary` | `string` | Concept |
| `LearnStepperRasm` | `tallyW` | `number` | Tally pill width |
| `LearnStepperRasm` | `unreachedColor` | `string` | Unreached Marker Color |
| `LearnStepperRasm` | `z` | `number` | Z |

### `std-learn-trace-player`

Generic auto-playing frame-sequence instrument — the timed-autoplay sibling of std-learn-stepper: a config-declared ordered roster of frames (each frame a label, caption, and a numeric value snapshot with optional highlighted indices) advances on a fixed tick while Play is engaged, Pause freezes the cursor in place, and Restart rewinds to the first frame; reaching the last frame either loops back to the start (config loop) or stops and emits a completion signal. The current frame's values render as bars on an algorithm-canvas with highlighted indices picked out by color, alongside a frame k of n readout and a caption card narrating what changed, so the same mechanism serves any ordered numeric-trace domain (sorting steps, iterative approximations, simulation snapshots, and beyond). Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnTracePlayer from "std/behaviors/std-learn-trace-player"
```

Entity: `TracePlayerScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TracePlayerModel` | `MODE_SELECTED`, `ROSTER_LOADED`, `TOGGLE_RUN`, `SPEED_SET`, `PLAY`, `PAUSE`, `RESTART` | `TRACE_SCENE`, `FRAME_ADVANCED`, `TRACE_DONE` |
| `TracePlayerSim` | `TRACE_SCENE`, `TOGGLE_RUN`, `SPEED_SET`, `RESTART` | `TOGGLE_RUN_PRESSED`, `SPEED_PICKED`, `RESTART_PRESSED` |
| `TracePlayerRasm` | `TRACE_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `TRACE_ACT`, `TRACE_PAINT` | `TRACE_PAINT`, `TRACE_ACT`, `RASM_PAINT`, `RASM_EXTENT`, `TOGGLE_RUN_PRESSED`, `SPEED_PICKED`, `RESTART_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TracePlayerModel` | `baseColor` | `string` | Base Bar Color |
| `TracePlayerModel` | `frames` | `[TraceFrame]` | Frames |
| `TracePlayerModel` | `highlightColor` | `string` | Highlight Bar Color |
| `TracePlayerModel` | `loop` | `boolean` | Loop |
| `TracePlayerModel` | `matchMode` | `string` | Match Mode |
| `TracePlayerModel` | `rosterSource` | `string` | Roster Source |
| `TracePlayerModel` | `tickMs` | `number` | Tick Milliseconds |
| `TracePlayerModel` | `title` | `string` | Title |
| `TracePlayerSim` | `backgroundColor` | `string` | Background Color |
| `TracePlayerSim` | `height` | `number` | Height |
| `TracePlayerSim` | `summary` | `string` | Concept |
| `TracePlayerSim` | `width` | `number` | Width |
| `TracePlayerRasm` | `barFill` | `number` | Bar fill |
| `TracePlayerRasm` | `btnH` | `number` | Button height |
| `TracePlayerRasm` | `chartH` | `number` | Chart height |
| `TracePlayerRasm` | `chartMax` | `number` | Chart axis maximum |
| `TracePlayerRasm` | `gap` | `number` | Gap |
| `TracePlayerRasm` | `id` | `string` | Id |
| `TracePlayerRasm` | `lookSet` | `string` | Look set |
| `TracePlayerRasm` | `pad` | `number` | Padding |
| `TracePlayerRasm` | `pauseLabel` | `MessageKey` | pause label |
| `TracePlayerRasm` | `playLabel` | `MessageKey` | play label |
| `TracePlayerRasm` | `playW` | `number` | Play width |
| `TracePlayerRasm` | `progressH` | `number` | Progress height |
| `TracePlayerRasm` | `restartLabel` | `MessageKey` | restart label |
| `TracePlayerRasm` | `restartW` | `number` | Restart width |
| `TracePlayerRasm` | `speed05Label` | `MessageKey` | speed05 label |
| `TracePlayerRasm` | `speed1Label` | `MessageKey` | speed1 label |
| `TracePlayerRasm` | `speed2Label` | `MessageKey` | speed2 label |
| `TracePlayerRasm` | `speed4Label` | `MessageKey` | speed4 label |
| `TracePlayerRasm` | `speedW` | `number` | Speed width |
| `TracePlayerRasm` | `summary` | `string` | Concept |
| `TracePlayerRasm` | `summaryH` | `number` | Summary height |
| `TracePlayerRasm` | `titleH` | `number` | Title height |
| `TracePlayerRasm` | `z` | `number` | Z |

### `std-learn-train-loop`

Generic watch-a-model-train instrument — full-batch gradient descent on a small config-declared dataset, one epoch per transport step. The model family is a config choice (linear y = w·x + b with MSE, logistic p = sigmoid(w·x + b) with log-loss, or polynomial y = Σ wₖ·xᵏ up to a degree knob, with an optional L2 penalty). Points are split into train and validation sets, by each point's own split field or deterministically by index from a validation fraction, and the canvas draws the data with the current model curve beside live train and validation loss curves over epochs, with epoch, loss, overfitting-gap and best-validation-epoch readouts and a learning-rate slider the learner can move while it trains. Reaching the target validation loss within maxEpochs converges and completes the round; a loss above the divergence ceiling stops the run as diverged. Step/Run/Pause/Reset come from the composed std-learn-transport clock. Every label, caption, color and narration phrase is config-declared so the same mechanism teaches learning rate, convergence, overfitting and regularization in any domain. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnTrainLoop from "std/behaviors/std-learn-train-loop"
```

Entity: `LearnTrainLoopScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnTrainLoopTransport` | `MODE_SELECTED`, `STEP`, `TOGGLE_RUN`, `RESET`, `SPEED_SET` | `LEARN_STEP`, `LEARN_RESET`, `LEARN_UPDATED` |
| `LearnTrainLoopSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `LEARN_STEP`, `LEARN_RESET`, `SET_LEARNING_RATE`, `LEARN_UPDATED` | `TRAIN_EPOCH`, `TRAIN_DIVERGED`, `TRAIN_CONVERGED`, `LEARN_ROUND_COMPLETE`, `RESET`, `STEP`, `TOGGLE_RUN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnTrainLoopTransport` | `autoRun` | `boolean` | Auto Run |
| `LearnTrainLoopTransport` | `chrome` | `boolean` | Chrome |
| `LearnTrainLoopTransport` | `compact` | `boolean` | Compact controls |
| `LearnTrainLoopTransport` | `doneLabel` | `string` | Done label |
| `LearnTrainLoopTransport` | `matchMode` | `string` | Match Mode |
| `LearnTrainLoopTransport` | `ofWord` | `string` | Of word |
| `LearnTrainLoopTransport` | `pauseLabel` | `string` | Pause label |
| `LearnTrainLoopTransport` | `pausedLabel` | `string` | Paused label |
| `LearnTrainLoopTransport` | `playLabel` | `string` | Play label |
| `LearnTrainLoopTransport` | `resetLabel` | `string` | Reset label |
| `LearnTrainLoopTransport` | `runWhenVisible` | `boolean` | Play when visible |
| `LearnTrainLoopTransport` | `runningLabel` | `string` | Running label |
| `LearnTrainLoopTransport` | `speedLabel` | `string` | Speed label |
| `LearnTrainLoopTransport` | `stepIntervalMs` | `number` | Step Interval (ms) |
| `LearnTrainLoopTransport` | `stepLabel` | `string` | Step label |
| `LearnTrainLoopTransport` | `stepWord` | `string` | Step word |
| `LearnTrainLoopTransport` | `summary` | `string` | Concept |
| `LearnTrainLoopTransport` | `title` | `string` | Title |
| `LearnTrainLoopTransport` | `totalSteps` | `int` | Total Steps |
| `LearnTrainLoopSim` | `bestEpochLabel` | `string` | Best Epoch Label |
| `LearnTrainLoopSim` | `convergedLabel` | `string` | Converged Label |
| `LearnTrainLoopSim` | `degree` | `number` | Polynomial Degree |
| `LearnTrainLoopSim` | `divergeLoss` | `number` | Divergence Loss |
| `LearnTrainLoopSim` | `divergedLabel` | `string` | Diverged Label |
| `LearnTrainLoopSim` | `doneLabel` | `string` | Done Label |
| `LearnTrainLoopSim` | `epochLabel` | `string` | Epoch Label |
| `LearnTrainLoopSim` | `fitCaption` | `string` | Fit Caption |
| `LearnTrainLoopSim` | `gapLabel` | `string` | Gap Label |
| `LearnTrainLoopSim` | `gridStep` | `number` | Grid Step |
| `LearnTrainLoopSim` | `height` | `number` | Fit Height |
| `LearnTrainLoopSim` | `idleLabel` | `string` | Idle Label |
| `LearnTrainLoopSim` | `initWeights` | `[number]` | Initial Weights |
| `LearnTrainLoopSim` | `l2` | `number` | L2 Penalty |
| `LearnTrainLoopSim` | `learningRate` | `number` | Learning Rate |
| `LearnTrainLoopSim` | `learningRateCaption` | `string` | Learning Rate Caption |
| `LearnTrainLoopSim` | `lossCaption` | `string` | Loss Caption |
| `LearnTrainLoopSim` | `lossGridStep` | `number` | Loss Grid Step |
| `LearnTrainLoopSim` | `lossHeight` | `number` | Loss Height |
| `LearnTrainLoopSim` | `lossMax` | `number` | Loss Axis Max |
| `LearnTrainLoopSim` | `lrMax` | `number` | Learning Rate Max |
| `LearnTrainLoopSim` | `lrMin` | `number` | Learning Rate Min |
| `LearnTrainLoopSim` | `lrStep` | `number` | Learning Rate Step |
| `LearnTrainLoopSim` | `matchMode` | `string` | Match Mode |
| `LearnTrainLoopSim` | `maxDegree` | `number` | Max Degree |
| `LearnTrainLoopSim` | `maxEpochs` | `number` | Max Epochs |
| `LearnTrainLoopSim` | `modelColor` | `string` | Model Color |
| `LearnTrainLoopSim` | `modelKind` | `string` | Model Kind |
| `LearnTrainLoopSim` | `modelLabel` | `string` | Model Label |
| `LearnTrainLoopSim` | `narrationConverged` | `string` | Converged Narration |
| `LearnTrainLoopSim` | `narrationDiverged` | `string` | Diverged Narration |
| `LearnTrainLoopSim` | `narrationDone` | `string` | Done Narration |
| `LearnTrainLoopSim` | `narrationIdle` | `string` | Idle Narration |
| `LearnTrainLoopSim` | `narrationTraining` | `string` | Training Narration |
| `LearnTrainLoopSim` | `ofWord` | `string` | Of Word |
| `LearnTrainLoopSim` | `pointRadius` | `number` | Point Radius |
| `LearnTrainLoopSim` | `points` | `[LearnTrainLoopPoint]` | Points |
| `LearnTrainLoopSim` | `rosterSource` | `string` | Roster Source |
| `LearnTrainLoopSim` | `showGrid` | `boolean` | Show Grid |
| `LearnTrainLoopSim` | `splitLabel` | `string` | Split Label |
| `LearnTrainLoopSim` | `splitMode` | `string` | Split Mode |
| `LearnTrainLoopSim` | `summary` | `string` | Concept |
| `LearnTrainLoopSim` | `targetValLoss` | `number` | Target Validation Loss |
| `LearnTrainLoopSim` | `title` | `string` | Title |
| `LearnTrainLoopSim` | `trainColor` | `string` | Train Color |
| `LearnTrainLoopSim` | `trainLossLabel` | `string` | Train Loss Label |
| `LearnTrainLoopSim` | `trainingLabel` | `string` | Training Label |
| `LearnTrainLoopSim` | `valColor` | `string` | Validation Color |
| `LearnTrainLoopSim` | `valFraction` | `number` | Validation Fraction |
| `LearnTrainLoopSim` | `valLossLabel` | `string` | Validation Loss Label |
| `LearnTrainLoopSim` | `width` | `number` | Width |
| `LearnTrainLoopSim` | `xMax` | `number` | X Axis Max |
| `LearnTrainLoopSim` | `xMin` | `number` | X Axis Min |
| `LearnTrainLoopSim` | `yMax` | `number` | Y Axis Max |
| `LearnTrainLoopSim` | `yMin` | `number` | Y Axis Min |

### `std-learn-transport`

Generic 2D step-transport (clock) instrument — the substrate twin of std-learn-sim-3d for discrete-step instruments. Contract: the atom owns the Step/Run-Pause/Reset transport and the clock but NOT the subject computation — STEP advances one step manually, TOGGLE_RUN engages a 32ms tick that accumulates elapsed time and fires one step every stepIntervalMs, RESET zeroes the counters and restores autoRun. Every step (button or clock) broadcasts LEARN_STEP; a composed sibling trait transitions directly on the LEARN_STEP / LEARN_RESET / LEARN_UPDATED broadcasts (the same bare-event cascade the lab routers use), applies the domain computation, halts the clock by setting the shared entity's done flag (the sibling is done's ONLY writer — it must also clear it on LEARN_RESET), and owns the scene render — this atom renders only its control strip and step caption. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnTransport from "std/behaviors/std-learn-transport"
```

Entity: `LearnTransportScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnTransportSim` | `MODE_SELECTED`, `STEP`, `TOGGLE_RUN`, `RESET`, `SPEED_SET` | `LEARN_STEP`, `LEARN_RESET`, `LEARN_UPDATED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnTransportSim` | `autoRun` | `boolean` | Auto Run |
| `LearnTransportSim` | `chrome` | `boolean` | Chrome |
| `LearnTransportSim` | `compact` | `boolean` | Compact controls |
| `LearnTransportSim` | `doneLabel` | `string` | Done label |
| `LearnTransportSim` | `matchMode` | `string` | Match Mode |
| `LearnTransportSim` | `ofWord` | `string` | Of word |
| `LearnTransportSim` | `pauseLabel` | `string` | Pause label |
| `LearnTransportSim` | `pausedLabel` | `string` | Paused label |
| `LearnTransportSim` | `playLabel` | `string` | Play label |
| `LearnTransportSim` | `resetLabel` | `string` | Reset label |
| `LearnTransportSim` | `runWhenVisible` | `boolean` | Play when visible |
| `LearnTransportSim` | `runningLabel` | `string` | Running label |
| `LearnTransportSim` | `speedLabel` | `string` | Speed label |
| `LearnTransportSim` | `stepIntervalMs` | `number` | Step Interval (ms) |
| `LearnTransportSim` | `stepLabel` | `string` | Step label |
| `LearnTransportSim` | `stepWord` | `string` | Step word |
| `LearnTransportSim` | `summary` | `string` | Concept |
| `LearnTransportSim` | `title` | `string` | Title |
| `LearnTransportSim` | `totalSteps` | `int` | Total Steps |

### `std-learn-tree`

Generic ordered-tree builder instrument — inserts values one by one from a config-declared sequence, each value descends left/right by comparison against the current node and attaches as a leaf; the tree renders on algo-graph-canvas (layout: tree, auto-positioned from the parent/child edges), settled nodes green, the descent cursor red, the comparison trail amber. Traverse sweeps the tree to the chosen order (inorder/preorder/levelorder) one node per press or on auto-run, narrating the visit order so far. Vocabulary, sample values, colors, and labels are entirely config-declared, so the same mechanism serves any ordered-tree domain. Standalone by default; behind a lab router set matchMode and it renders only when MODE_SELECTED matches.

```clojure
uses LearnTree from "std/behaviors/std-learn-tree"
```

Entity: `LearnTreeScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LearnTreeSim` | `MODE_SELECTED`, `ROSTER_LOADED`, `INSERT_VALUE`, `DELETE_VALUE`, `RUN_TRAVERSAL`, `TOGGLE_RUN`, `RESET` | `TREE_UPDATED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LearnTreeSim` | `autoRun` | `boolean` | Auto Run |
| `LearnTreeSim` | `backgroundColor` | `string` | Background Color |
| `LearnTreeSim` | `balanced` | `boolean` | Balance Readout |
| `LearnTreeSim` | `height` | `number` | Height |
| `LearnTreeSim` | `matchMode` | `string` | Match Mode |
| `LearnTreeSim` | `rosterSource` | `string` | Roster Source |
| `LearnTreeSim` | `showComparisons` | `boolean` | Show Comparisons |
| `LearnTreeSim` | `summary` | `string` | Concept |
| `LearnTreeSim` | `title` | `string` | Title |
| `LearnTreeSim` | `traversalKind` | `string` | Traversal Kind |
| `LearnTreeSim` | `values` | `[number]` | Values |
| `LearnTreeSim` | `width` | `number` | Width |

### `std-lesson-segments`

lesson text as segments. PARSE_LESSON { lessonId, text } answers LESSON_SEGMENTS { lessonId, segments }: the segment-renderer `segments` for a lesson written as markdown with learning tags. <prq>…</prq> is dropped; the first <activate> and the first <connect> become the leading activate and connect segments; then, in text order, <reflect> becomes reflect, <bloom level="…"> becomes bloom (its <question>/<answer> pair, or the bare text as the question), <question>…</question><answer>…</answer> becomes quiz and <visualize type="…" description="…"/> becomes visualization. A tag left open runs to the next learning tag, a blank line before a heading, or the end. Text between tags becomes markdown, with each fenced code block its own code segment (the info line's first word is the language; a `run` word or a `-runnable` suffix marks it runnable). Tag names match in any case.

```clojure
uses LessonSegments from "std/behaviors/std-lesson-segments"
```

Entity: `LessonParse` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LessonSegments` | `PARSE_LESSON` | `LESSON_SEGMENTS` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LessonSegments` | `answersBelow` | `string` | Answers below |
| `LessonSegments` | `bloomLevels` | `[LessonBloomTag]` | Bloom levels |
| `LessonSegments` | `missingAnswer` | `string` | Missing answer |
| `LessonSegments` | `visualizationTypes` | `[LessonVisualTag]` | Visualization types |

### `std-markdown-blocks`

markdown text as blocks, for a painter that does not parse. MARKDOWN_PARSE { key, text } answers MARKDOWN_BLOCKS { key, blocks }. A block is one of: heading (level 1 to 6, ATX `# ` or setext `===`/`---` underline), paragraph, bullet (an item of a `-`, `+` or `*` list, with its nesting depth from 0), numbered (an item of a `1.` or `1)` list, with the number as written and its depth), code (a fenced block of backticks or tildes: its language is the info line's first word and its content is verbatim, never parsed inline, with up to the fence's indent removed), quote (consecutive `>` lines, lazy continuations included, as one block of inline text) and rule (`---`, `***` or `___`, three or more, spaces allowed). A text block (heading, paragraph, bullet, numbered, quote) carries `spans`, its inline runs in order: plain, bold (`**x**` or `__x__`), italic (`*x*` or `_x_`; an underscore inside a word stays plain), code (`` `x` ``) and link (`[text](href)`); `content` is the spans' text joined. Lines of one block are joined with a single space. A lone `*` or an unclosed marker stays plain. Blocks follow CommonMark for these constructs; out of scope, and read as paragraph text: tables, raw HTML, images, footnotes, indented code, nested emphasis, backslash escapes, link titles and reference links, hard line breaks, blocks nested inside a quote or list item. Deterministic and pure: it reads only the text.

```clojure
uses MarkdownBlocks from "std/behaviors/std-markdown-blocks"
```

Entity: `MarkdownParse` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MarkdownBlocks` | `MARKDOWN_PARSE` | `MARKDOWN_BLOCKS` |

<a id="factories"></a>

## Pattern factories

One `ui-*` behavior per UI pattern, generated 1:1 from the pattern registry: its config knobs are the pattern's props.

| Name | Description |
|---|---|
| `ui-algo-graph-canvas` | AlgoGraphCanvas |
| `ui-algorithm-canvas` | AlgorithmCanvas |
| `ui-biology-canvas` | BiologyCanvas |
| `ui-chemistry-canvas` | ChemistryCanvas |
| `ui-learning-canvas` | LearningCanvas |
| `ui-math-canvas` | MathCanvas |
| `ui-physics-canvas` | PhysicsCanvas |

---

← [Games](../../reference/behaviors/ui-game.md) · [AVL](../../reference/behaviors/ui-avl.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/ui-learning)
