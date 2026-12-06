## What this file is for
Lines: 1-25
This module gives a canvas scene's drawables spring motion. A drawable that has an id and a spring with a stiffness and a damping moves its animatable fields toward the values of a new scene, instead of jumping to them. Scenes here are untyped serde_json Value trees, and fields are addressed with JSON pointers such as /position/x.

The constants define the model. SCALAR_FIELDS is an array of eleven pointer strings for position, size, radii, opacity, rotation, stroke width and offsets. CHILD_KEYS names the three keys under which a group holds children. STEP is one hundred and twentieth of a second, the fixed substep, and REST is the threshold below which a spring counts as settled. The type annotation on an array const such as [&str; 11] fixes both element type and length.

## Channel: one spring
Lines: 27-79
Channel is a private struct holding a colour flag, a value, a velocity and a target as arrays of four f64, plus stiffness and damping. Four slots let one type serve scalars, which use slot zero, and RGBA colours, which use all four. The method len says how many slots are live. The method settled checks that every live slot has small velocity and is within REST of its target. The method snap jumps to the target and zeroes velocity.

The method integrate advances one step with a mass of one: acceleration is stiffness times the distance to target minus damping times velocity, then velocity is updated, then value from the new velocity. That order is semi-implicit Euler, which stays stable for stiff springs. The method json turns the value back into a JSON value: a colour becomes an rgba string built with format!, using a small closure to round and clamp each channel into a u8, while a scalar uses Number::from_f64, which returns an Option because NaN and infinity are not valid JSON numbers.

```mermaid
stateDiagram-v2
[*] --> Moving
Moving --> Moving : integrate
Moving --> Settled : below REST
Settled --> Moving : retarget
```

## Springs found in a scene
Lines: 81-144
A type alias VisitDrawables names a mutable reference to a trait object closure that itself takes a closure. A dyn trait object lets callers pass different closures through one function signature at the cost of dynamic dispatch. SpringField records one spring driven field: the drawable id, the JSON pointer, the target, a colour flag, stiffness and damping. DrawableSprings holds the fields and ids found in one top-level drawable, and its read function walks the tree with visit_tree, passing a closure that pushes into the struct, which it borrows mutably for the walk.

SpringParts is a cache keyed by the address of an Arc<Value>, which holds a Weak reference and an Arc to the parsed springs. The kept method looks up the pointer address, then checks that the Weak still upgrades to the very same Arc with ptr_eq, so a freed and reused address cannot give a stale answer. This shows how Weak, Arc and pointer identity combine to make a cache that does not keep its keys alive. The function spring_fields uses let else to return early when a drawable has no id, no spring or no numbers, and pushes one field for each animatable value.

```mermaid
classDiagram
SpringBank --> Channel : channels
SpringParts --> DrawableSprings : cached
DrawableSprings --> SpringField : fields
```

## Walking drawables
Lines: 146-279
SpringBank is declared with its channels, a HashMap keyed by an id and pointer pair, and a motion flag, and Default is implemented by hand to call new. The helper scene_root returns the props object when there is one. The functions for_each_drawable and visit_tree call each other to visit an item and then each child under the three child keys, and there are mutable versions, for_each_drawable_mut and visit_tree_mut, since a closure that edits needs a mutable reference. The pub(crate) functions visit_items and drawables expose these walks to the rest of the crate. The function has_live_material, and its twin for a split scene document, reads the material live and target live flags through live_material_in, using the bitwise or assignment on a bool.

The function animatable lists the numeric and colour fields of a drawable: the scalar pointers, up to four corner radii and eight material params, and either the color field of a text drawable or fill and stroke for others. Colours are parsed by parse_css_color, imported from the color module, and widened from f32 to f64.

## The bank: retarget, step and apply
Lines: 281-443
The impl for SpringBank holds the public API. The methods new, is_empty and clear are simple. The method set_motion snaps every channel to its target when motion is off. The method retarget collects fields from a new scene and calls retarget_fields, which builds a fresh channel map: a field that already had a channel of the same kind keeps its value and velocity and takes the new target and spring through struct update syntax with a clone of the old channel, while a new field starts at its target. The lifetime parameter on retarget_fields ties the borrowed fields to the iterator. The doc variants take a split scene, and retarget_doc_with reuses cached springs from SpringParts for drawables that did not change.

The method step returns false when the time step is not positive or every spring is settled, and otherwise advances in fixed substeps of at most STEP, snapping settled channels at the end. The method apply clones the scene and writes each channel's current value into it. It groups channels by id with the entry API, then walks the drawables with a closure that uses pointer_mut to get a mutable slot and replaces it.

```mermaid
sequenceDiagram
Host->>SpringBank: retarget scene
Host->>SpringBank: step dt
SpringBank->>Host: moved true
Host->>SpringBank: apply scene
SpringBank->>Host: shown scene
```

## Split scenes and use in the crate
Lines: 445-514
The methods apply_doc and apply_doc_with do the same for a split scene, a SceneDoc whose drawables are shared in Arc values. Only a drawable that a spring drives is cloned and written, and every other one is shared with Arc::clone, which copies just a reference count. A drawable is checked for driving either by the cached ids in SpringParts, which skips the walk, or by walking it with the driven closure. Children of the frame are handled separately, and a copy of the frame is made only when one of them is driven. The result is a new SceneDoc. The method settled uses all with a method path, Channel::settled, as the closure.

SceneDoc is defined elsewhere in the crate, in the scene_doc module, and the file does not show who calls the bank. The drawable walkers pub(crate) visit_tree, visit_items and drawables are for other modules of the crate.
