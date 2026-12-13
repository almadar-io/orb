<!-- Generated from the Orb site docs (/docs/reference/behaviors/ui-game) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Games

80 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-arcade-flow`

Headless win/lose authority for the arcade play-for-tickets loop: owns only result. Listens SCORE_CHANGED (tickets + tokens) and sets result to won once tickets reach the target, lost when tokens run out first, else none. Renders nothing.

```clojure
uses ArcadeFlow from "std/behaviors/std-arcade-flow"
```

Entity: `ArcadeFlowData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ArcadeFlow` | `SCORE_CHANGED`, `RESTART` | `GAME_END` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ArcadeFlow` | `running` | `boolean` | Running |
| `ArcadeFlow` | `ticketsToWin` | `number` | Tickets To Win |

### `std-arcade-play`

Headless arcade play-economy mechanic: the SOLE writer of tokens + tickets + machines. Applies a PLAY_MACHINE intent (spends a token, rolls a pseudo-random ticket payout within a configured range, emits BURST + SCORE_CHANGED). Renders nothing.

```clojure
uses ArcadePlay from "std/behaviors/std-arcade-play"
```

Entity: `ArcadePlayData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ArcadePlay` | `PLAY_MACHINE`, `RESTART` | `BURST`, `SCORE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ArcadePlay` | `machines` | `[Machine]` | Machines |
| `ArcadePlay` | `maxPayout` | `number` | Max Payout |
| `ArcadePlay` | `minPayout` | `number` | Min Payout |
| `ArcadePlay` | `running` | `boolean` | Running |
| `ArcadePlay` | `startTokens` | `number` | Start Tokens |

### `std-area-fill`

Headless area-fill mechanic: the player paints area under a curve by moving through a fill region. Listens BODY_MOVED and, per fill, accumulates height(x) × |dx| while the player is inside the fill's x-range (the per-tick step is clamped to 0.5 world units — the physical per-tick maximum — so teleports and respawns paint nothing) — height is linear interpolation of the config curve samples above the fill's baseline (the platformer body's leftSamp/rightSamp idiom). rateMode picks the rate: "area" (height × |dx|, default — fills fastest where the curve is tallest), "speed" (|dx| only, flat rate), or "ride" (|dx| only while the move reports skating — walking the same distance paints nothing). When a fill's filled reaches its target it flips reported and emits AREA_FILLED once (the shared entity carries the rest); each fill also stamps a frontier (x0 + span × min(1, filled/target)) so boards can shade the painted region left-to-right as the gauge grows. RESTART resets every live fill (re-arming the live entity set, so SET_FILLS-injected fills survive respawns). SET_FILLS replaces the fill set at runtime for boards that import their fills. Renders nothing; boards shade the painted region and read filled/frontier from the shared entity (the render authority).

```clojure
uses AreaFill from "std/behaviors/std-area-fill"
```

Entity: `AreaFillData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AreaFill` | `BODY_MOVED`, `SET_FILLS`, `RESTART` | `AREA_FILLED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AreaFill` | `fills` | `[AreaFillSpec]` | Fills |
| `AreaFill` | `running` | `boolean` | Running |

### `std-audio-cue`

Headless-ish sound driver: the SOLE writer of cue/cueSeq/music/muted/volume, rendered through the game-audio-cue atom, which plays the sounds this atom resolves. Intents: CUE plays a one-shot SFX by manifest key (cueSeq increments so the same key can re-fire), MUSIC crossfades to a looping track by key, STOP_MUSIC fades it out, MUTE/UNMUTE/TOGGLE_MUTE flip playback and emit AUDIO_MUTED, SET_VOLUME sets master volume, RESTART reseeds from config. The manifest and baseUrl are config, not runtime state, and are resolved here: the host only ever receives the resolved sound (cuePlay, musicPlay, autostart). Swap them per game by rebinding this atom's config, never by hand-authoring a second audio layer.

```clojure
uses AudioCue from "std/behaviors/std-audio-cue"
```

Entity: `AudioState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AudioCue` | `CUE`, `MUSIC`, `STOP_MUSIC`, `MUTE`, `UNMUTE`, `TOGGLE_MUTE`, `SET_VOLUME`, `RESTART` | `AUDIO_MUTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AudioCue` | `baseUrl` | `string` | Base Url |
| `AudioCue` | `initialMusic` | `string` | Initial Music |
| `AudioCue` | `initialMuted` | `boolean` | Initial Muted |
| `AudioCue` | `initialVolume` | `number` | Initial Volume |
| `AudioCue` | `manifest` | `Map<string,SoundEntry>` | Manifest |
| `AudioCue` | `slot` | `slot` | Slot |
| `AudioCue` | `stopFadeMs` | `number` | Stop Fade Ms |

### `std-camera-rig`

Headless camera authority: the SOLE writer of camX/camY/camZoom on side-view and top-down boards. Every 33ms camera tick it eases camX/camY toward (camTargetX + camLead, camTargetY) — a dead-zone camera: inside deadzoneX/deadzoneY the axis holds, outside it lerps by stiffness — clamps the result to bounds, eases camZoom toward camTargetZoom the same way, and decays camShake toward 0 by shakeDecay. Intents: FOLLOW retargets from a moving body's x/y/vx (vx feeds camLead, the horizontal look-ahead), CUT snaps position+target instantly (no ease, for teleports/cutscenes), SET_ZOOM retargets zoom (clamped to minZoom/maxZoom), SHAKE sets camShake for a consumer to jitter with at bind time — this atom never writes shake into camX/camY itself, RESTART reseeds from config. Emits CAMERA_MOVED every tick. Renders nothing — a board binds its own canvas camera prop straight to camX/camY/camZoom.

```clojure
uses CameraRig from "std/behaviors/std-camera-rig"
```

Entity: `CameraState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CameraRig` | `FOLLOW`, `CUT`, `SET_ZOOM`, `SHAKE`, `RESTART` | `CAMERA_MOVED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CameraRig` | `bounds` | `CameraBounds` | Bounds |
| `CameraRig` | `deadzoneX` | `number` | Dead Zone X |
| `CameraRig` | `deadzoneY` | `number` | Dead Zone Y |
| `CameraRig` | `lead` | `number` | Lead |
| `CameraRig` | `maxZoom` | `number` | Max Zoom |
| `CameraRig` | `minZoom` | `number` | Min Zoom |
| `CameraRig` | `running` | `boolean` | Running |
| `CameraRig` | `shakeDecay` | `number` | Shake Decay |
| `CameraRig` | `start` | `CameraPos` | Start Position |
| `CameraRig` | `stiffness` | `number` | Stiffness |
| `CameraRig` | `zoom` | `number` | Zoom |

### `std-chase-ai`

Headless chase-AI mechanic: enemies damage adjacent targets, else step toward the nearest target respecting tile passability and occupancy.

```clojure
uses ChaseAi from "std/behaviors/std-chase-ai"
```

Entity: `ChaseState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ChaseAi` | none | `BURST`, `UNITS_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ChaseAi` | `gridHeight` | `number` | Grid Height |
| `ChaseAi` | `gridWidth` | `number` | Grid Width |
| `ChaseAi` | `running` | `boolean` | Running |
| `ChaseAi` | `tiles` | `[Tile]` | Initial Tiles |
| `ChaseAi` | `units` | `[Unit]` | Initial Units |

### `std-choice-gate`

Headless choice-gate mechanic for side-view boards: a gate of N labeled option platforms where progress stops until the player commits to an answer. Listens BODY_MOVED and judges a gate when the player stands grounded on one of its option platforms (|dx| <= reachX of the option center, |dy| <= reachY of the gate's option plane — the pad-lock touch pattern): the correct option stamps the gate solved + chosen on the shared entity and emits CHOICE_CORRECT once (a solved gate never judges again, so the path stays open); a wrong option emits CHOICE_WRONG carrying the gate id, the chosen optionId, and the option's world position, so the board can bounce the player back and float the gate's hint (the board owns the bounce — the atom only reports). RESTART unsolves every live gate (re-arming the live entity set, so SET_GATES-injected gates survive respawns). SET_GATES replaces the gate set at runtime for boards that import their gates. Renders nothing; boards draw the option platforms and labels from the shared entity (the render authority). Corresponds to the design-sheet field(s): challenge, agency.

```clojure
uses ChoiceGate from "std/behaviors/std-choice-gate"
```

Entity: `ChoiceGateData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ChoiceGate` | `BODY_MOVED`, `SET_GATES`, `RESTART` | `CHOICE_UNKNOWN`, `CHOICE_CORRECT`, `CHOICE_WRONG` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ChoiceGate` | `gates` | `[ChoiceGate]` | Choice Gates |
| `ChoiceGate` | `reachX` | `number` | Reach X |
| `ChoiceGate` | `reachY` | `number` | Reach Y |
| `ChoiceGate` | `running` | `boolean` | Running |

### `std-coef-pad`

Headless coefficient-pad mechanic for graph-riding boards: floor pads that reshape the road the player is riding (y = a·f(x−h) + k). Listens BODY_MOVED and, when the player stands grounded on an unapplied pad (|dx| <= reachX, |dy| <= reachY of the pad center — the pad-lock touch pattern), stamps the pad applied on the shared entity and emits COEF_PAD_APPLIED carrying the pad position AND its mod (x0, x1, a, h, k), so the board can append the mod to the body authority's curveMods (std-platformer-body with curveModsEnabled) and hop the player onto the reshaped surface. When every pad is applied it emits COEF_PAD_SET_COMPLETED once. RESTART un-applies every live pad (re-arming the live entity set, so SET_PADS-injected pads survive respawns; the board clears curveMods alongside — the pad reports, the board owns the road). SET_PADS replaces the pad set at runtime for boards that import their pads. Renders nothing; boards draw the pads and read applied from the shared entity (the render authority).

```clojure
uses CoefPad from "std/behaviors/std-coef-pad"
```

Entity: `CoefPadData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CoefPadLock` | `BODY_MOVED`, `SET_PADS`, `RESTART` | `COEF_PAD_APPLIED`, `COEF_PAD_SET_COMPLETED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CoefPadLock` | `coefPads` | `[CoefPad]` | Coefficient Pads |
| `CoefPadLock` | `reachX` | `number` | Reach X |
| `CoefPadLock` | `reachY` | `number` | Reach Y |
| `CoefPadLock` | `running` | `boolean` | Running |

### `std-curve-fog`

Headless prediction-fog mechanic for graph-riding boards: in configured world regions the road ahead is only partially REVEALED — the atom listens BODY_MOVED and stamps fogX (the reveal horizon = player x + the region's lookAhead) onto the shared entity, and the board's render layer clips or ghosts every road sample past it, so the player must commit to jumps before the landing is visible and internalize where the function GOES (blowup, flattening, slow growth, divergence). Outside every region fogX sits at a large sentinel, i.e. fully revealed. Physics is untouched: the collider keeps the whole curve — the fog is purely visual. Renders nothing; boards clip their own curve/region samples against @entity.fogX (the render authority).

```clojure
uses CurveFog from "std/behaviors/std-curve-fog"
```

Entity: `CurveFogData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CurveFog` | `BODY_MOVED`, `RESTART` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CurveFog` | `regions` | `[CurveFogRegion]` | Fog Regions |
| `CurveFog` | `running` | `boolean` | Running |

### `std-dungeon-combat`

Headless dungeon combat authority: owns the enemy roster, hero HP, and kill score. Bump-attacks damage enemies; monster ticks chase the hero and deal contact damage.

```clojure
uses DungeonCombat from "std/behaviors/std-dungeon-combat"
```

Entity: `DungeonCombatData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DungeonCombat` | `ATTACK`, `MONSTER_TICK`, `RESTART` | `COMBAT_TARGET_MISSING`, `BURST`, `DEFEATED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DungeonCombat` | `attackDamage` | `number` | Attack Damage |
| `DungeonCombat` | `enemies` | `[Unit]` | Initial Enemies |
| `DungeonCombat` | `gridHeight` | `number` | Grid Height |
| `DungeonCombat` | `gridWidth` | `number` | Grid Width |
| `DungeonCombat` | `pointsPerKill` | `number` | Points Per Kill |
| `DungeonCombat` | `running` | `boolean` | Running |
| `DungeonCombat` | `startHp` | `number` | Start HP |
| `DungeonCombat` | `tiles` | `[Tile]` | Tiles |

### `std-force-sim`

A deterministic 2D particle-physics step solver, headless and subject-free. FORCE_SIM_REQUEST { key, bodies, springs, charges, wells, bounds, collide, damping, iterations, alphaDecay, seed } answers FORCE_SIM_DONE { key, bodies } with each body's settled { id, x, y }. A body has a position, a mass, a radius and a fixed flag; a fixed body never moves and still acts on the others. A spring between two bodies pulls or pushes them toward its rest length, the lighter end moving further. Charges push the bodies listed together in each scope list apart by an inverse-square force; with collide on, bodies of one scope whose radii overlap are also pushed out of each other. A well pulls its members toward a point (or toward a body when anchor names one, the point then an offset from it). A bounds rect keeps its members inside it (or an offset rect around the anchor body). Each iteration t sums every force on every body from the previous positions (in parallel, with a fixed grouping), adds it to the body's velocity, multiplies the velocity by damping (the share kept each tick) and moves the body; forces scale by alpha, which starts at the alpha of the request (1 when absent) and shrinks by the factor (1 - alphaDecay) every tick. A body that carries vx and vy starts exactly there with that velocity (a warm start: a request with a low alpha and few iterations settles from the given positions without scrambling them); only a body without vx gets the tiny seeded nudge that separates bodies placed on the same point. Same request, same answer.

```clojure
uses ForceSim from "std/behaviors/std-force-sim"
```

Entity: `ForceSimRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ForceSim` | `FORCE_SIM_REQUEST` | `FORCE_SIM_DONE` |

### `std-fx-narrative`

Headless pedagogy→fx translator for game boards and learning shells: turns high-level narrative events into big transient screen-space or world-space text effects consumed by std-fx-particles / fx-overlay. Levels emit NARRATE { text, style } and get a correctly styled, centered (or positioned) floating text burst without hand-rolling particle structs. Tutorials emit TUTORIAL_SHOW and the atom forwards SHOW to a composed std-tutorial-overlay trait. Renders nothing; centralizes the FX vocabulary so every level's teaching text looks and behaves the same. Corresponds to the design-sheet field(s): feedback.

```clojure
uses FxNarrative from "std/behaviors/std-fx-narrative"
```

Entity: `FxNarrativeData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FxNarrative` | `NARRATE`, `TUTORIAL_SHOW` | `FX_STYLE_UNKNOWN`, `BURST`, `SHOW` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FxNarrative` | `running` | `boolean` | Running |
| `FxNarrative` | `styles` | `Map<string,StyleDef>` | Styles |

### `std-fx-particles`

Headless transient-fx mechanic serving BOTH game boards and learning shells: appends spawned particles on BURST — stamping maxTtl (fade envelope), bornAt (epoch ms, smooth render interpolation) and position (scene {x, y: ground row z, z: height y}) when absent — decays each entry's ttl every tick, drops the dead ones, and clears on RESTART. Name-blind mechanism: the effect-kind vocabulary is consumer-declared (FxPreset tables at the render call sites). Composed onto a [runtime, shared] entity; renders nothing — the board/shell owns the single render authority (draw-fx-layer for space "world", fx-overlay for space "screen"). Corresponds to the design-sheet field(s): feedback, rewards.

```clojure
uses FxParticles from "std/behaviors/std-fx-particles"
```

Entity: `FxState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FxParticles` | `BURST`, `RESTART` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FxParticles` | `decayRate` | `number` | Decay Rate |
| `FxParticles` | `fx` | `[Fx]` | Initial Fx |
| `FxParticles` | `running` | `boolean` | Running |

### `std-fx-trail`

Headless motion-trail mechanic: records the moving body's recent positions as timestamped dots on a [runtime, shared] entity so the render layer can draw a fading comet trail. Rides the body authority's BODY_MOVED — appends a dot only when the body's speed exceeds minSpeed (standing still leaves no trail) and prunes dots older than ttl on the same pass, so no decay tick is needed and a stopped body's trail simply stops growing (the render side fades each dot by bornAt/ttl). RESTART clears. Renders nothing.

```clojure
uses FxTrail from "std/behaviors/std-fx-trail"
```

Entity: `FxTrailData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FxTrail` | `BODY_MOVED`, `RESTART` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FxTrail` | `minSpeed` | `number` | Min Speed |
| `FxTrail` | `running` | `boolean` | Running |
| `FxTrail` | `ttl` | `number` | Trail Ttl (ms) |

### `std-gate-lock`

Headless collectible-gate mechanic: doors that stay shut until the player's collected total reaches their cost. Listens COLLECT (the board's running total — stars, coins, keys) and flips every door whose cost is met, stamping open on the shared door rows and emitting GATE_OPENED for the first newly opened door (the shared entity is the render authority for the rest). While a closed door's rect contains the player it emits GATE_BLOCKED once per approach — re-arming only after the player steps out — so the board can answer with a PLACE back and a locked fx. RESTART re-locks every live door and zeroes the total (re-arming the live entity set, so SET_DOORS-injected doors survive respawns). SET_DOORS replaces the door set at runtime for boards that import their doors. Renders nothing; boards draw closed doors as bars/walls and open ones as gaps. Corresponds to the design-sheet field(s): challenge, rewards.

```clojure
uses GateLock from "std/behaviors/std-gate-lock"
```

Entity: `GateLockData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GateLock` | `COLLECT`, `BODY_MOVED`, `SET_DOORS`, `RESTART` | `GATE_OPENED`, `GATE_BLOCKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GateLock` | `doors` | `[Door]` | Doors |
| `GateLock` | `reachMargin` | `number` | Reach Margin |
| `GateLock` | `running` | `boolean` | Running |

### `std-gather`

Headless resource-gathering mechanic: owns features + wood + stone. Listens HERO_STEPPED and, when the hero lands on a wood/stone-type feature, increments the matching resource, removes the node, emits a BURST pickup particle, and emits RESOURCES so survival-flow can decide loss. Never writes units.

```clojure
uses Gather from "std/behaviors/std-gather"
```

Entity: `GatherData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Gather` | `HERO_STEPPED`, `RESTART` | `BURST`, `RESOURCES` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Gather` | `features` | `[Feature]` | Features |
| `Gather` | `running` | `boolean` | Running |
| `Gather` | `startStone` | `number` | Start Stone |
| `Gather` | `startWood` | `number` | Start Wood |
| `Gather` | `stoneType` | `string` | Stone Type |
| `Gather` | `woodType` | `string` | Wood Type |
| `Gather` | `yieldPerNode` | `number` | Yield Per Node |

### `std-gold`

Headless gold-economy mechanic: the SOLE writer of gold. Listens a mine-hit signal and adds a fixed yield; emits GOLD_CHANGED. Renders nothing.

```clojure
uses Gold from "std/behaviors/std-gold"
```

Entity: `GoldData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GoldMine` | `MINE_HIT`, `RESTART` | `GOLD_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GoldMine` | `running` | `boolean` | Running |
| `GoldMine` | `startGold` | `number` | Start Gold |
| `GoldMine` | `yieldAmount` | `number` | Yield Amount |

### `std-grid-tactics`

Headless grid-tactics unit-authority: the SOLE writer of units. Applies MOVE/ATTACK/SPAWN/HEAL intents from any source (player, AI, production, or progression) and runs the enemy AI_TURN pipeline, emitting BURST hit-particles and UNITS_CHANGED survivor counts. Renders nothing.

```clojure
uses GridTactics from "std/behaviors/std-grid-tactics"
```

Entity: `TacticsState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GridTactics` | `MOVE`, `ATTACK`, `SPAWN`, `HEAL`, `AI_TURN` | `BURST`, `UNITS_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GridTactics` | `attackDamage` | `number` | Attack Damage |
| `GridTactics` | `gridHeight` | `number` | Grid Height |
| `GridTactics` | `gridWidth` | `number` | Grid Width |
| `GridTactics` | `running` | `boolean` | Running |
| `GridTactics` | `tiles` | `[Tile]` | Tiles |
| `GridTactics` | `units` | `[Unit]` | Initial Units |

### `std-hero-nav`

Headless single-hero navigation authority: the SOLE writer of units + movesLeft on objective boards. Applies a budget-limited MOVE intent (steps the hero one tile, spends a move, emits HERO_STEPPED) and an optional WANDER intent (random step for neutral NPCs). Renders nothing.

```clojure
uses HeroNav from "std/behaviors/std-hero-nav"
```

Entity: `HeroNavData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HeroNav` | `MOVE`, `WANDER`, `RESTART` | `HERO_STEPPED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HeroNav` | `gridHeight` | `number` | Grid Height |
| `HeroNav` | `gridWidth` | `number` | Grid Width |
| `HeroNav` | `moveBudget` | `number` | Move Budget |
| `HeroNav` | `running` | `boolean` | Running |
| `HeroNav` | `tiles` | `[Tile]` | Tiles |
| `HeroNav` | `units` | `[Unit]` | Initial Units |

### `std-lives`

Headless lives + checkpoint authority for boards with stakes: owns lives, the current respawn point, and nothing else. DAMAGE (call sites rename their hazard sources — BODY_HAZARD, BODY_FELL, PATROL_HIT — onto it) costs one life, respecting an invulnerability window so overlapping hazards can't chain-drain; losing a life emits LIFE_LOST plus RESPAWN with the current checkpoint (boards route RESPAWN to the body authority's PLACE), and losing the last emits GAME_OVER instead. Checkpoints advance automatically: BODY_MOVED crossing a configured checkpoint's atX moves the respawn point forward and emits CHECKPOINT_REACHED once per checkpoint (tracked by furthest atX reached, so checkpoints are ordered along the run). RESTART reseeds lives and respawn to the spawn. Renders nothing — HUDs read lives off the shared entity. Corresponds to the design-sheet field(s): challenge, feedback.

```clojure
uses Lives from "std/behaviors/std-lives"
```

Entity: `LivesData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Lives` | `DAMAGE`, `BODY_MOVED`, `RESTART` | `LIFE_LOST`, `RESPAWN`, `GAME_OVER`, `CHECKPOINT_REACHED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Lives` | `checkpoints` | `[Checkpoint]` | Checkpoints |
| `Lives` | `invulnMs` | `number` | Invulnerability Window (ms) |
| `Lives` | `maxLives` | `number` | Max Lives |
| `Lives` | `running` | `boolean` | Running |
| `Lives` | `spawnX` | `number` | Spawn X |
| `Lives` | `spawnY` | `number` | Spawn Y |

### `std-loop-lock`

Headless winding-lock mechanic: locks that open only after the player travels a full revolution around their anchor. Listens BODY_MOVED and, while the player stays within a radial band of a lock's ring, accumulates the wrapped angular delta of their position into swept (radians, signed — either direction counts); when |swept| reaches turns × 2π the lock flips unlocked and emits LOOP_UNLOCKED once. Entering the band reseeds the angle so leaving and returning never jumps the sweep; progress is kept across exits, so a revolution can be completed in stages. RESTART re-locks every live lock (re-arming the live entity set, so SET_LOCKS-injected locks survive respawns). SET_LOCKS replaces the lock set at runtime for boards that import their locks. Renders nothing; boards draw the ring/chest and read swept from the shared entity (the render authority). Corresponds to the design-sheet field(s): challenge, rewards.

```clojure
uses LoopLock from "std/behaviors/std-loop-lock"
```

Entity: `LoopLockData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoopLock` | `BODY_MOVED`, `SET_LOCKS`, `RESTART` | `LOOP_UNLOCKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoopLock` | `locks` | `[LoopLock]` | Locks |
| `LoopLock` | `running` | `boolean` | Running |

### `std-market-flow`

Headless win/lose authority for market-service boards: owns only result. Listens SERVICE_CHANGED (served + lost) and sets result to won when enough customers are served, lost when too many patience timers expire, else none. Renders nothing.

```clojure
uses MarketFlow from "std/behaviors/std-market-flow"
```

Entity: `MarketFlowData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MarketFlow` | `SERVICE_CHANGED`, `RESTART` | `GAME_END` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MarketFlow` | `maxLost` | `number` | Max Lost |
| `MarketFlow` | `running` | `boolean` | Running |
| `MarketFlow` | `targetServed` | `number` | Target Served |

### `std-motion-body`

Headless continuous-motion authority: the SOLE writer of bodies + gravity + bias on physics boards. Every 50ms motion tick it integrates each body — thrust acceleration plus the board-wide bias field (biasAx/biasAy — the hill-force / wind / conveyor-belt channel, written only through the SET_BIAS intent) plus gravity feed velocity, damping bleeds it, maxSpeed caps it, velocity steps position, and the world walls clamp it (a clamped axis kills that axis's velocity). Intents: THRUST sets a body's acceleration (hold-to-push input: keydown pushes, keyup zeroes), IMPULSE kicks velocity instantly (jumps, d-pad nudges), PLACE teleports (spawns, curve-riding pins), SET_GRAVITY retunes the pull live, SET_BIAS steers the bias field, RESTART reseeds. Emits BODY_MOVED for the lead body (bodies[0]) every tick so boards that subscribe can react — boards that don't subscribe pay nothing. Renders nothing.

```clojure
uses MotionBody from "std/behaviors/std-motion-body"
```

Entity: `MotionBodyData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MotionBody` | `THRUST`, `IMPULSE`, `PLACE`, `SET_GRAVITY`, `SET_BIAS`, `RESTART` | `BODY_MOVED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MotionBody` | `bodies` | `[Body]` | Initial Bodies |
| `MotionBody` | `damping` | `number` | Damping |
| `MotionBody` | `gravity` | `number` | Gravity |
| `MotionBody` | `maxSpeed` | `number` | Max Speed |
| `MotionBody` | `running` | `boolean` | Running |
| `MotionBody` | `xMax` | `number` | Right Wall |
| `MotionBody` | `xMin` | `number` | Left Wall |
| `MotionBody` | `yMax` | `number` | Ceiling |
| `MotionBody` | `yMin` | `number` | Floor |

### `std-objective-flow`

Headless win/lose authority for objective boards: owns only result. Listens PROGRESS (objectivesLeft + movesLeft) and sets result to won when every objective is reached, lost when the move budget runs out first, else none. Renders nothing. Corresponds to the design-sheet field(s): goals, feedback.

```clojure
uses ObjectiveFlow from "std/behaviors/std-objective-flow"
```

Entity: `FlowState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ObjectiveFlow` | `PROGRESS`, `RESTART` | `GAME_END` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ObjectiveFlow` | `running` | `boolean` | Running |

### `std-objective-reach`

Headless reach-the-objective mechanic: owns features + score + objectivesLeft. Listens HERO_STEPPED and, when the hero lands on a target-type feature, scores it (optionally removing the model), emits a BURST pickup particle, and emits PROGRESS so round-flow can decide win/lose. Never writes units.

```clojure
uses ObjectiveReach from "std/behaviors/std-objective-reach"
```

Entity: `ObjectiveState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ObjectiveReach` | `HERO_STEPPED`, `RESTART` | `BURST`, `PROGRESS` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ObjectiveReach` | `features` | `[Feature]` | Features |
| `ObjectiveReach` | `pointsPerTarget` | `number` | Points Per Target |
| `ObjectiveReach` | `reachRadius` | `number` | Reach Radius |
| `ObjectiveReach` | `removeOnReach` | `boolean` | Remove On Reach |
| `ObjectiveReach` | `running` | `boolean` | Running |
| `ObjectiveReach` | `startScore` | `number` | Start Score |
| `ObjectiveReach` | `targetType` | `string` | Target Type |

### `std-pad-lock`

Headless pad-lock mechanic: floor pads that light when the player steps on them, completing a set when every pad is lit. Listens BODY_MOVED and lights any unlit live pad the player's rect touches (|dx| <= reachX, |dy| <= reachY of the pad center); a lit pad stays lit. Pads may carry a group number (grp 0 = ungrouped, always live): when groups are used, only pads of the lowest uncompleted group are live — pads of later groups refuse to light until the current group finishes, so one sum must be finished before the next. When a group completes the trait emits PAD_GROUP_COMPLETED once for it (first newly completed group reports; the shared entity carries the rest); when every pad in the set is lit it stamps completed and emits PAD_SET_COMPLETED once. The lowest uncompleted group is stamped on the shared entity as currentGrp so boards can pulse exactly the live pads (0 = no group open / ungrouped pads). RESTART unlights every live pad and resets the set (re-arming the live entity set, so SET_PADS-injected pads survive respawns). SET_PADS replaces the pad set at runtime for boards that import their pads. Renders nothing; boards draw the pads and read lit from the shared entity (the render authority). Corresponds to the design-sheet field(s): challenge, mechanics.

```clojure
uses PadLock from "std/behaviors/std-pad-lock"
```

Entity: `PadLockData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PadLock` | `BODY_MOVED`, `SET_PADS`, `RESTART` | `PAD_GROUP_COMPLETED`, `PAD_SET_COMPLETED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PadLock` | `pads` | `[PadLock]` | Pads |
| `PadLock` | `reachX` | `number` | Reach X |
| `PadLock` | `reachY` | `number` | Reach Y |
| `PadLock` | `running` | `boolean` | Running |

### `std-patience`

Headless customer-service mechanic: owns a stationary customer roster with per-customer patience. Decrements patience every tick, serves nearby customers on HERO_STEPPED (resets their patience + scores), and emits CUSTOMER_LOST when a timer expires. Never writes units.

```clojure
uses Patience from "std/behaviors/std-patience"
```

Entity: `PatienceData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Patience` | `HERO_STEPPED`, `RESTART` | `BURST`, `SERVICE_CHANGED`, `CUSTOMER_LOST` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Patience` | `customers` | `[Customer]` | Customers |
| `Patience` | `running` | `boolean` | Running |
| `Patience` | `serveRadius` | `number` | Serve Radius |

### `std-patrol-hazard`

Headless patrol-hazard mechanic for side-view boards: moves each configured patrol back and forth along its [x0, x1] beat at its own speed (33ms tick, ping-pong with clamped turnarounds; a patrol declaring waveAmp/wavePeriod also bobs vertically — cy = y + waveAmp·sin(2πt/wavePeriod from a per-row time accumulator — and the hit test and render read cy, so a waveAmp of 0 keeps the flat beat), tracks the player position off the body authority's BODY_MOVED, and emits PATROL_HIT once per contact — a per-patrol hit flag re-arms only after the player separates, so damage rules stay sparse (when two patrols connect on the same tick the first reports; the other reports on the next tick). Patrols live on a [runtime, shared] entity for the render layer (boards draw them as markers/sprites); damage, lives, and respawn stay downstream (std-lives) — this atom simulates, it never judges. SET_PATROLS replaces the live patrol set at runtime for boards that import their patrols; RESTART re-arms the live set, so injected patrols survive respawns. Renders nothing. Corresponds to the design-sheet field(s): challenge, dynamics.

```clojure
uses PatrolHazard from "std/behaviors/std-patrol-hazard"
```

Entity: `PatrolState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PatrolHazard` | `BODY_MOVED`, `SET_PATROLS`, `PAUSE`, `RESUME`, `RESTART` | `PATROLS_MOVED`, `PATROL_HIT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PatrolHazard` | `hitRadius` | `number` | Hit Radius |
| `PatrolHazard` | `patrols` | `[Patrol]` | Patrols |
| `PatrolHazard` | `playerSpawnX` | `number` | Player Spawn X |
| `PatrolHazard` | `playerSpawnY` | `number` | Player Spawn Y |
| `PatrolHazard` | `report` | `boolean` | Report positions |
| `PatrolHazard` | `running` | `boolean` | Running |
| `PatrolHazard` | `startPaused` | `boolean` | Start paused |

### `std-pickup`

Headless side-view collectible authority — the platformer twin of grid std-gather. Listens BODY_MOVED and, when the player touches an uncollected feature (|dx| <= reachX, |dy| <= reachY of the feature center — the coef-pad touch idiom minus the grounded requirement, so airborne pickups work), stamps it collected on the shared entity and emits PICKED once per item (id, kind, position, glyph, message) plus COLLECT{total} with the running count (the event std-gate-lock already consumes). A feature carrying active: false is visible but NOT collectible (gated pickups — e.g. a star that only counts once the curve passes through it); FEATURES_ACTIVE{updates:[{id,active}]} flips gates in place without re-arming collected. When every feature is collected it emits PICKUP_SET_COMPLETED once. RESTART re-arms every feature and zeroes the count (re-arming the live entity set, so SET_FEATURES-injected features survive). SET_FEATURES replaces the collectible set at runtime for boards that import their features; ADD_FEATURES appends without disturbing the live set (mid-game gem drops). kind is board-defined vocabulary (star, boost, …) — this atom reports, boards judge. Renders nothing; boards draw the features and read collected from the shared entity. Corresponds to the design-sheet field(s): rewards.

```clojure
uses Pickup from "std/behaviors/std-pickup"
```

Entity: `PickupData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Pickup` | `BODY_MOVED`, `SET_FEATURES`, `ADD_FEATURES`, `FEATURES_ACTIVE`, `RESTART` | `PICKED`, `COLLECT`, `PICKUP_SET_COMPLETED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Pickup` | `features` | `[PickupFeature]` | Features |
| `Pickup` | `reachX` | `number` | Reach X |
| `Pickup` | `reachY` | `number` | Reach Y |
| `Pickup` | `running` | `boolean` | Running |

### `std-platformer-body`

Headless run/jump platformer-physics authority: the SOLE writer of body + fell + hazardId + goalId on side-view boards. Where std-motion-body owns free 2D drift (no collision), this atom owns the platformer contract: every 33ms physics tick it integrates gravity into the body's vertical velocity, steps position in per-second units, and collides the body rect against the platform set with one-way semantics — a body moving in the gravity direction that overlaps a ground/platform tile lands on its anti-gravity face (vy zeroed, grounded set), while a body moving against gravity passes through, so jumping up through a platform and walking up a staircase both just work. The sign of gravity IS the vertical convention: positive pulls toward +y (screen boards, y down — sprite canvases), negative toward −y (math canvases, y up); jumps always fire against it. Geometry lives on the shared entity: config platforms/skateCurve/driftRegions seed entity.platforms/skateCurve/driftRegions on INIT, and SET_PLATFORMS / SET_SKATE_CURVE / SET_DRIFT_REGIONS replace them at runtime (RESTART keeps the live set, so boards that import geometry never lose it on a respawn). Intents: STEER sets horizontal velocity (dir −1/0/1 × moveSpeed, hold-to-run: keydown steers, keyup steers 0), JUMP kicks vertical velocity when grounded, PLACE teleports (spawns, hazard respawns), RESTART reseeds. Emits BODY_MOVED every tick for the render layer (boards that don't subscribe pay nothing), plus the sparse rule signals a board needs to score: BODY_JUMPED, BODY_LANDED (with impact speed), BODY_HAZARD (once per hazard entry, re-arms on exit), BODY_GOAL (same arming), BODY_FELL (once per fall past killY, re-armed by PLACE/RESTART). Drift regions: the driftRegions set lists axis-aligned rects each carrying a constant acceleration (ax, ay) applied with the same 0.033s dt whenever the body's center is inside (empty list = zero behavior change). Curve skating: when config.skate is on and the grounded body comes within skateSnap of the skateCurve surface, the body rides the curve — y snaps to the interpolated surface and tangential gravity (g·slope/(1+slope²)) accelerates vx, and the vertical velocity is the tangential projection (s = vx·cos θ, vy = s·sin θ — no discontinuous jumps at sample boundaries), so the body slides downhill along the graph itself and launches ballistically off its ends; jumping kicks free. Sparse BODY_SKATE_START/BODY_SKATE_END signals fire on engage/disengage so boards can layer fx. Lives, score, and win/lose stay downstream — this atom simulates, it never judges. Renders nothing. Corresponds to the design-sheet field(s): mechanics, dynamics.

```clojure
uses PlatformerBody from "std/behaviors/std-platformer-body"
```

Entity: `PlatformerBodyData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PlatformerBody` | `STEER`, `JUMP`, `PLACE`, `CURVE_MOD_ADD`, `CURVE_MOD_CLEAR`, `CURVE_MOD_CLEAR_RANGE`, `SET_TUNING`, `SET_PLATFORMS`, `SET_SKATE_CURVE`, `SET_DRIFT_REGIONS`, `PAUSE`, `RESUME`, `RESTART` | `BODY_MOVED`, `BODY_SKATE_START`, `BODY_SKATE_END`, `BODY_JUMPED`, `BODY_LANDED`, `BODY_HAZARD`, `BODY_GOAL`, `BODY_FELL`, `CURVE_MOD_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PlatformerBody` | `curveModsEnabled` | `boolean` | Curve Mods Enabled |
| `PlatformerBody` | `driftRegions` | `[BodyDriftRegion]` | Drift Regions |
| `PlatformerBody` | `gravity` | `number` | Gravity |
| `PlatformerBody` | `jumpStrength` | `number` | Jump Strength |
| `PlatformerBody` | `killY` | `number` | Kill Y |
| `PlatformerBody` | `maxFallSpeed` | `number` | Max Fall Speed |
| `PlatformerBody` | `moveSpeed` | `number` | Move Speed |
| `PlatformerBody` | `platforms` | `[PlatformerPlatform]` | Platforms |
| `PlatformerBody` | `running` | `boolean` | Running |
| `PlatformerBody` | `skate` | `boolean` | Curve Skating |
| `PlatformerBody` | `skateCurve` | `[PlatformerCurveSample]` | Skate Curve |
| `PlatformerBody` | `skateMaxGap` | `number` | Skate Max Gap |
| `PlatformerBody` | `skateSnap` | `number` | Skate Snap |
| `PlatformerBody` | `spawn` | `PlatformerBody` | Spawn Body |
| `PlatformerBody` | `startPaused` | `boolean` | Start paused |
| `PlatformerBody` | `xMax` | `number` | Right Wall |
| `PlatformerBody` | `xMin` | `number` | Left Wall |

### `std-production`

Headless unit-production mechanic: accrues productionPoints each turn (AI_TURN) and, on an affordable PRODUCE, emits a SPAWN intent for the grid-tactics authority to place a new unit. Owns only productionPoints (+ its spawn counter); never writes units directly.

```clojure
uses Production from "std/behaviors/std-production"
```

Entity: `ProductionState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Producer` | `AI_TURN`, `PRODUCE` | `SPAWN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Producer` | `pointsPerTurn` | `number` | Points Per Turn |
| `Producer` | `running` | `boolean` | Running |
| `Producer` | `spawnCost` | `number` | Spawn Cost |
| `Producer` | `spawnHealth` | `number` | Spawn Health |
| `Producer` | `spawnTeam` | `string` | Spawn Team |
| `Producer` | `spawnUnitType` | `string` | Spawn Unit Type |
| `Producer` | `spawnX` | `number` | Spawn X |
| `Producer` | `spawnY` | `number` | Spawn Y |
| `Producer` | `startPoints` | `number` | Start Points |

### `std-rasm-asset-sheet`

a game's art bible on its own std-rasm-board, one kind at a time. A character (the terrain kit's `characters`, then the game's own cast from RASM_BOARD_CAST) fills a 3 by 3 sheet: its turnaround (facing right, left, toward and away from the viewer) and its animations (walk, jump, attack, hit, death), the hit and death cells restarting every 1.8 s. A `props` kind shows once, large; a `ground` kind is laid 3 by 3 edge to edge so its seams show. STAGE_UP and STAGE_DOWN step to the previous or next kind; STAGE_GO steps through the projections (`views`: flat, side-on, 2.5D depth, isometric diamonds, hexagons), its name on the `sectionId` text, so tiles and figures are seen the way each kind of game draws them; the terrain switch (RASM_BOARD_TERRAIN) restyles the sheet live and its style name shows on the `styleId` text.

```clojure
uses RasmAssetSheet from "std/behaviors/std-rasm-asset-sheet"
```

Entity: `RasmAssetSheetRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RasmAssetSheet` | `RASM_BOOT`, `RASM_BOARD_CAST`, `RASM_BOARD_TERRAIN`, `STAGE_UP`, `STAGE_DOWN`, `STAGE_GO`, `SHEET_PAINT` | `SHEET_PAINT`, `RASM_BOARD`, `RASM_TEXT_KEY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RasmAssetSheet` | `boardId` | `string` | Board id |
| `RasmAssetSheet` | `characters` | `[string]` | Kit characters |
| `RasmAssetSheet` | `fill` | `number` | Cell fill |
| `RasmAssetSheet` | `ground` | `[string]` | Kit ground |
| `RasmAssetSheet` | `height` | `number` | Board height |
| `RasmAssetSheet` | `lift` | `number` | Row baseline |
| `RasmAssetSheet` | `poses` | `[RasmAssetPose]` | Columns |
| `RasmAssetSheet` | `props` | `[string]` | Kit props |
| `RasmAssetSheet` | `sectionId` | `string` | Projection text id |
| `RasmAssetSheet` | `styleId` | `string` | Style text id |
| `RasmAssetSheet` | `styleKeys` | `[MessageKey]` | Style names |
| `RasmAssetSheet` | `terrains` | `[string]` | Terrains |
| `RasmAssetSheet` | `viewKeys` | `[MessageKey]` | Projection names |
| `RasmAssetSheet` | `views` | `[string]` | Projections |
| `RasmAssetSheet` | `width` | `number` | Board width |

### `std-rasm-board-art`

one terrain's shader art kit for a std-rasm-board, by atomic design in WGSL: `parts` are named shader snippets (signed-distance shapes, a palette, shading, a body, eyes, legs), and each entry of `kinds` composes the parts it names, in order, then its own `shade`, into the one shader an actor of that kind is painted with (the way the Orb mascot is one rect painted by a shader). The shader declares `fn shade(px: Pixel) -> vec4<f32>` and reads px.a.x as the actor's state index (the board's `states` knob: idle, walk, attack, hit, death, jump), px.a.y as its facing (1 or -1), px.a.z as its turn toward (1) or away from (-1) the viewer, px.a.w as its rotation in radians (applied by ga_centre, so the quad itself never rotates), px.since as the seconds since it entered the state, px.time for idle motion and px.size for its rect. On RASM_BOOT (when `active`) and on RASM_BOARD_TERRAIN naming this kit's `terrain`, it emits RASM_BOARD_ART { id, terrain, art, ground }. A game composes one kit per terrain and switches by emitting RASM_BOARD_TERRAIN. No images and no vector paths.

```clojure
uses RasmBoardArt from "std/behaviors/std-rasm-board-art"
```

Entity: `RasmBoardArtRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RasmBoardArt` | `RASM_BOOT`, `RASM_BOARD_TERRAIN`, `RASM_BOARD_CAST`, `BOARD_ART_SEND` | `BOARD_ART_SEND`, `RASM_BOARD_ART` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RasmBoardArt` | `active` | `boolean` | Active |
| `RasmBoardArt` | `cast` | `[RasmArtKind]` | Cast |
| `RasmBoardArt` | `ground` | `RasmMaterial` | Ground shader |
| `RasmBoardArt` | `id` | `string` | Board id |
| `RasmBoardArt` | `kinds` | `[RasmArtKind]` | Kinds |
| `RasmBoardArt` | `lens` | `RasmMaterial` | Lens |
| `RasmBoardArt` | `library` | `Map<string,string>` | Library |
| `RasmBoardArt` | `parts` | `Map<string,string>` | Parts |
| `RasmBoardArt` | `terrain` | `string` | Terrain |

### `std-rasm-board-cast`

a game's own subjects for a std-rasm-board, stated once: the `cast` knob lists shader kinds (a snake's head and body, a bird, a wide paddle) in the same shape a terrain kit's kinds have, and RASM_BOOT, then every RASM_BOARD_TERRAIN, sends them as RASM_BOARD_CAST {id, terrain, cast}. Every std-rasm-board-art kit the game composes listens and adds them to its own kinds, so the subject keeps its shape on every terrain and takes each terrain's style through the kit's `style` part.

```clojure
uses RasmBoardCast from "std/behaviors/std-rasm-board-cast"
```

Entity: `RasmBoardCastRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RasmBoardCast` | `RASM_BOOT`, `RASM_BOARD_TERRAIN` | `RASM_BOARD_CAST` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RasmBoardCast` | `cast` | `[RasmArtKind]` | Cast |
| `RasmBoardCast` | `id` | `string` | Board id |
| `RasmBoardCast` | `terrain` | `string` | Opening terrain |

### `std-rasm-game-input`

a game stage's keyboard and terrain switch. A surface RASM_HOTKEY whose code is in one of the `left`, `right`, `up`, `down` or `go` knobs emits the matching STAGE_* intent, the same intents the stage's pad buttons emit. STAGE_TERRAIN_NEXT and STAGE_TERRAIN_PREV step to the next or previous name in `terrains` and emits RASM_BOARD_TERRAIN { id, terrain } for the board's art kits.

```clojure
uses RasmGameInput from "std/behaviors/std-rasm-game-input"
```

Entity: `RasmGameInputRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RasmGameInput` | `RASM_HOTKEY`, `STAGE_TERRAIN_NEXT`, `STAGE_TERRAIN_PREV` | `STAGE_LEFT`, `STAGE_RIGHT`, `STAGE_UP`, `STAGE_DOWN`, `STAGE_GO`, `RASM_BOARD_TERRAIN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RasmGameInput` | `down` | `[string]` | Down keys |
| `RasmGameInput` | `go` | `[string]` | Go keys |
| `RasmGameInput` | `id` | `string` | Board id |
| `RasmGameInput` | `left` | `[string]` | Left keys |
| `RasmGameInput` | `right` | `[string]` | Right keys |
| `RasmGameInput` | `terrains` | `[string]` | Terrains |
| `RasmGameInput` | `up` | `[string]` | Up keys |

### `std-round-flow`

Headless win/lose round-resolution mechanic: derives result (victory/defeat/none) from team survivor counts on each UNITS_CHANGED signal and emits GAME_END. Owns only result; boards own their own phase/turn. Renders nothing.

```clojure
uses RoundFlow from "std/behaviors/std-round-flow"
```

Entity: `RoundState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RoundFlow` | `UNITS_CHANGED` | `GAME_END` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RoundFlow` | `running` | `boolean` | Running |

### `std-score`

Headless scoring mechanic: awards points when the enemy survivor count drops on a UNITS_CHANGED signal. Owns only score (+ its kill baseline); renders nothing.

```clojure
uses Score from "std/behaviors/std-score"
```

Entity: `ScoreState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ScoreKeeper` | `UNITS_CHANGED` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ScoreKeeper` | `initialEnemies` | `number` | Initial Enemies |
| `ScoreKeeper` | `pointsPerKill` | `number` | Points Per Kill |
| `ScoreKeeper` | `running` | `boolean` | Running |
| `ScoreKeeper` | `startScore` | `number` | Start Score |

### `std-survival-flow`

Headless win/lose authority for the nature-survival board: owns only result. Listens RESOURCES (movesLeft) and sets result to lost when the move budget runs out before the camp is built; listens BUILD_CAMP (the render-gated win intent) and sets result to won. Renders nothing.

```clojure
uses SurvivalFlow from "std/behaviors/std-survival-flow"
```

Entity: `SurvivalFlowData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SurvivalFlow` | `RESOURCES`, `BUILD_CAMP`, `RESTART` | `GAME_END` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SurvivalFlow` | `running` | `boolean` | Running |

### `std-svg-asset-art`

SvgAssetArtCollector — SOLE writer of @entity.svgAssetArt: collects vector asset catalogs published on the bus (SVG_ASSET_PUBLISH { kind, states }) into one kind → (state → draw-group items) map that board frames select per-row per anim state. INIT seeds from config and emits SVG_ASSET_SYNC so already-mounted catalogs republish regardless of mount order; the SYNC self-hop re-applies the seed after sibling canvas stashes exist (Almadar_Runtime_Gaps.md R-INIT-SEED-REPAINT-RACE). Renders nothing — render authority stays with the frame.

```clojure
uses SvgAssetArt from "std/behaviors/std-svg-asset-art"
```

Entity: `StdSvgAssetArt` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SvgAssetArtCollector` | `SVG_ASSET_SYNC`, `SVG_ASSET_PUBLISH` | `SVG_ASSET_SYNC` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SvgAssetArtCollector` | `seedArt` | `Map<string,Map<string,[node]>>` | Seed Art |

### `std-tutorial-autodemo`

Generic scripted input-replay atom: the demo half of a tutorial. Holds one or more named cue scripts (each an ordered list of { at, event, arg } rows where at is a millisecond offset and event is LEFT/RIGHT/JUMP/STOP); listens for TUTORIAL_DEMO_START { demoId } (from std-tutorial-overlay's demoId step) and plays the matching script on a 32ms clock, emitting the semantic DEMO_LEFT / DEMO_RIGHT / DEMO_JUMP / DEMO_STOP events the host board maps onto its own movement. TUTORIAL_DEMO_STOP, DEMO_CANCEL (real user input), or exhausting the cue list end the demo and emit DEMO_STOP so the character stops moving. Renders a small Demo badge while playing. Domain-agnostic: the demo never emits board events (OW_*, etc.) — the organism maps DEMO_* to its own steering, so a demo cannot self-cancel through the board's input path.

```clojure
uses TutorialAutodemo from "std/behaviors/std-tutorial-autodemo"
```

Entity: `AutoDemoData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AutoDemo` | `TUTORIAL_DEMO_START`, `TUTORIAL_DEMO_STOP`, `DEMO_CANCEL` | `DEMO_LEFT`, `DEMO_RIGHT`, `DEMO_JUMP`, `DEMO_STOP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AutoDemo` | `scripts` | `[DemoScript]` | Scripts |

### `std-tutorial-overlay`

Tutorial modal with live-demo steps for game boards and learning shells: a paged overlay — title, a live previewTrait frame playing the mechanic via std-tutorial-autodemo (a bare game canvas, no shell chrome), one line of body copy, a step counter, and Back / Next / Skip — composed entirely from registered render types (stack + text + button + trait frame) into the overlay slot, so no new UI component is needed. autoShow opens it on INIT for first-time players; a board's help button re-opens it any time via SHOW (which rewinds to step one). DISMISS (or finishing the last step) marks the run done, clears the overlay, and emits TUTORIAL_DONE so the board can unpause or log. Steps are pure config — a board teaches a new mechanic by adding one { id, title, body, demoId } row plus a previewTrait binding. Corresponds to the design-sheet field(s): feedback, agency.

```clojure
uses TutorialOverlay from "std/behaviors/std-tutorial-overlay"
```

Entity: `TutorialState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TutorialEmptyPreview` | none | none |
| `TutorialOverlay` | `TUT_AUTO`, `SHOW`, `TUT_NEXT`, `TUT_BACK`, `TUT_DISMISS`, `CLOSE` | `TUTORIAL_STEP_MISSING`, `TUT_AUTO`, `TUT_NEXT`, `TUT_BACK`, `TUT_DISMISS`, `SHOW`, `TUTORIAL_DONE`, `TUTORIAL_DEMO_START`, `TUTORIAL_DEMO_STOP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TutorialOverlay` | `autoShow` | `boolean` | Auto Show |
| `TutorialOverlay` | `previewTrait` | `trait` | Preview trait |
| `TutorialOverlay` | `steps` | `[TutorialStep]` | Steps |

### `std-velocity-gate`

Headless velocity-gate mechanic: gates that open only when the player crosses them inside a speed band, optionally in a required direction, optionally sustained for a dwell. Listens BODY_MOVED and, per closed gate, tests the player's rect (padded by reachMargin), their speed against [minSpeed, maxSpeed], and their horizontal direction against dir (0 = either). Instant gates (dwellMs 0) open on the first passing cross; dwell gates (dwellMs > 0) accumulate ~33ms per passing move and open once held reaches dwellMs — a failing move resets the hold. The first newly opened gate emits VELOCITY_GATE_OPENED (the shared entity carries the rest). Entering a closed INSTANT gate while NOT passing emits VELOCITY_GATE_DENIED once per approach — re-arming only after the player steps out — so the board can answer with a PLACE back and a hint fx; dwell gates never deny (a hot entry is fine — coming to rest inside is the point), a failed hold simply resets. RESTART re-closes every live gate (re-arming the live entity set, so SET_VGATES-injected gates survive respawns). SET_VGATES replaces the gate set at runtime for boards that import their gates. Renders nothing; boards draw the gate band/chest and read open/held from the shared entity (the render authority). Corresponds to the design-sheet field(s): challenge, mechanics.

```clojure
uses VelocityGate from "std/behaviors/std-velocity-gate"
```

Entity: `VelocityGateData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `VelocityGate` | `BODY_MOVED`, `SET_VGATES`, `RESTART` | `VELOCITY_GATE_OPENED`, `VELOCITY_GATE_DENIED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `VelocityGate` | `gates` | `[VelocityGate]` | Gates |
| `VelocityGate` | `reachMargin` | `number` | Reach Margin |
| `VelocityGate` | `running` | `boolean` | Running |

### `std-xp`

Headless XP/progression mechanic: grants xp when the enemy survivor count drops (UNITS_CHANGED), and on reaching xpToNext levels up — raising the threshold and emitting a HEAL reward the grid-tactics authority applies. Owns only xp/xpToNext/level (+ kill baseline); never writes units.

```clojure
uses Xp from "std/behaviors/std-xp"
```

Entity: `XpState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `XpProgression` | `UNITS_CHANGED` | `HEAL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `XpProgression` | `baseXpToNext` | `number` | Base XP To Next |
| `XpProgression` | `healTeam` | `string` | Heal Team |
| `XpProgression` | `initialEnemies` | `number` | Initial Enemies |
| `XpProgression` | `levelUpHeal` | `number` | Level-Up Heal |
| `XpProgression` | `running` | `boolean` | Running |
| `XpProgression` | `startXp` | `number` | Start XP |
| `XpProgression` | `xpPerKill` | `number` | XP Per Kill |
| `XpProgression` | `xpToNextIncrement` | `number` | XP To Next Increment |

### `std-zone-card`

Headless zone-guidance mechanic for side-view boards: tracks which band of the world the player is in and holds up that zone's card — name, concept, objective — for a while after every crossing. Listens BODY_MOVED and, when the player's x crosses into a different config zone, stamps the shared entity (zoneId, card, enteredAt) and emits ZONE_CHANGED carrying the card fields; the card self-clears ttlTicks BODY_MOVED ticks later (a per-move tick counter on the entity, so pauses at speed zero still age it out) and boards clear it early via CARD_DISMISS (renamed to a board-scoped progress event) on any mechanic completion. RESTART clears the card and the clock. Renders nothing; boards draw the card from the shared entity (the render authority).

```clojure
uses ZoneCard from "std/behaviors/std-zone-card"
```

Entity: `ZoneCardData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ZoneCard` | `BODY_MOVED`, `CARD_DISMISS`, `RESTART` | `ZONE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ZoneCard` | `running` | `boolean` | Running |
| `ZoneCard` | `ttlTicks` | `number` | TTL Ticks |
| `ZoneCard` | `zones` | `[ZoneCardZone]` | Zones |

<a id="organisms"></a>

## organism

### `stage-crew-flat`

2D multi-unit crew-management board FRAME: composes hero-nav (unit-by-id move authority, no combat) + fx-particles onto one shared GameState with a canvas-2d render and select/deselect/move intent. Games consume this molecule and supply only theme/assets/units/tiles via config.

```clojure
uses StageCrewFlat from "std/behaviors/stage-crew-flat"
```

Entity: `GameState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CrewAuthority` | `MOVE`, `WANDER`, `RESTART` | `HERO_STEPPED` |
| `FxDecay` | `BURST`, `RESTART` | none |
| `AnimClock` | none | none |
| `AssetPack` | `PACK_HTTP_REPLIED`, `PACK_FILE_READ`, `PACK_LOAD_FAILED`, `PACK_TEXT`, `ASSET_PACK_PUBLISH`, `ASSET_PACK_REPORT_NEXT` | `ASSET_PACK_MISSING`, `ASSET_PACK_FAILED`, `ASSET_PACK_SETTLED`, `ASSET_PACK_REPORT_NEXT`, `ASSET_PACK_PUBLISH`, `PACK_TEXT`, `PACK_HTTP_SEND` |
| `AssetPackFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `CrewIntent` | `UNIT_CLICK`, `TILE_CLICK`, `MOVE`, `CANCEL` | `MOVE`, `TILE_CLICK`, `UNIT_CLICK`, `CANCEL` |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CrewAuthority` | `gridHeight` | `number` | Grid Height |
| `CrewAuthority` | `gridWidth` | `number` | Grid Width |
| `CrewAuthority` | `moveBudget` | `number` | Move Budget |
| `CrewAuthority` | `running` | `boolean` | Running |
| `CrewAuthority` | `tiles` | `[std-hero-nav::Tile]` | Tiles |
| `CrewAuthority` | `units` | `[std-hero-nav::Unit]` | Initial Units |
| `FxDecay` | `decayRate` | `number` | Decay Rate |
| `FxDecay` | `fx` | `[std-fx-particles::Fx]` | Initial Fx |
| `FxDecay` | `running` | `boolean` | Running |
| `AnimClock` | `frames` | `[string]` | Frame names |
| `AssetPack` | `assetPack` | `string` | Asset Pack |
| `AssetPack` | `assetsRoot` | `string` | Assets Root |
| `AssetPack` | `expectedKeys` | `[string]` | Expected Keys |
| `AssetPack` | `groups` | `[string]` | Groups |
| `AssetPack` | `packPath` | `string` | Pack Path |
| `AssetPack` | `placeholderUrl` | `asset` | Placeholder |
| `AssetPack` | `transport` | `string` | Transport |
| `AssetPackFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `AssetPackFetch` | `framingHeaders` | `[string]` | Framing headers |
| `AssetPackFetch` | `maxBody` | `number` | Largest body |
| `AssetPackFetch` | `origin` | `url` | Origin |
| `AssetPackFetch` | `recvBytes` | `number` | Read size |
| `AssetPackFetch` | `streams` | `[string]` | Streams |
| `AssetPackFetch` | `targetPattern` | `string` | Target |
| `AssetPackFetch` | `timeoutMs` | `number` | Timeout |
| `AssetPackFetch` | `tokenPattern` | `string` | Token |
| `AssetPackFetch` | `valuePattern` | `string` | Header value |
| `CrewIntent` | `assetManifest` | `AssetManifest` | Asset Manifest |
| `CrewIntent` | `backgroundAsset` | `Asset` | Background Asset |
| `CrewIntent` | `backgroundAssetKey` | `string` | backgroundAssetKey |
| `CrewIntent` | `cancelIcon` | `Asset` | Cancel Icon |
| `CrewIntent` | `cancelIconKey` | `string` | cancelIconKey |
| `CrewIntent` | `crewCount` | `number` | Crew Count |
| `CrewIntent` | `crewIcon` | `Asset` | Crew Icon |
| `CrewIntent` | `crewIconKey` | `string` | crewIconKey |
| `CrewIntent` | `features` | `[Feature]` | Features |
| `CrewIntent` | `fxPresets` | `[FxPreset]` | Fx Presets |
| `CrewIntent` | `gridHeight` | `number` | Grid Height |
| `CrewIntent` | `gridWidth` | `number` | Grid Width |
| `CrewIntent` | `hudBackgroundAsset` | `Asset` | HUD Background Asset |
| `CrewIntent` | `hudBackgroundAssetKey` | `string` | hudBackgroundAssetKey |
| `CrewIntent` | `movementRange` | `number` | Movement Range |
| `CrewIntent` | `oxygen` | `number` | Oxygen |
| `CrewIntent` | `oxygenIcon` | `Asset` | Oxygen Icon |
| `CrewIntent` | `oxygenIconKey` | `string` | oxygenIconKey |
| `CrewIntent` | `projection` | `string` | Projection |
| `CrewIntent` | `showMinimap` | `boolean` | Show Minimap |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

### `stage-dungeon-flat`

2D key-move dungeon-crawl board FRAME: composes hero-nav (key-move intent) + dungeon-combat (bump-attack, monster chase, hero HP) + objective-reach (exit/chest) + fx-particles + objective-flow (win) onto one shared GameState with a canvas-2d render. Games consume this molecule and supply only theme/assets/tiles/units/enemies/features via config.

```clojure
uses StageDungeonFlat from "std/behaviors/stage-dungeon-flat"
```

Entity: `GameState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HeroAuthority` | `MOVE`, `WANDER`, `RESTART` | `HERO_STEPPED` |
| `Enemies` | `ATTACK`, `MONSTER_TICK`, `RESTART` | `COMBAT_TARGET_MISSING`, `BURST`, `DEFEATED` |
| `Collector` | `HERO_STEPPED`, `RESTART` | `BURST`, `PROGRESS` |
| `FxDecay` | `BURST`, `RESTART` | none |
| `RoundGate` | `PROGRESS`, `RESTART` | `GAME_END` |
| `AssetPack` | `PACK_HTTP_REPLIED`, `PACK_FILE_READ`, `PACK_LOAD_FAILED`, `PACK_TEXT`, `ASSET_PACK_PUBLISH`, `ASSET_PACK_REPORT_NEXT` | `ASSET_PACK_MISSING`, `ASSET_PACK_FAILED`, `ASSET_PACK_SETTLED`, `ASSET_PACK_REPORT_NEXT`, `ASSET_PACK_PUBLISH`, `PACK_TEXT`, `PACK_HTTP_SEND` |
| `AssetPackFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `DungeonIntent` | `MOVE_UP`, `MOVE_DOWN`, `MOVE_LEFT`, `MOVE_RIGHT`, `PLAY_AGAIN` | `HERO_MISSING`, `MOVE`, `ATTACK`, `MONSTER_TICK`, `MOVE_UP`, `MOVE_DOWN`, `MOVE_LEFT`, `MOVE_RIGHT`, `PLAY_AGAIN`, `RESTART` |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HeroAuthority` | `gridHeight` | `number` | Grid Height |
| `HeroAuthority` | `gridWidth` | `number` | Grid Width |
| `HeroAuthority` | `moveBudget` | `number` | Move Budget |
| `HeroAuthority` | `running` | `boolean` | Running |
| `HeroAuthority` | `tiles` | `[std-hero-nav::Tile]` | Tiles |
| `HeroAuthority` | `units` | `[std-hero-nav::Unit]` | Initial Units |
| `Enemies` | `attackDamage` | `number` | Attack Damage |
| `Enemies` | `enemies` | `[std-dungeon-combat::Unit]` | Initial Enemies |
| `Enemies` | `gridHeight` | `number` | Grid Height |
| `Enemies` | `gridWidth` | `number` | Grid Width |
| `Enemies` | `pointsPerKill` | `number` | Points Per Kill |
| `Enemies` | `running` | `boolean` | Running |
| `Enemies` | `startHp` | `number` | Start HP |
| `Enemies` | `tiles` | `[std-dungeon-combat::Tile]` | Tiles |
| `Collector` | `features` | `[std-objective-reach::Feature]` | Features |
| `Collector` | `pointsPerTarget` | `number` | Points Per Target |
| `Collector` | `reachRadius` | `number` | Reach Radius |
| `Collector` | `removeOnReach` | `boolean` | Remove On Reach |
| `Collector` | `running` | `boolean` | Running |
| `Collector` | `startScore` | `number` | Start Score |
| `Collector` | `targetType` | `string` | Target Type |
| `FxDecay` | `decayRate` | `number` | Decay Rate |
| `FxDecay` | `fx` | `[std-fx-particles::Fx]` | Initial Fx |
| `FxDecay` | `running` | `boolean` | Running |
| `RoundGate` | `running` | `boolean` | Running |
| `AssetPack` | `assetPack` | `string` | Asset Pack |
| `AssetPack` | `assetsRoot` | `string` | Assets Root |
| `AssetPack` | `expectedKeys` | `[string]` | Expected Keys |
| `AssetPack` | `groups` | `[string]` | Groups |
| `AssetPack` | `packPath` | `string` | Pack Path |
| `AssetPack` | `placeholderUrl` | `asset` | Placeholder |
| `AssetPack` | `transport` | `string` | Transport |
| `AssetPackFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `AssetPackFetch` | `framingHeaders` | `[string]` | Framing headers |
| `AssetPackFetch` | `maxBody` | `number` | Largest body |
| `AssetPackFetch` | `origin` | `url` | Origin |
| `AssetPackFetch` | `recvBytes` | `number` | Read size |
| `AssetPackFetch` | `streams` | `[string]` | Streams |
| `AssetPackFetch` | `targetPattern` | `string` | Target |
| `AssetPackFetch` | `timeoutMs` | `number` | Timeout |
| `AssetPackFetch` | `tokenPattern` | `string` | Token |
| `AssetPackFetch` | `valuePattern` | `string` | Header value |
| `DungeonIntent` | `assetManifest` | `AssetManifest` | Asset Manifest |
| `DungeonIntent` | `backgroundAsset` | `Asset` | Background Asset |
| `DungeonIntent` | `backgroundAssetKey` | `string` | Background Asset Key |
| `DungeonIntent` | `directionAssets` | `DirectionAssets` | Direction Assets |
| `DungeonIntent` | `fontFamily` | `string` | Font Family |
| `DungeonIntent` | `fxPresets` | `[FxPreset]` | Fx Presets |
| `DungeonIntent` | `gridHeight` | `number` | Grid Height |
| `DungeonIntent` | `gridWidth` | `number` | Grid Width |
| `DungeonIntent` | `hudBackgroundAsset` | `Asset` | HUD Background Asset |
| `DungeonIntent` | `hudBackgroundAssetKey` | `string` | HUD Background Asset Key |
| `DungeonIntent` | `scale` | `number` | Scale |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

### `stage-platformer-puzzle-side`

Platformer + puzzle genre substrate organism. Composes the standard authorities — platformer-body, pickup, objective-flow, choice-gate, fx-particles, fx-narrative, tutorial-overlay — as the pillars a level rebinds: agency (body), challenge (choice), goal (objective), reward (pickup), feedback (fx, narrative, tutorial). Levels rebind these authorities locally and add their own geometry, render, and math rules. Math targets and grade levels stay downstream in the domain package; this substrate is domain-agnostic.

```clojure
uses StagePlatformerPuzzleSide from "std/behaviors/stage-platformer-puzzle-side"
```

Entity: `PlatformerPuzzleData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PlatformerPuzzleBody` | `STEER`, `JUMP`, `PLACE`, `CURVE_MOD_ADD`, `CURVE_MOD_CLEAR`, `CURVE_MOD_CLEAR_RANGE`, `SET_TUNING`, `SET_PLATFORMS`, `SET_SKATE_CURVE`, `SET_DRIFT_REGIONS`, `PAUSE`, `RESUME`, `RESTART` | `BODY_MOVED`, `BODY_SKATE_START`, `BODY_SKATE_END`, `BODY_JUMPED`, `BODY_LANDED`, `BODY_HAZARD`, `BODY_GOAL`, `BODY_FELL`, `CURVE_MOD_CLEAR` |
| `PlatformerPuzzlePickup` | `BODY_MOVED`, `SET_FEATURES`, `ADD_FEATURES`, `FEATURES_ACTIVE`, `RESTART` | `PICKED`, `COLLECT`, `PICKUP_SET_COMPLETED` |
| `PlatformerPuzzleObjective` | `PROGRESS`, `RESTART` | `GAME_END` |
| `PlatformerPuzzleChoice` | `BODY_MOVED`, `SET_GATES`, `RESTART` | `CHOICE_UNKNOWN`, `CHOICE_CORRECT`, `CHOICE_WRONG` |
| `PlatformerPuzzleFx` | `BURST`, `RESTART` | none |
| `PlatformerPuzzleNarrative` | `NARRATE`, `TUTORIAL_SHOW` | `FX_STYLE_UNKNOWN`, `BURST`, `SHOW` |
| `PlatformerPuzzleTutorial` | `TUT_AUTO`, `SHOW`, `TUT_NEXT`, `TUT_BACK`, `TUT_DISMISS`, `CLOSE` | `TUTORIAL_STEP_MISSING`, `TUT_AUTO`, `TUT_NEXT`, `TUT_BACK`, `TUT_DISMISS`, `SHOW`, `TUTORIAL_DONE`, `TUTORIAL_DEMO_START`, `TUTORIAL_DEMO_STOP` |
| `PlatformerPuzzleNoopPreview` | none | none |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PlatformerPuzzleBody` | `curveModsEnabled` | `boolean` | Curve Mods Enabled |
| `PlatformerPuzzleBody` | `driftRegions` | `[std-platformer-body::BodyDriftRegion]` | Drift Regions |
| `PlatformerPuzzleBody` | `gravity` | `number` | Gravity |
| `PlatformerPuzzleBody` | `jumpStrength` | `number` | Jump Strength |
| `PlatformerPuzzleBody` | `killY` | `number` | Kill Y |
| `PlatformerPuzzleBody` | `maxFallSpeed` | `number` | Max Fall Speed |
| `PlatformerPuzzleBody` | `moveSpeed` | `number` | Move Speed |
| `PlatformerPuzzleBody` | `platforms` | `[std-platformer-body::PlatformerPlatform]` | Platforms |
| `PlatformerPuzzleBody` | `running` | `boolean` | Running |
| `PlatformerPuzzleBody` | `skate` | `boolean` | Curve Skating |
| `PlatformerPuzzleBody` | `skateCurve` | `[std-platformer-body::PlatformerCurveSample]` | Skate Curve |
| `PlatformerPuzzleBody` | `skateMaxGap` | `number` | Skate Max Gap |
| `PlatformerPuzzleBody` | `skateSnap` | `number` | Skate Snap |
| `PlatformerPuzzleBody` | `spawn` | `std-platformer-body::PlatformerBody` | Spawn Body |
| `PlatformerPuzzleBody` | `startPaused` | `boolean` | Start paused |
| `PlatformerPuzzleBody` | `xMax` | `number` | Right Wall |
| `PlatformerPuzzleBody` | `xMin` | `number` | Left Wall |
| `PlatformerPuzzlePickup` | `features` | `[std-pickup::PickupFeature]` | Features |
| `PlatformerPuzzlePickup` | `reachX` | `number` | Reach X |
| `PlatformerPuzzlePickup` | `reachY` | `number` | Reach Y |
| `PlatformerPuzzlePickup` | `running` | `boolean` | Running |
| `PlatformerPuzzleObjective` | `running` | `boolean` | Running |
| `PlatformerPuzzleChoice` | `gates` | `[std-choice-gate::ChoiceGate]` | Choice Gates |
| `PlatformerPuzzleChoice` | `reachX` | `number` | Reach X |
| `PlatformerPuzzleChoice` | `reachY` | `number` | Reach Y |
| `PlatformerPuzzleChoice` | `running` | `boolean` | Running |
| `PlatformerPuzzleFx` | `decayRate` | `number` | Decay Rate |
| `PlatformerPuzzleFx` | `fx` | `[std-fx-particles::Fx]` | Initial Fx |
| `PlatformerPuzzleFx` | `running` | `boolean` | Running |
| `PlatformerPuzzleNarrative` | `running` | `boolean` | Running |
| `PlatformerPuzzleNarrative` | `styles` | `Map<string,std-fx-narrative::StyleDef>` | Styles |
| `PlatformerPuzzleTutorial` | `autoShow` | `boolean` | Auto Show |
| `PlatformerPuzzleTutorial` | `previewTrait` | `trait` | Preview trait |
| `PlatformerPuzzleTutorial` | `steps` | `[std-tutorial-overlay::TutorialStep]` | Steps |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

### `stage-platformer-side`

2D run/jump platformer board FRAME: composes platformer-body (run/jump physics, one-way AABB collision, hazard/goal/fall signals) + fx-particles + objective-flow (win/lose gate) onto one shared GameState with a side-view canvas render. The intent trait owns only game RULES — input forwarding (LEFT/RIGHT/STOP/JUMP → STEER/JUMP intents), goal scoring, hazard/pit lives with respawn, PLAY_AGAIN reset — physics, particles, and the win gate belong to the atoms. Games consume this organism and supply level geometry (platforms, in both BodyAuthority.platforms for collision and the render-side platforms knob), theme/assets, and physics feel via config/traitOverrides.

```clojure
uses StagePlatformerSide from "std/behaviors/stage-platformer-side"
```

Entity: `GameState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BodyAuthority` | `PLAT_STEER`, `PLAT_JUMP`, `PLAT_PLACE`, `CURVE_MOD_ADD`, `CURVE_MOD_CLEAR`, `CURVE_MOD_CLEAR_RANGE`, `SET_TUNING`, `SET_PLATFORMS`, `SET_SKATE_CURVE`, `SET_DRIFT_REGIONS`, `PAUSE`, `RESUME`, `RESTART` | `PLAT_MOVED`, `BODY_SKATE_START`, `BODY_SKATE_END`, `PLAT_JUMPED`, `PLAT_LANDED`, `PLAT_HAZARD`, `PLAT_GOAL`, `PLAT_FELL`, `CURVE_MOD_CLEAR` |
| `FxDecay` | `BURST`, `RESTART` | none |
| `RoundGate` | `PROGRESS`, `RESTART` | `GAME_END` |
| `PlatformerIntent` | `LEFT`, `RIGHT`, `STOP`, `JUMP`, `PLAT_GOAL`, `PLAT_HAZARD`, `PLAT_FELL`, `GAME_END`, `PLAY_AGAIN` | `LEFT`, `RIGHT`, `STOP`, `JUMP`, `PLAT_STEER`, `PLAT_JUMP`, `PLAT_PLACE`, `PLAT_GOAL`, `PLAT_HAZARD`, `PLAT_FELL`, `BURST`, `PROGRESS`, `GAME_END`, `RESTART`, `PLAY_AGAIN` |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BodyAuthority` | `curveModsEnabled` | `boolean` | Curve Mods Enabled |
| `BodyAuthority` | `driftRegions` | `[std-platformer-body::BodyDriftRegion]` | Drift Regions |
| `BodyAuthority` | `gravity` | `number` | Gravity |
| `BodyAuthority` | `jumpStrength` | `number` | Jump Strength |
| `BodyAuthority` | `killY` | `number` | Kill Y |
| `BodyAuthority` | `maxFallSpeed` | `number` | Max Fall Speed |
| `BodyAuthority` | `moveSpeed` | `number` | Move Speed |
| `BodyAuthority` | `platforms` | `[std-platformer-body::PlatformerPlatform]` | Platforms |
| `BodyAuthority` | `running` | `boolean` | Running |
| `BodyAuthority` | `skate` | `boolean` | Curve Skating |
| `BodyAuthority` | `skateCurve` | `[std-platformer-body::PlatformerCurveSample]` | Skate Curve |
| `BodyAuthority` | `skateMaxGap` | `number` | Skate Max Gap |
| `BodyAuthority` | `skateSnap` | `number` | Skate Snap |
| `BodyAuthority` | `spawn` | `std-platformer-body::PlatformerBody` | Spawn Body |
| `BodyAuthority` | `startPaused` | `boolean` | Start paused |
| `BodyAuthority` | `xMax` | `number` | Right Wall |
| `BodyAuthority` | `xMin` | `number` | Left Wall |
| `FxDecay` | `decayRate` | `number` | Decay Rate |
| `FxDecay` | `fx` | `[std-fx-particles::Fx]` | Initial Fx |
| `FxDecay` | `running` | `boolean` | Running |
| `RoundGate` | `running` | `boolean` | Running |
| `PlatformerIntent` | `backgroundAsset` | `Asset` | Background Asset |
| `PlatformerIntent` | `backgroundImage` | `Asset` | Background Image |
| `PlatformerIntent` | `bgColor` | `string` | Bg Color |
| `PlatformerIntent` | `clearTitle` | `string` | Clear Title |
| `PlatformerIntent` | `directionAssets` | `DirectionAssets` | Direction Assets |
| `PlatformerIntent` | `fxPresets` | `[FxPreset]` | Fx Presets |
| `PlatformerIntent` | `goalScore` | `number` | Goal Score |
| `PlatformerIntent` | `hudBackgroundAsset` | `Asset` | HUD Background Asset |
| `PlatformerIntent` | `lostTitle` | `string` | Lost Title |
| `PlatformerIntent` | `platforms` | `[PlatformerPlatform]` | Platforms |
| `PlatformerIntent` | `playerSprite` | `Asset` | Player Sprite |
| `PlatformerIntent` | `respawnX` | `number` | Respawn X |
| `PlatformerIntent` | `respawnY` | `number` | Respawn Y |
| `PlatformerIntent` | `startLives` | `number` | Start Lives |
| `PlatformerIntent` | `tileSprites` | `Map<string,Asset>` | Tile Sprites |
| `PlatformerIntent` | `worldHeight` | `number` | World Height |
| `PlatformerIntent` | `worldWidth` | `number` | World Width |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

### `stage-rasm`

the one page every game plays on: a std-rasm-page in the Ghost HUD design system (a game re-skins it through the looks, palette and pageLooks knobs) holding a stage stack with a HUD row (score and lives texts), a std-rasm-board kept square (fit contain) and a pad row (left, up, the main button, down, right). A game extends this orbital, adds its mechanics traits and a std-rasm-board-art kit per terrain, and wires them in its listens block: its RASM_BOARD, RASM_BOARD_GROUND and RASM_BOARD_ART to Board, RASM_TEXT_VALUE to Score and Lives, RASM_PRESS_KEY to Go, and the stage's STAGE_GO (also Space and Enter) / STAGE_LEFT / STAGE_RIGHT / STAGE_UP / STAGE_DOWN / STAGE_BOARD_PRESSED and Surface.RASM_KEY to its own intents. The stage holds no rules and no art.

```clojure
uses StageRasm from "std/behaviors/stage-rasm"
```

Entity: `RasmPageView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Theme` | `RASM_BOOT`, `RASM_THEME_SET`, `RASM_SYSTEM_SET`, `RASM_MODE_SET`, `RASM_MODE_NEXT`, `RASM_THEME_TOGGLE`, `RASM_BREAKPOINT`, `THEME_ANNOUNCE`, `RASM_TREND`, `SPACE_ANNOUNCE` | `THEME_ANNOUNCE`, `SPACE_ANNOUNCE`, `RASM_SPACE`, `RASM_THEME`, `RASM_STYLE` |
| `Trend` | `RASM_BOOT`, `RASM_SYSTEM_SET` | `RASM_TREND` |
| `Layers` | `RASM_SYSTEM_ASK` | `RASM_SYSTEM_SET` |
| `Surface` | `RASM_THEME`, `RASM_RESIZE`, `RASM_EXTENT`, `SURFACE_RESIZE`, `SURFACE_TEXT`, `SURFACE_KEY`, `SURFACE_ACCESS`, `SURFACE_MOTION`, `SURFACE_DIRECTION`, `SURFACE_WHEEL`, `SURFACE_SCROLLED`, `RASM_PLACE`, `RASM_ORIGIN`, `RASM_FOCUS`, `RASM_PAINT`, `RASM_SCRUB`, `RASM_SCROLL_TO`, `RASM_VISIBLE`, `SURFACE_REPAINT`, `POINTER_DOWN`, `POINTER_UP`, `POINTER_HOLD`, `POINTER_CONTEXT`, `POINTER_DOUBLE`, `POINTER_ENTER`, `POINTER_LEAVE`, `POINTER_MOVE`, `SURFACE_ORIGINS`, `SURFACE_MEASURED`, `KEY_NEXT`, `KEY_PREVIOUS`, `KEY_ACTIVATE`, `KEY_INCREASE`, `KEY_DECREASE`, `KEY_ESCAPE`, `KEY_PAGE_UP`, `KEY_PAGE_DOWN`, `KEY_HOME`, `KEY_END`, `KEY_HOT_0`, `KEY_HOT_1`, `KEY_HOT_2`, `KEY_HOT_3`, `KEY_HOT_4`, `KEY_HOT_5`, `KEY_HOT_6`, `KEY_HOT_7`, `KEY_HOT_8`, `KEY_HOT_9`, `KEY_HOT_10`, `KEY_HOT_11`, `KEY_HOT_12`, `KEY_HOT_13`, `KEY_HOT_14`, `KEY_HOT_15`, `KEY_HOT_16`, `KEY_HOT_17`, `KEY_HOT_18`, `KEY_HOT_19` | `RASM_HIDDEN`, `RASM_BOOT`, `RASM_PAGE_ORIGINS`, `SURFACE_REPAINT`, `RASM_PLACE`, `RASM_POINTER`, `RASM_MEASURED`, `RASM_RESIZE`, `RASM_TEXT`, `RASM_KEYPRESS`, `RASM_TOUCHES`, `RASM_WHEEL`, `RASM_ACCESS`, `RASM_KEY`, `RASM_HOTKEY`, `RASM_BREAKPOINT`, `RASM_DIRECTION`, `RASM_MOTION`, `RASM_PAGE_SCROLLED` |
| `Focus` | `RASM_KEY`, `RASM_POINTER`, `RASM_ACCESS`, `RASM_FOCUS_TRAP`, `RASM_FOCUS_RELEASE`, `RASM_HIDDEN` | `RASM_KEYPRESS`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_STEP` |
| `Page` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_HIDDEN`, `RASM_VISIBLE`, `RASM_BREAKPOINT`, `RASM_PAGE_ORIGINS`, `RASM_THEME`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_EXTENT`, `RASM_POINTER`, `RASM_ENTER`, `STACK_LAYOUT`, `STACK_PAINT` | `STACK_LAYOUT`, `STACK_PAINT`, `RASM_PLACE`, `RASM_PAINT`, `RASM_ORIGIN`, `RASM_EXTENT` |
| `Cycle` | `RASM_BOOT`, `RASM_THEME_NEXT`, `RASM_THEME_PREV`, `RASM_THEME_SELECT`, `RASM_THEME_BOUND`, `RASM_THEME_REFUSED`, `SYSTEM_STEP` | `SYSTEM_STEP`, `RASM_SYSTEM_ASK`, `RASM_THEME_SET`, `RASM_TEXT_KEY` |
| `ThemeEnter` | `RASM_BOOT`, `RASM_PRESENCE_PLAY`, `RASM_PLACE`, `RASM_PAGE_ORIGINS`, `RASM_RESIZE`, `RASM_PAGE_SCROLLED`, `PRESENCE_CHECK`, `RASM_TREND`, `PRESENCE_GO` | `PRESENCE_GO`, `PRESENCE_CHECK`, `RASM_ENTER` |
| `Pin` | `RASM_DIRECTION`, `RASM_PLACE`, `RASM_RESIZE`, `RASM_BREAKPOINT`, `PIN_PLACE` | `RASM_PLACE`, `PIN_PLACE` |
| `ThemeBar` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_HIDDEN`, `RASM_VISIBLE`, `RASM_BREAKPOINT`, `RASM_PAGE_ORIGINS`, `RASM_THEME`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_EXTENT`, `RASM_POINTER`, `RASM_ENTER`, `STACK_LAYOUT`, `STACK_PAINT` | `STACK_LAYOUT`, `STACK_PAINT`, `RASM_PLACE`, `RASM_PAINT`, `RASM_ORIGIN`, `RASM_EXTENT` |
| `ThemePrev` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `RASM_THEME_PREV` |
| `ThemeNext` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `RASM_THEME_NEXT` |
| `ThemeLabel` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_THEME`, `RASM_PLACE`, `RASM_TEXT_KEY`, `RASM_TEXT_SET`, `RASM_TEXT_VALUE`, `RASM_TEXT_PARAMS`, `RASM_ENTER`, `TEXT_PAINT` | `TEXT_PAINT`, `RASM_PAINT` |
| `SoundPin` | `RASM_DIRECTION`, `RASM_PLACE`, `RASM_RESIZE`, `RASM_BREAKPOINT`, `PIN_PLACE` | `RASM_PLACE`, `PIN_PLACE` |
| `SoundToggle` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `RASM_SOUND_TOGGLE` |
| `ModePin` | `RASM_DIRECTION`, `RASM_PLACE`, `RASM_RESIZE`, `RASM_BREAKPOINT`, `PIN_PLACE` | `RASM_PLACE`, `PIN_PLACE` |
| `ModeToggle` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `RASM_MODE_NEXT` |
| `Sound` | `CUE`, `MUSIC`, `STOP_MUSIC`, `MUTE`, `UNMUTE`, `TOGGLE_MUTE`, `SET_VOLUME`, `RESTART` | `AUDIO_MUTED` |
| `Input` | `RASM_HOTKEY`, `STAGE_TERRAIN_NEXT`, `STAGE_TERRAIN_PREV` | `STAGE_LEFT`, `STAGE_RIGHT`, `STAGE_UP`, `STAGE_DOWN`, `STAGE_GO`, `RASM_BOARD_TERRAIN` |
| `Stage` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_HIDDEN`, `RASM_VISIBLE`, `RASM_BREAKPOINT`, `RASM_PAGE_ORIGINS`, `RASM_THEME`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_EXTENT`, `RASM_POINTER`, `RASM_ENTER`, `STACK_LAYOUT`, `STACK_PAINT` | `STACK_LAYOUT`, `STACK_PAINT`, `RASM_PLACE`, `RASM_PAINT`, `RASM_ORIGIN`, `RASM_EXTENT` |
| `Hud` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_HIDDEN`, `RASM_VISIBLE`, `RASM_BREAKPOINT`, `RASM_PAGE_ORIGINS`, `RASM_THEME`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_EXTENT`, `RASM_POINTER`, `RASM_ENTER`, `STACK_LAYOUT`, `STACK_PAINT` | `STACK_LAYOUT`, `STACK_PAINT`, `RASM_PLACE`, `RASM_PAINT`, `RASM_ORIGIN`, `RASM_EXTENT` |
| `Pad` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_HIDDEN`, `RASM_VISIBLE`, `RASM_BREAKPOINT`, `RASM_PAGE_ORIGINS`, `RASM_THEME`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_EXTENT`, `RASM_POINTER`, `RASM_ENTER`, `STACK_LAYOUT`, `STACK_PAINT` | `STACK_LAYOUT`, `STACK_PAINT`, `RASM_PLACE`, `RASM_PAINT`, `RASM_ORIGIN`, `RASM_EXTENT` |
| `Score` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_THEME`, `RASM_PLACE`, `RASM_TEXT_KEY`, `RASM_TEXT_SET`, `RASM_TEXT_VALUE`, `RASM_TEXT_PARAMS`, `RASM_ENTER`, `TEXT_PAINT` | `TEXT_PAINT`, `RASM_PAINT` |
| `Lives` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_THEME`, `RASM_PLACE`, `RASM_TEXT_KEY`, `RASM_TEXT_SET`, `RASM_TEXT_VALUE`, `RASM_TEXT_PARAMS`, `RASM_ENTER`, `TEXT_PAINT` | `TEXT_PAINT`, `RASM_PAINT` |
| `Stat` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_THEME`, `RASM_PLACE`, `RASM_TEXT_KEY`, `RASM_TEXT_SET`, `RASM_TEXT_VALUE`, `RASM_TEXT_PARAMS`, `RASM_ENTER`, `TEXT_PAINT` | `TEXT_PAINT`, `RASM_PAINT` |
| `Banner` | `RASM_DIRECTION`, `RASM_TREND`, `RASM_THEME`, `RASM_PLACE`, `RASM_TEXT_KEY`, `RASM_TEXT_SET`, `RASM_TEXT_VALUE`, `RASM_TEXT_PARAMS`, `RASM_ENTER`, `TEXT_PAINT` | `TEXT_PAINT`, `RASM_PAINT` |
| `Board` | `RASM_THEME`, `RASM_PLACE`, `RASM_PAGE_ORIGINS`, `RASM_PAGE_SCROLLED`, `RASM_BOARD`, `RASM_BOARD_GROUND`, `RASM_BOARD_ART`, `RASM_BOARD_CARRY`, `RASM_BOARD_RELEASE`, `RASM_POINTER`, `BOARD_CARRY_PLACE`, `BOARD_PAINT` | `BOARD_PAINT`, `BOARD_CARRY_PLACE`, `RASM_PAINT`, `BOARD_CHILD_PLACED`, `STAGE_BOARD_PRESSED` |
| `Terrain` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `STAGE_TERRAIN_NEXT` |
| `Left` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `STAGE_LEFT` |
| `Up` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `STAGE_UP` |
| `Go` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `STAGE_GO` |
| `Down` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `STAGE_DOWN` |
| `Right` | `RASM_BOOT`, `RASM_PRESS_KEY`, `RASM_PRESS_SET`, `RASM_DIRECTION`, `RASM_THEME`, `RASM_BREAKPOINT`, `RASM_PRESS_VARIANT`, `RASM_PLACE`, `RASM_ENTER`, `RASM_POINTER`, `RASM_FOCUS`, `RASM_ACTIVATE`, `RASM_MEASURED`, `REPAINT` | `RASM_PAINT`, `REPAINT`, `STAGE_RIGHT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Theme` | `base` | `Map<string,std-rasm-theme::RasmLook>` | Base looks |
| `Theme` | `breakpointLooks` | `Map<string,Map<string,std-rasm-theme::RasmLook>>` | Breakpoint looks |
| `Theme` | `breakpoints` | `[std-rasm-theme::RasmBreakpoint]` | Breakpoints |
| `Theme` | `fonts` | `Map<string,std-rasm-theme::RasmFont>` | Fonts |
| `Theme` | `gutter` | `number` | Preset gutter |
| `Theme` | `looks` | `Map<string,std-rasm-theme::RasmLook>` | System looks |
| `Theme` | `mode` | `string` | Mode |
| `Theme` | `modes` | `Map<string,std-rasm-theme::RasmSystemMode>` | Modes |
| `Theme` | `pageLooks` | `Map<string,std-rasm-theme::RasmLook>` | Page looks |
| `Theme` | `pagePalette` | `Map<string,string>` | Page palette |
| `Theme` | `palette` | `Map<string,string>` | Palette |
| `Theme` | `preset` | `string` | Preset |
| `Theme` | `presets` | `Map<string,Map<string,std-rasm-theme::RasmLook>>` | Presets |
| `Theme` | `section` | `number` | Preset section gap |
| `Theme` | `space` | `Map<string,std-rasm-theme::RasmSpaceStep>` | Spacing scale |
| `Theme` | `style` | `string` | Style |
| `Theme` | `styles` | `Map<string,std-rasm-theme::RasmStyle>` | Styles |
| `Theme` | `system` | `string` | System |
| `Theme` | `systemBreakpointLooks` | `Map<string,Map<string,std-rasm-theme::RasmLook>>` | System breakpoint looks |
| `Theme` | `toggleA` | `string` | Toggle from |
| `Theme` | `toggleB` | `string` | Toggle to |
| `Trend` | `layout` | `std-rasm-trend::RasmLayout` | Layout |
| `Trend` | `motion` | `std-rasm-trend::RasmMotion` | Motion |
| `Trend` | `signatures` | `Map<string,std-rasm-trend::RasmEntry>` | Motion signatures |
| `Trend` | `system` | `string` | System |
| `Trend` | `trend` | `string` | Trend |
| `Trend` | `trends` | `Map<string,std-rasm-trend::RasmTrend>` | Trends |
| `Layers` | `fonts` | `Map<string,std-rasm-system-layers::RasmFont>` | Fonts |
| `Layers` | `layout` | `std-rasm-system-layers::RasmLayout` | Layout |
| `Layers` | `looks` | `Map<string,std-rasm-system-layers::RasmLook>` | Looks |
| `Layers` | `mode` | `string` | Mode |
| `Layers` | `modes` | `Map<string,std-rasm-system-layers::RasmSystemMode>` | Modes |
| `Layers` | `motion` | `std-rasm-system-layers::RasmMotion` | Motion |
| `Layers` | `palette` | `Map<string,string>` | Palette |
| `Layers` | `soundBase` | `string` | Sound base |
| `Layers` | `sounds` | `Map<string,std-rasm-system-layers::RasmSound>` | Sounds |
| `Layers` | `system` | `string` | System |
| `Layers` | `systemBreakpointLooks` | `Map<string,Map<string,std-rasm-system-layers::RasmLook>>` | Breakpoint looks |
| `Surface` | `align` | `string` | Align |
| `Surface` | `fill` | `boolean` | Fill |
| `Surface` | `fixed` | `[string]` | Fixed paints |
| `Surface` | `fixedOn` | `[string]` | Fixed on |
| `Surface` | `height` | `number` | Height |
| `Surface` | `hotkeys` | `[string]` | Hot keys |
| `Surface` | `id` | `string` | Id |
| `Surface` | `landmark` | `string` | Landmark |
| `Surface` | `margin` | `number` | Margin |
| `Surface` | `minHeight` | `number` | Least height |
| `Surface` | `pageScroll` | `boolean` | Page scroll |
| `Surface` | `rootChild` | `string` | Root child |
| `Surface` | `rootRect` | `std-rasm-surface::RasmRect` | Root rect |
| `Surface` | `scrollReportMs` | `number` | Scroll report interval |
| `Surface` | `targets` | `[std-rasm-surface::RasmTarget]` | Render targets |
| `Surface` | `transition` | `std-rasm-surface::RasmTransition` | Content transition |
| `Surface` | `width` | `number` | Width |
| `Focus` | `order` | `[string]` | Order |
| `Page` | `axis` | `string` | Axis |
| `Page` | `children` | `[std-rasm-stack::RasmChild]` | Children |
| `Page` | `collapseHidden` | `boolean` | Collapse hidden children |
| `Page` | `divider` | `string` | Divider look |
| `Page` | `fallbackLook` | `string` | Fallback look |
| `Page` | `gap` | `number` | Gap |
| `Page` | `headerH` | `number` | Header height |
| `Page` | `headerText` | `MessageKey` | Header text |
| `Page` | `hoverChildren` | `[string]` | Hover children |
| `Page` | `hoverGrow` | `number` | Hover growth |
| `Page` | `id` | `string` | Id |
| `Page` | `lead` | `number` | Lead |
| `Page` | `look` | `string` | Look |
| `Page` | `padding` | `number` | Padding |
| `Page` | `shownBy` | `Map<string,string>` | Shown by |
| `Page` | `variantBy` | `string` | Variant by |
| `Page` | `variants` | `Map<string,std-rasm-stack::RasmStackShape>` | Variants |
| `Page` | `z` | `number` | Z |
| `Cycle` | `labelId` | `string` | Label id |
| `Cycle` | `labels` | `[MessageKey]` | Labels |
| `Cycle` | `refused` | `MessageKey` | Refused label |
| `Cycle` | `start` | `string` | Start style |
| `Cycle` | `styles` | `[string]` | Styles |
| `Cycle` | `systemLabels` | `[MessageKey]` | System labels |
| `Cycle` | `systems` | `[string]` | Systems |
| `Cycle` | `themes` | `[string]` | Themes |
| `ThemeEnter` | `motion` | `std-rasm-presence::RasmMotion` | Motion |
| `ThemeEnter` | `onView` | `[std-rasm-presence::RasmPresenceView]` | On view |
| `ThemeEnter` | `order` | `[string]` | Order |
| `ThemeEnter` | `staggerMs` | `number` | Stagger |
| `ThemeEnter` | `viewAt` | `number` | View line |
| `Pin` | `anchor` | `string` | Anchor |
| `Pin` | `child` | `string` | Child |
| `Pin` | `edge` | `string` | Edge |
| `Pin` | `enabled` | `boolean` | Enabled |
| `Pin` | `height` | `number` | Height |
| `Pin` | `inset` | `number` | Inset |
| `Pin` | `margin` | `number` | Margin |
| `Pin` | `side` | `string` | Side |
| `Pin` | `variantBy` | `string` | Vary by |
| `Pin` | `variants` | `Map<string,std-rasm-pin::RasmPinShape>` | Variants |
| `Pin` | `width` | `number` | Width |
| `ThemeBar` | `axis` | `string` | Axis |
| `ThemeBar` | `children` | `[std-rasm-stack::RasmChild]` | Children |
| `ThemeBar` | `collapseHidden` | `boolean` | Collapse hidden children |
| `ThemeBar` | `divider` | `string` | Divider look |
| `ThemeBar` | `fallbackLook` | `string` | Fallback look |
| `ThemeBar` | `gap` | `number` | Gap |
| `ThemeBar` | `headerH` | `number` | Header height |
| `ThemeBar` | `headerText` | `MessageKey` | Header text |
| `ThemeBar` | `hoverChildren` | `[string]` | Hover children |
| `ThemeBar` | `hoverGrow` | `number` | Hover growth |
| `ThemeBar` | `id` | `string` | Id |
| `ThemeBar` | `lead` | `number` | Lead |
| `ThemeBar` | `look` | `string` | Look |
| `ThemeBar` | `padding` | `number` | Padding |
| `ThemeBar` | `shownBy` | `Map<string,string>` | Shown by |
| `ThemeBar` | `variantBy` | `string` | Variant by |
| `ThemeBar` | `variants` | `Map<string,std-rasm-stack::RasmStackShape>` | Variants |
| `ThemeBar` | `z` | `number` | Z |
| `ThemePrev` | `action` | `event` | Action |
| `ThemePrev` | `badgeHeight` | `number` | Badge height |
| `ThemePrev` | `chrome` | `boolean` | Chrome |
| `ThemePrev` | `disableBy` | `string` | Disabled from |
| `ThemePrev` | `disabled` | `boolean` | Disabled |
| `ThemePrev` | `family` | `string` | Look family |
| `ThemePrev` | `hidden` | `boolean` | Hidden |
| `ThemePrev` | `href` | `string` | Address |
| `ThemePrev` | `icon` | `string` | Icon |
| `ThemePrev` | `iconOnly` | `boolean` | Icon only |
| `ThemePrev` | `iconRtl` | `string` | Icon under rtl |
| `ThemePrev` | `iconSize` | `number` | Icon size |
| `ThemePrev` | `id` | `string` | Id |
| `ThemePrev` | `intent` | `string` | Intent |
| `ThemePrev` | `label` | `MessageKey` | Label |
| `ThemePrev` | `link` | `boolean` | Link |
| `ThemePrev` | `minTarget` | `number` | Smallest hit target |
| `ThemePrev` | `order` | `number` | Order |
| `ThemePrev` | `tooltipWidth` | `number` | Tooltip width |
| `ThemePrev` | `variantBy` | `string` | Variant by |
| `ThemePrev` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `ThemePrev` | `z` | `number` | Z |
| `ThemeNext` | `action` | `event` | Action |
| `ThemeNext` | `badgeHeight` | `number` | Badge height |
| `ThemeNext` | `chrome` | `boolean` | Chrome |
| `ThemeNext` | `disableBy` | `string` | Disabled from |
| `ThemeNext` | `disabled` | `boolean` | Disabled |
| `ThemeNext` | `family` | `string` | Look family |
| `ThemeNext` | `hidden` | `boolean` | Hidden |
| `ThemeNext` | `href` | `string` | Address |
| `ThemeNext` | `icon` | `string` | Icon |
| `ThemeNext` | `iconOnly` | `boolean` | Icon only |
| `ThemeNext` | `iconRtl` | `string` | Icon under rtl |
| `ThemeNext` | `iconSize` | `number` | Icon size |
| `ThemeNext` | `id` | `string` | Id |
| `ThemeNext` | `intent` | `string` | Intent |
| `ThemeNext` | `label` | `MessageKey` | Label |
| `ThemeNext` | `link` | `boolean` | Link |
| `ThemeNext` | `minTarget` | `number` | Smallest hit target |
| `ThemeNext` | `order` | `number` | Order |
| `ThemeNext` | `tooltipWidth` | `number` | Tooltip width |
| `ThemeNext` | `variantBy` | `string` | Variant by |
| `ThemeNext` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `ThemeNext` | `z` | `number` | Z |
| `ThemeLabel` | `decimals` | `number` | Decimals |
| `ThemeLabel` | `fit` | `string` | Fit |
| `ThemeLabel` | `followAlign` | `boolean` | Follow the style's alignment |
| `ThemeLabel` | `headingLevel` | `number` | Heading level |
| `ThemeLabel` | `id` | `string` | Id |
| `ThemeLabel` | `intent` | `string` | Intent |
| `ThemeLabel` | `look` | `string` | Look |
| `ThemeLabel` | `maxChars` | `number` | Measure |
| `ThemeLabel` | `minSize` | `number` | Smallest size |
| `ThemeLabel` | `param` | `string` | Param |
| `ThemeLabel` | `reveal` | `string` | Reveal |
| `ThemeLabel` | `revealMs` | `number` | Reveal step |
| `ThemeLabel` | `text` | `MessageKey` | Text |
| `ThemeLabel` | `tone` | `string` | Tone |
| `ThemeLabel` | `value` | `number` | Value |
| `ThemeLabel` | `vertical` | `boolean` | Vertical |
| `ThemeLabel` | `z` | `number` | Z |
| `SoundPin` | `anchor` | `string` | Anchor |
| `SoundPin` | `child` | `string` | Child |
| `SoundPin` | `edge` | `string` | Edge |
| `SoundPin` | `enabled` | `boolean` | Enabled |
| `SoundPin` | `height` | `number` | Height |
| `SoundPin` | `inset` | `number` | Inset |
| `SoundPin` | `margin` | `number` | Margin |
| `SoundPin` | `side` | `string` | Side |
| `SoundPin` | `variantBy` | `string` | Vary by |
| `SoundPin` | `variants` | `Map<string,std-rasm-pin::RasmPinShape>` | Variants |
| `SoundPin` | `width` | `number` | Width |
| `SoundToggle` | `action` | `event` | Action |
| `SoundToggle` | `badgeHeight` | `number` | Badge height |
| `SoundToggle` | `chrome` | `boolean` | Chrome |
| `SoundToggle` | `disableBy` | `string` | Disabled from |
| `SoundToggle` | `disabled` | `boolean` | Disabled |
| `SoundToggle` | `family` | `string` | Look family |
| `SoundToggle` | `hidden` | `boolean` | Hidden |
| `SoundToggle` | `href` | `string` | Address |
| `SoundToggle` | `icon` | `string` | Icon |
| `SoundToggle` | `iconOnly` | `boolean` | Icon only |
| `SoundToggle` | `iconRtl` | `string` | Icon under rtl |
| `SoundToggle` | `iconSize` | `number` | Icon size |
| `SoundToggle` | `id` | `string` | Id |
| `SoundToggle` | `intent` | `string` | Intent |
| `SoundToggle` | `label` | `MessageKey` | Label |
| `SoundToggle` | `link` | `boolean` | Link |
| `SoundToggle` | `minTarget` | `number` | Smallest hit target |
| `SoundToggle` | `order` | `number` | Order |
| `SoundToggle` | `tooltipWidth` | `number` | Tooltip width |
| `SoundToggle` | `variantBy` | `string` | Variant by |
| `SoundToggle` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `SoundToggle` | `z` | `number` | Z |
| `ModePin` | `anchor` | `string` | Anchor |
| `ModePin` | `child` | `string` | Child |
| `ModePin` | `edge` | `string` | Edge |
| `ModePin` | `enabled` | `boolean` | Enabled |
| `ModePin` | `height` | `number` | Height |
| `ModePin` | `inset` | `number` | Inset |
| `ModePin` | `margin` | `number` | Margin |
| `ModePin` | `side` | `string` | Side |
| `ModePin` | `variantBy` | `string` | Vary by |
| `ModePin` | `variants` | `Map<string,std-rasm-pin::RasmPinShape>` | Variants |
| `ModePin` | `width` | `number` | Width |
| `ModeToggle` | `action` | `event` | Action |
| `ModeToggle` | `badgeHeight` | `number` | Badge height |
| `ModeToggle` | `chrome` | `boolean` | Chrome |
| `ModeToggle` | `disableBy` | `string` | Disabled from |
| `ModeToggle` | `disabled` | `boolean` | Disabled |
| `ModeToggle` | `family` | `string` | Look family |
| `ModeToggle` | `hidden` | `boolean` | Hidden |
| `ModeToggle` | `href` | `string` | Address |
| `ModeToggle` | `icon` | `string` | Icon |
| `ModeToggle` | `iconOnly` | `boolean` | Icon only |
| `ModeToggle` | `iconRtl` | `string` | Icon under rtl |
| `ModeToggle` | `iconSize` | `number` | Icon size |
| `ModeToggle` | `id` | `string` | Id |
| `ModeToggle` | `intent` | `string` | Intent |
| `ModeToggle` | `label` | `MessageKey` | Label |
| `ModeToggle` | `link` | `boolean` | Link |
| `ModeToggle` | `minTarget` | `number` | Smallest hit target |
| `ModeToggle` | `order` | `number` | Order |
| `ModeToggle` | `tooltipWidth` | `number` | Tooltip width |
| `ModeToggle` | `variantBy` | `string` | Variant by |
| `ModeToggle` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `ModeToggle` | `z` | `number` | Z |
| `Sound` | `baseUrl` | `string` | Base Url |
| `Sound` | `initialMusic` | `string` | Initial Music |
| `Sound` | `initialMuted` | `boolean` | Initial Muted |
| `Sound` | `initialVolume` | `number` | Initial Volume |
| `Sound` | `manifest` | `Map<string,std-audio-cue::SoundEntry>` | Manifest |
| `Sound` | `slot` | `slot` | Slot |
| `Sound` | `stopFadeMs` | `number` | Stop Fade Ms |
| `Input` | `down` | `[string]` | Down keys |
| `Input` | `go` | `[string]` | Go keys |
| `Input` | `id` | `string` | Board id |
| `Input` | `left` | `[string]` | Left keys |
| `Input` | `right` | `[string]` | Right keys |
| `Input` | `terrains` | `[string]` | Terrains |
| `Input` | `up` | `[string]` | Up keys |
| `Stage` | `axis` | `string` | Axis |
| `Stage` | `children` | `[std-rasm-stack::RasmChild]` | Children |
| `Stage` | `collapseHidden` | `boolean` | Collapse hidden children |
| `Stage` | `divider` | `string` | Divider look |
| `Stage` | `fallbackLook` | `string` | Fallback look |
| `Stage` | `gap` | `number` | Gap |
| `Stage` | `headerH` | `number` | Header height |
| `Stage` | `headerText` | `MessageKey` | Header text |
| `Stage` | `hoverChildren` | `[string]` | Hover children |
| `Stage` | `hoverGrow` | `number` | Hover growth |
| `Stage` | `id` | `string` | Id |
| `Stage` | `lead` | `number` | Lead |
| `Stage` | `look` | `string` | Look |
| `Stage` | `padding` | `number` | Padding |
| `Stage` | `shownBy` | `Map<string,string>` | Shown by |
| `Stage` | `variantBy` | `string` | Variant by |
| `Stage` | `variants` | `Map<string,std-rasm-stack::RasmStackShape>` | Variants |
| `Stage` | `z` | `number` | Z |
| `Hud` | `axis` | `string` | Axis |
| `Hud` | `children` | `[std-rasm-stack::RasmChild]` | Children |
| `Hud` | `collapseHidden` | `boolean` | Collapse hidden children |
| `Hud` | `divider` | `string` | Divider look |
| `Hud` | `fallbackLook` | `string` | Fallback look |
| `Hud` | `gap` | `number` | Gap |
| `Hud` | `headerH` | `number` | Header height |
| `Hud` | `headerText` | `MessageKey` | Header text |
| `Hud` | `hoverChildren` | `[string]` | Hover children |
| `Hud` | `hoverGrow` | `number` | Hover growth |
| `Hud` | `id` | `string` | Id |
| `Hud` | `lead` | `number` | Lead |
| `Hud` | `look` | `string` | Look |
| `Hud` | `padding` | `number` | Padding |
| `Hud` | `shownBy` | `Map<string,string>` | Shown by |
| `Hud` | `variantBy` | `string` | Variant by |
| `Hud` | `variants` | `Map<string,std-rasm-stack::RasmStackShape>` | Variants |
| `Hud` | `z` | `number` | Z |
| `Pad` | `axis` | `string` | Axis |
| `Pad` | `children` | `[std-rasm-stack::RasmChild]` | Children |
| `Pad` | `collapseHidden` | `boolean` | Collapse hidden children |
| `Pad` | `divider` | `string` | Divider look |
| `Pad` | `fallbackLook` | `string` | Fallback look |
| `Pad` | `gap` | `number` | Gap |
| `Pad` | `headerH` | `number` | Header height |
| `Pad` | `headerText` | `MessageKey` | Header text |
| `Pad` | `hoverChildren` | `[string]` | Hover children |
| `Pad` | `hoverGrow` | `number` | Hover growth |
| `Pad` | `id` | `string` | Id |
| `Pad` | `lead` | `number` | Lead |
| `Pad` | `look` | `string` | Look |
| `Pad` | `padding` | `number` | Padding |
| `Pad` | `shownBy` | `Map<string,string>` | Shown by |
| `Pad` | `variantBy` | `string` | Variant by |
| `Pad` | `variants` | `Map<string,std-rasm-stack::RasmStackShape>` | Variants |
| `Pad` | `z` | `number` | Z |
| `Score` | `decimals` | `number` | Decimals |
| `Score` | `fit` | `string` | Fit |
| `Score` | `followAlign` | `boolean` | Follow the style's alignment |
| `Score` | `headingLevel` | `number` | Heading level |
| `Score` | `id` | `string` | Id |
| `Score` | `intent` | `string` | Intent |
| `Score` | `look` | `string` | Look |
| `Score` | `maxChars` | `number` | Measure |
| `Score` | `minSize` | `number` | Smallest size |
| `Score` | `param` | `string` | Param |
| `Score` | `reveal` | `string` | Reveal |
| `Score` | `revealMs` | `number` | Reveal step |
| `Score` | `text` | `MessageKey` | Text |
| `Score` | `tone` | `string` | Tone |
| `Score` | `value` | `number` | Value |
| `Score` | `vertical` | `boolean` | Vertical |
| `Score` | `z` | `number` | Z |
| `Lives` | `decimals` | `number` | Decimals |
| `Lives` | `fit` | `string` | Fit |
| `Lives` | `followAlign` | `boolean` | Follow the style's alignment |
| `Lives` | `headingLevel` | `number` | Heading level |
| `Lives` | `id` | `string` | Id |
| `Lives` | `intent` | `string` | Intent |
| `Lives` | `look` | `string` | Look |
| `Lives` | `maxChars` | `number` | Measure |
| `Lives` | `minSize` | `number` | Smallest size |
| `Lives` | `param` | `string` | Param |
| `Lives` | `reveal` | `string` | Reveal |
| `Lives` | `revealMs` | `number` | Reveal step |
| `Lives` | `text` | `MessageKey` | Text |
| `Lives` | `tone` | `string` | Tone |
| `Lives` | `value` | `number` | Value |
| `Lives` | `vertical` | `boolean` | Vertical |
| `Lives` | `z` | `number` | Z |
| `Stat` | `decimals` | `number` | Decimals |
| `Stat` | `fit` | `string` | Fit |
| `Stat` | `followAlign` | `boolean` | Follow the style's alignment |
| `Stat` | `headingLevel` | `number` | Heading level |
| `Stat` | `id` | `string` | Id |
| `Stat` | `intent` | `string` | Intent |
| `Stat` | `look` | `string` | Look |
| `Stat` | `maxChars` | `number` | Measure |
| `Stat` | `minSize` | `number` | Smallest size |
| `Stat` | `param` | `string` | Param |
| `Stat` | `reveal` | `string` | Reveal |
| `Stat` | `revealMs` | `number` | Reveal step |
| `Stat` | `text` | `MessageKey` | Text |
| `Stat` | `tone` | `string` | Tone |
| `Stat` | `value` | `number` | Value |
| `Stat` | `vertical` | `boolean` | Vertical |
| `Stat` | `z` | `number` | Z |
| `Banner` | `decimals` | `number` | Decimals |
| `Banner` | `fit` | `string` | Fit |
| `Banner` | `followAlign` | `boolean` | Follow the style's alignment |
| `Banner` | `headingLevel` | `number` | Heading level |
| `Banner` | `id` | `string` | Id |
| `Banner` | `intent` | `string` | Intent |
| `Banner` | `look` | `string` | Look |
| `Banner` | `maxChars` | `number` | Measure |
| `Banner` | `minSize` | `number` | Smallest size |
| `Banner` | `param` | `string` | Param |
| `Banner` | `reveal` | `string` | Reveal |
| `Banner` | `revealMs` | `number` | Reveal step |
| `Banner` | `text` | `MessageKey` | Text |
| `Banner` | `tone` | `string` | Tone |
| `Banner` | `value` | `number` | Value |
| `Banner` | `vertical` | `boolean` | Vertical |
| `Banner` | `z` | `number` | Z |
| `Board` | `artBleed` | `number` | Art margin |
| `Board` | `artScale` | `number` | Art scale |
| `Board` | `child` | `string` | Child |
| `Board` | `faceMotion` | `boolean` | Face the way it moves |
| `Board` | `fit` | `string` | Fit |
| `Board` | `focusScale` | `number` | Focus scale |
| `Board` | `height` | `number` | Height |
| `Board` | `id` | `string` | Id |
| `Board` | `lensBlur` | `number` | Lens blur |
| `Board` | `lensFocus` | `string` | Lens focus |
| `Board` | `paintGround` | `boolean` | Paint the ground |
| `Board` | `paintLens` | `boolean` | Paint the lens |
| `Board` | `pressed` | `event` | Pressed event |
| `Board` | `spring` | `std-rasm-board::RasmSpring` | Actor spring |
| `Board` | `states` | `[string]` | States |
| `Board` | `width` | `number` | Width |
| `Board` | `z` | `number` | Z |
| `Terrain` | `action` | `event` | Action |
| `Terrain` | `badgeHeight` | `number` | Badge height |
| `Terrain` | `chrome` | `boolean` | Chrome |
| `Terrain` | `disableBy` | `string` | Disabled from |
| `Terrain` | `disabled` | `boolean` | Disabled |
| `Terrain` | `family` | `string` | Look family |
| `Terrain` | `hidden` | `boolean` | Hidden |
| `Terrain` | `href` | `string` | Address |
| `Terrain` | `icon` | `string` | Icon |
| `Terrain` | `iconOnly` | `boolean` | Icon only |
| `Terrain` | `iconRtl` | `string` | Icon under rtl |
| `Terrain` | `iconSize` | `number` | Icon size |
| `Terrain` | `id` | `string` | Id |
| `Terrain` | `intent` | `string` | Intent |
| `Terrain` | `label` | `MessageKey` | Label |
| `Terrain` | `link` | `boolean` | Link |
| `Terrain` | `minTarget` | `number` | Smallest hit target |
| `Terrain` | `order` | `number` | Order |
| `Terrain` | `tooltipWidth` | `number` | Tooltip width |
| `Terrain` | `variantBy` | `string` | Variant by |
| `Terrain` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `Terrain` | `z` | `number` | Z |
| `Left` | `action` | `event` | Action |
| `Left` | `badgeHeight` | `number` | Badge height |
| `Left` | `chrome` | `boolean` | Chrome |
| `Left` | `disableBy` | `string` | Disabled from |
| `Left` | `disabled` | `boolean` | Disabled |
| `Left` | `family` | `string` | Look family |
| `Left` | `hidden` | `boolean` | Hidden |
| `Left` | `href` | `string` | Address |
| `Left` | `icon` | `string` | Icon |
| `Left` | `iconOnly` | `boolean` | Icon only |
| `Left` | `iconRtl` | `string` | Icon under rtl |
| `Left` | `iconSize` | `number` | Icon size |
| `Left` | `id` | `string` | Id |
| `Left` | `intent` | `string` | Intent |
| `Left` | `label` | `MessageKey` | Label |
| `Left` | `link` | `boolean` | Link |
| `Left` | `minTarget` | `number` | Smallest hit target |
| `Left` | `order` | `number` | Order |
| `Left` | `tooltipWidth` | `number` | Tooltip width |
| `Left` | `variantBy` | `string` | Variant by |
| `Left` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `Left` | `z` | `number` | Z |
| `Up` | `action` | `event` | Action |
| `Up` | `badgeHeight` | `number` | Badge height |
| `Up` | `chrome` | `boolean` | Chrome |
| `Up` | `disableBy` | `string` | Disabled from |
| `Up` | `disabled` | `boolean` | Disabled |
| `Up` | `family` | `string` | Look family |
| `Up` | `hidden` | `boolean` | Hidden |
| `Up` | `href` | `string` | Address |
| `Up` | `icon` | `string` | Icon |
| `Up` | `iconOnly` | `boolean` | Icon only |
| `Up` | `iconRtl` | `string` | Icon under rtl |
| `Up` | `iconSize` | `number` | Icon size |
| `Up` | `id` | `string` | Id |
| `Up` | `intent` | `string` | Intent |
| `Up` | `label` | `MessageKey` | Label |
| `Up` | `link` | `boolean` | Link |
| `Up` | `minTarget` | `number` | Smallest hit target |
| `Up` | `order` | `number` | Order |
| `Up` | `tooltipWidth` | `number` | Tooltip width |
| `Up` | `variantBy` | `string` | Variant by |
| `Up` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `Up` | `z` | `number` | Z |
| `Go` | `action` | `event` | Action |
| `Go` | `badgeHeight` | `number` | Badge height |
| `Go` | `chrome` | `boolean` | Chrome |
| `Go` | `disableBy` | `string` | Disabled from |
| `Go` | `disabled` | `boolean` | Disabled |
| `Go` | `family` | `string` | Look family |
| `Go` | `hidden` | `boolean` | Hidden |
| `Go` | `href` | `string` | Address |
| `Go` | `icon` | `string` | Icon |
| `Go` | `iconOnly` | `boolean` | Icon only |
| `Go` | `iconRtl` | `string` | Icon under rtl |
| `Go` | `iconSize` | `number` | Icon size |
| `Go` | `id` | `string` | Id |
| `Go` | `intent` | `string` | Intent |
| `Go` | `label` | `MessageKey` | Label |
| `Go` | `link` | `boolean` | Link |
| `Go` | `minTarget` | `number` | Smallest hit target |
| `Go` | `order` | `number` | Order |
| `Go` | `tooltipWidth` | `number` | Tooltip width |
| `Go` | `variantBy` | `string` | Variant by |
| `Go` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `Go` | `z` | `number` | Z |
| `Down` | `action` | `event` | Action |
| `Down` | `badgeHeight` | `number` | Badge height |
| `Down` | `chrome` | `boolean` | Chrome |
| `Down` | `disableBy` | `string` | Disabled from |
| `Down` | `disabled` | `boolean` | Disabled |
| `Down` | `family` | `string` | Look family |
| `Down` | `hidden` | `boolean` | Hidden |
| `Down` | `href` | `string` | Address |
| `Down` | `icon` | `string` | Icon |
| `Down` | `iconOnly` | `boolean` | Icon only |
| `Down` | `iconRtl` | `string` | Icon under rtl |
| `Down` | `iconSize` | `number` | Icon size |
| `Down` | `id` | `string` | Id |
| `Down` | `intent` | `string` | Intent |
| `Down` | `label` | `MessageKey` | Label |
| `Down` | `link` | `boolean` | Link |
| `Down` | `minTarget` | `number` | Smallest hit target |
| `Down` | `order` | `number` | Order |
| `Down` | `tooltipWidth` | `number` | Tooltip width |
| `Down` | `variantBy` | `string` | Variant by |
| `Down` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `Down` | `z` | `number` | Z |
| `Right` | `action` | `event` | Action |
| `Right` | `badgeHeight` | `number` | Badge height |
| `Right` | `chrome` | `boolean` | Chrome |
| `Right` | `disableBy` | `string` | Disabled from |
| `Right` | `disabled` | `boolean` | Disabled |
| `Right` | `family` | `string` | Look family |
| `Right` | `hidden` | `boolean` | Hidden |
| `Right` | `href` | `string` | Address |
| `Right` | `icon` | `string` | Icon |
| `Right` | `iconOnly` | `boolean` | Icon only |
| `Right` | `iconRtl` | `string` | Icon under rtl |
| `Right` | `iconSize` | `number` | Icon size |
| `Right` | `id` | `string` | Id |
| `Right` | `intent` | `string` | Intent |
| `Right` | `label` | `MessageKey` | Label |
| `Right` | `link` | `boolean` | Link |
| `Right` | `minTarget` | `number` | Smallest hit target |
| `Right` | `order` | `number` | Order |
| `Right` | `tooltipWidth` | `number` | Tooltip width |
| `Right` | `variantBy` | `string` | Variant by |
| `Right` | `variants` | `Map<string,std-rasm-pressable::RasmPressShape>` | Variants |
| `Right` | `z` | `number` | Z |

### `stage-tactics-flat`

2D player-controlled grid-tactics board FRAME: composes grid-tactics (units authority) + fx-particles + round-flow + a player-intent/render trait onto one shared GameState with a canvas-2d render. Games consume this molecule and supply only theme/assets/units via config.

```clojure
uses StageTacticsFlat from "std/behaviors/stage-tactics-flat"
```

Entity: `GameState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TacticsAuthority` | `MOVE`, `ATTACK`, `SPAWN`, `HEAL`, `AI_TURN` | `BURST`, `UNITS_CHANGED` |
| `FxDecay` | `BURST`, `RESTART` | none |
| `RoundLogic` | `UNITS_CHANGED` | `GAME_END` |
| `ScoreKeeper` | `UNITS_CHANGED` | none |
| `AnimClock` | none | none |
| `VectorArt` | `SVG_ASSET_SYNC`, `SVG_ASSET_PUBLISH` | `SVG_ASSET_SYNC` |
| `AssetPack` | `PACK_HTTP_REPLIED`, `PACK_FILE_READ`, `PACK_LOAD_FAILED`, `PACK_TEXT`, `ASSET_PACK_PUBLISH`, `ASSET_PACK_REPORT_NEXT` | `ASSET_PACK_MISSING`, `ASSET_PACK_FAILED`, `ASSET_PACK_SETTLED`, `ASSET_PACK_REPORT_NEXT`, `ASSET_PACK_PUBLISH`, `PACK_TEXT`, `PACK_HTTP_SEND` |
| `AssetPackFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `PlayerIntent` | `UNIT_CLICK`, `TILE_CLICK`, `CANCEL`, `END_TURN`, `MOVE`, `ATTACK` | `TILE_NOT_FOUND`, `UNIT_NOT_FOUND`, `SELECTED_UNIT_NOT_FOUND`, `MOVE`, `ATTACK`, `AI_TURN`, `TILE_CLICK`, `UNIT_CLICK`, `CANCEL` |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TacticsAuthority` | `attackDamage` | `number` | Attack Damage |
| `TacticsAuthority` | `gridHeight` | `number` | Grid Height |
| `TacticsAuthority` | `gridWidth` | `number` | Grid Width |
| `TacticsAuthority` | `running` | `boolean` | Running |
| `TacticsAuthority` | `tiles` | `[std-grid-tactics::Tile]` | Tiles |
| `TacticsAuthority` | `units` | `[std-grid-tactics::Unit]` | Initial Units |
| `FxDecay` | `decayRate` | `number` | Decay Rate |
| `FxDecay` | `fx` | `[std-fx-particles::Fx]` | Initial Fx |
| `FxDecay` | `running` | `boolean` | Running |
| `RoundLogic` | `running` | `boolean` | Running |
| `ScoreKeeper` | `initialEnemies` | `number` | Initial Enemies |
| `ScoreKeeper` | `pointsPerKill` | `number` | Points Per Kill |
| `ScoreKeeper` | `running` | `boolean` | Running |
| `ScoreKeeper` | `startScore` | `number` | Start Score |
| `AnimClock` | `frames` | `[string]` | Frame names |
| `VectorArt` | `seedArt` | `Map<string,Map<string,[node]>>` | Seed Art |
| `AssetPack` | `assetPack` | `string` | Asset Pack |
| `AssetPack` | `assetsRoot` | `string` | Assets Root |
| `AssetPack` | `expectedKeys` | `[string]` | Expected Keys |
| `AssetPack` | `groups` | `[string]` | Groups |
| `AssetPack` | `packPath` | `string` | Pack Path |
| `AssetPack` | `placeholderUrl` | `asset` | Placeholder |
| `AssetPack` | `transport` | `string` | Transport |
| `AssetPackFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `AssetPackFetch` | `framingHeaders` | `[string]` | Framing headers |
| `AssetPackFetch` | `maxBody` | `number` | Largest body |
| `AssetPackFetch` | `origin` | `url` | Origin |
| `AssetPackFetch` | `recvBytes` | `number` | Read size |
| `AssetPackFetch` | `streams` | `[string]` | Streams |
| `AssetPackFetch` | `targetPattern` | `string` | Target |
| `AssetPackFetch` | `timeoutMs` | `number` | Timeout |
| `AssetPackFetch` | `tokenPattern` | `string` | Token |
| `AssetPackFetch` | `valuePattern` | `string` | Header value |
| `PlayerIntent` | `assetManifest` | `AssetManifest` | Asset Manifest |
| `PlayerIntent` | `attackRange` | `number` | Attack Range |
| `PlayerIntent` | `backgroundAsset` | `Asset` | Background Asset |
| `PlayerIntent` | `backgroundAssetKey` | `string` | Background Asset Key |
| `PlayerIntent` | `extraAddonEvent` | `event` | Extra Addon Event |
| `PlayerIntent` | `extraAddons` | `[HudButton]` | Extra Addon Buttons |
| `PlayerIntent` | `extraStats` | `[HudStat]` | Extra HUD Stats |
| `PlayerIntent` | `features` | `[Feature]` | Features |
| `PlayerIntent` | `fxPresets` | `[FxPreset]` | Fx Presets |
| `PlayerIntent` | `gridHeight` | `number` | Grid Height |
| `PlayerIntent` | `gridWidth` | `number` | Grid Width |
| `PlayerIntent` | `hudBackgroundAsset` | `Asset` | HUD Background Asset |
| `PlayerIntent` | `hudBackgroundAssetKey` | `string` | HUD Background Asset Key |
| `PlayerIntent` | `movementRange` | `number` | Movement Range |
| `PlayerIntent` | `projection` | `string` | Projection |
| `PlayerIntent` | `showMinimap` | `boolean` | Show Minimap |
| `PlayerIntent` | `vectorUnitScale` | `number` | Vector Unit Scale |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

### `stage-worldmap-iso`

2D isometric overworld-travel board FRAME: composes grid-tactics (units authority) + round-flow (win/lose) + gold + a player-intent/render trait onto one shared GameState with an isometric canvas-2d render. Games consume this molecule and supply theme/assets/units/tiles/features via config.

```clojure
uses StageWorldmapIso from "std/behaviors/stage-worldmap-iso"
```

Entity: `GameState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TacticsAuthority` | `MOVE`, `ATTACK`, `SPAWN`, `HEAL`, `AI_TURN` | `BURST`, `UNITS_CHANGED` |
| `RoundLogic` | `UNITS_CHANGED` | `GAME_END` |
| `GoldAuthority` | `MINE_HIT`, `RESTART` | `GOLD_CHANGED` |
| `AssetPack` | `PACK_HTTP_REPLIED`, `PACK_FILE_READ`, `PACK_LOAD_FAILED`, `PACK_TEXT`, `ASSET_PACK_PUBLISH`, `ASSET_PACK_REPORT_NEXT` | `ASSET_PACK_MISSING`, `ASSET_PACK_FAILED`, `ASSET_PACK_SETTLED`, `ASSET_PACK_REPORT_NEXT`, `ASSET_PACK_PUBLISH`, `PACK_TEXT`, `PACK_HTTP_SEND` |
| `AssetPackFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `WorldMapIntent` | `HERO_SELECT`, `HERO_MOVE`, `ADVANCE_TURN` | `HERO_SELECT`, `HERO_MOVE`, `ADVANCE_TURN`, `MOVE`, `ATTACK`, `MINE_HIT` |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TacticsAuthority` | `attackDamage` | `number` | Attack Damage |
| `TacticsAuthority` | `gridHeight` | `number` | Grid Height |
| `TacticsAuthority` | `gridWidth` | `number` | Grid Width |
| `TacticsAuthority` | `running` | `boolean` | Running |
| `TacticsAuthority` | `tiles` | `[std-grid-tactics::Tile]` | Tiles |
| `TacticsAuthority` | `units` | `[std-grid-tactics::Unit]` | Initial Units |
| `RoundLogic` | `running` | `boolean` | Running |
| `GoldAuthority` | `running` | `boolean` | Running |
| `GoldAuthority` | `startGold` | `number` | Start Gold |
| `GoldAuthority` | `yieldAmount` | `number` | Yield Amount |
| `AssetPack` | `assetPack` | `string` | Asset Pack |
| `AssetPack` | `assetsRoot` | `string` | Assets Root |
| `AssetPack` | `expectedKeys` | `[string]` | Expected Keys |
| `AssetPack` | `groups` | `[string]` | Groups |
| `AssetPack` | `packPath` | `string` | Pack Path |
| `AssetPack` | `placeholderUrl` | `asset` | Placeholder |
| `AssetPack` | `transport` | `string` | Transport |
| `AssetPackFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `AssetPackFetch` | `framingHeaders` | `[string]` | Framing headers |
| `AssetPackFetch` | `maxBody` | `number` | Largest body |
| `AssetPackFetch` | `origin` | `url` | Origin |
| `AssetPackFetch` | `recvBytes` | `number` | Read size |
| `AssetPackFetch` | `streams` | `[string]` | Streams |
| `AssetPackFetch` | `targetPattern` | `string` | Target |
| `AssetPackFetch` | `timeoutMs` | `number` | Timeout |
| `AssetPackFetch` | `tokenPattern` | `string` | Token |
| `AssetPackFetch` | `valuePattern` | `string` | Header value |
| `WorldMapIntent` | `assetManifest` | `AssetManifest` | Asset Manifest |
| `WorldMapIntent` | `backgroundAsset` | `Asset` | Background Asset |
| `WorldMapIntent` | `backgroundAssetKey` | `string` | Background Asset Key |
| `WorldMapIntent` | `extraAddons` | `[HudButton]` | Extra Addon Buttons |
| `WorldMapIntent` | `extraStats` | `[HudStat]` | Extra HUD Stats |
| `WorldMapIntent` | `features` | `[Feature]` | Features |
| `WorldMapIntent` | `fontFamily` | `string` | Font Family |
| `WorldMapIntent` | `goldIconAsset` | `Asset` | Gold Icon Asset |
| `WorldMapIntent` | `gridHeight` | `number` | Grid Height |
| `WorldMapIntent` | `gridWidth` | `number` | Grid Width |
| `WorldMapIntent` | `hudBackgroundAsset` | `Asset` | HUD Background Asset |
| `WorldMapIntent` | `hudBackgroundAssetKey` | `string` | HUD Background Asset Key |
| `WorldMapIntent` | `movementRange` | `number` | Movement Range |
| `WorldMapIntent` | `region` | `string` | Region |
| `WorldMapIntent` | `regionIconAsset` | `Asset` | Region Icon Asset |
| `WorldMapIntent` | `travelIconAsset` | `Asset` | Travel Icon Asset |
| `WorldMapIntent` | `turnIconAsset` | `Asset` | Turn Icon Asset |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

<a id="factories"></a>

## Pattern factories

One `ui-*` behavior per UI pattern, generated 1:1 from the pattern registry: its config knobs are the pattern's props.

| Name | Description |
|---|---|
| `ui-action-palette` | ActionPalette |
| `ui-action-tile` | ActionTile |
| `ui-canvas` | Canvas |
| `ui-canvas-2d` | Canvas2d |
| `ui-choice-button` | ChoiceButton |
| `ui-control-button` | ControlButton |
| `ui-control-grid` | ControlGrid |
| `ui-dialogue-bubble` | DialogueBubble |
| `ui-draw-emitter` | DrawEmitter |
| `ui-draw-fx-layer` | DrawFxLayer |
| `ui-draw-group` | DrawGroup |
| `ui-draw-shape` | DrawShape |
| `ui-draw-shape-layer` | DrawShapeLayer |
| `ui-draw-sprite` | DrawSprite |
| `ui-draw-sprite-layer` | DrawSpriteLayer |
| `ui-draw-text` | DrawText |
| `ui-draw-text-layer` | DrawTextLayer |
| `ui-game-audio-cue` | GameAudioCue |
| `ui-game-audio-toggle` | GameAudioToggle |
| `ui-game-hud` | GameHud |
| `ui-game-menu` | GameMenu |
| `ui-health-bar` | HealthBar |
| `ui-score-display` | ScoreDisplay |
| `ui-sequence-bar` | SequenceBar |
| `ui-stat-badge` | StatBadge |
| `ui-state-graph` | StateGraph |
| `ui-state-json-view` | StateJsonView |
| `ui-timer-display` | TimerDisplay |
| `ui-trait-slot` | TraitSlot |

---

← [Rasm](../../reference/behaviors/ui-rasm.md) · [Learning](../../reference/behaviors/ui-learning.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/ui-game)
