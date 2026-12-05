<!-- Generated from the Orb site docs (/docs/reference/operators/spatial) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Geometry, vectors and grids

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `geo/`, `grid/`, `vec/`.

<a id="geo"></a>

## geo/

### `geo/aabb-overlap`

Axis-aligned bounding box overlap test

```clojure
(geo/aabb-overlap a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `object` | First bounding box |
| `b` | `object` | Second bounding box |

Returns: `boolean`

**Example**

```clojure
(geo/aabb-overlap {"x":0,"y":0,"w":10,"h":10} {"x":5,"y":5,"w":10,"h":10}) // => true
```

### `geo/circle-overlap`

Circle overlap test: distance(centers) <= a.r+b.r

```clojure
(geo/circle-overlap a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `object` | First circle |
| `b` | `object` | Second circle |

Returns: `boolean`

**Example**

```clojure
(geo/circle-overlap {"x":0,"y":0,"r":3} {"x":4,"y":0,"r":2}) // => true
```

### `geo/point-in-circle`

Point containment in circle (inclusive)

```clojure
(geo/point-in-circle point circle)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `point` | `object` | Point coordinates |
| `circle` | `object` | Circle (center and radius) |

Returns: `boolean`

**Example**

```clojure
(geo/point-in-circle {"x":1,"y":1} {"x":0,"y":0,"r":2}) // => true
```

### `geo/point-in-rect`

Point containment in rect (inclusive bounds)

```clojure
(geo/point-in-rect point rect)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `point` | `object` | Point coordinates |
| `rect` | `object` | Rectangle bounds |

Returns: `boolean`

**Example**

```clojure
(geo/point-in-rect {"x":5,"y":5} {"x":0,"y":0,"w":10,"h":10}) // => true
```

### `geo/rect-circle-overlap`

Rect-circle overlap via closest point on rect to circle center

```clojure
(geo/rect-circle-overlap rect circle)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `rect` | `object` | Rectangle bounds |
| `circle` | `object` | Circle (center and radius) |

Returns: `boolean`

**Example**

```clojure
(geo/rect-circle-overlap {"x":0,"y":0,"w":10,"h":10} {"x":12,"y":5,"r":3}) // => true
```

### `geo/reflect`

Reflect vector v across normal n (assumed normalized)

```clojure
(geo/reflect v n)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `object` | Vector to reflect |
| `n` | `object` | Surface normal |

Returns: `vector`

**Example**

```clojure
(geo/reflect {"x":1,"y":-1} {"x":0,"y":1})
```

### `geo/segment-intersect`

Intersection point of two segments, or null when parallel/none

```clojure
(geo/segment-intersect seg1 seg2)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `seg1` | `array` | First segment endpoints |
| `seg2` | `array` | Second segment endpoints |

Returns: `point | null`

**Example**

```clojure
(geo/segment-intersect {"x1":0,"y1":0,"x2":4,"y2":4} {"x1":0,"y1":4,"x2":4,"y2":0})
```

<a id="grid"></a>

## grid/

### `grid/cells-in-radius`

All cells within Euclidean radius r (row-major order)

```clojure
(grid/cells-in-radius center radius)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `center` | `object` | Center cell |
| `radius` | `number` | Euclidean radius |

Returns: `array`

**Example**

```clojure
(grid/cells-in-radius {"x":0,"y":0} 1)
```

### `grid/distance`

Chebyshev distance max(|dx|,|dy|)

```clojure
(grid/distance a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `object` | First cell |
| `b` | `object` | Second cell |

Returns: `number`

**Example**

```clojure
(grid/distance {"x":0,"y":0} {"x":3,"y":2}) // => 3
```

### `grid/from-world`

World point to grid cell (floor)

```clojure
(grid/from-world point cellSize)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `point` | `object` | World coordinates |
| `cellSize` | `number` | Cell size in world units |

Returns: `cell`

**Example**

```clojure
(grid/from-world {"x":80,"y":112} 32)
```

### `grid/in-bounds`

Whether cell lies within a w×h grid

```clojure
(grid/in-bounds cell width height)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `cell` | `object` | Cell to check |
| `width` | `number` | Grid width |
| `height` | `number` | Grid height |

Returns: `boolean`

**Example**

```clojure
(grid/in-bounds {"x":2,"y":3} 5 5) // => true
```

### `grid/iso-to-screen`

Isometric cell to screen point

```clojure
(grid/iso-to-screen cell tileW tileH)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `cell` | `object` | Isometric cell |
| `tileW` | `number` | Tile width |
| `tileH` | `number` | Tile height |

Returns: `point`

**Example**

```clojure
(grid/iso-to-screen {"x":1,"y":0} 64 32)
```

### `grid/line`

Bresenham line cells from a to b, inclusive, in step order

```clojure
(grid/line a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `object` | Starting cell |
| `b` | `object` | Ending cell |

Returns: `array`

**Example**

```clojure
(grid/line {"x":0,"y":0} {"x":2,"y":2})
```

### `grid/manhattan-distance`

Manhattan distance |dx|+|dy|

```clojure
(grid/manhattan-distance p1 p2)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `p1` | `object` | First point |
| `p2` | `object` | Second point |

Returns: `number`

**Example**

```clojure
(grid/manhattan-distance {"x":0,"y":0} {"x":3,"y":2}) // => 5
```

### `grid/neighbors`

Adjacent cells in order N,E,S,W (+NE,SE,SW,NW if diagonal)

```clojure
(grid/neighbors cell)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `cell` | `object` | Grid cell coordinates |

Returns: `array`

**Example**

```clojure
(grid/neighbors {"x":1,"y":1})
```

### `grid/screen-to-iso`

Screen point to isometric cell coordinates

```clojure
(grid/screen-to-iso x y z)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `x` | `number` | Screen x coordinate |
| `y` | `number` | Screen y coordinate |
| `z` | `number` | Scale or depth |

Returns: `point`

**Example**

```clojure
(grid/screen-to-iso 640 360 1)
```

### `grid/to-world`

Cell to world-space center point

```clojure
(grid/to-world x y)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `x` | `number` | Cell x coordinate |
| `y` | `number` | Cell y coordinate |

Returns: `point`

**Example**

```clojure
(grid/to-world 10 15) // => 150
```

<a id="vec"></a>

## vec/

### `vec/add`

Componentwise vector addition a+b

```clojure
(vec/add a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | First vector |
| `b` | `vector` | Second vector |

Returns: `vector`

**Example**

```clojure
(vec/add [1 2 3] [4 5 6]) // => [5 7 9]
```

### `vec/angle`

Heading atan2(y,x) (1 arg) or angle between two vectors (2 args), radians

```clojure
(vec/angle v other)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector or heading |
| `other` | `vector` | Other vector (variadic) |

Returns: `number`

**Example**

```clojure
(vec/angle [1 1]) // => 0.785
```

### `vec/clamp-length`

Clamp magnitude to max (preserves direction)

```clojure
(vec/clamp-length v max_length)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector to clamp |
| `max_length` | `number` | Maximum magnitude |

Returns: `vector`

**Example**

```clojure
(vec/clamp-length [10 10] 12) // => [8.485 8.485]
```

### `vec/cross`

3D cross product → vector; 2D → scalar ax·by-ay·bx

```clojure
(vec/cross a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | First vector |
| `b` | `vector` | Second vector |

Returns: `vector | number`

**Example**

```clojure
(vec/cross [1 0 0] [0 1 0]) // => [0 0 1]
```

### `vec/distance`

Euclidean distance length(sub(a,b))

```clojure
(vec/distance a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | First point |
| `b` | `vector` | Second point |

Returns: `number`

**Example**

```clojure
(vec/distance [0 0] [3 4]) // => 5
```

### `vec/distance-sq`

Squared distance length-sq(sub(a,b))

```clojure
(vec/distance-sq a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | First point |
| `b` | `vector` | Second point |

Returns: `number`

**Example**

```clojure
(vec/distance-sq [0 0] [3 4]) // => 25
```

### `vec/dot`

Dot product ax·bx+ay·by(+az·bz)

```clojure
(vec/dot a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | First vector |
| `b` | `vector` | Second vector |

Returns: `number`

**Example**

```clojure
(vec/dot [1 2 3] [4 5 6]) // => 32
```

### `vec/length`

Vector magnitude sqrt(dot(a,a))

```clojure
(vec/length v)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector |

Returns: `number`

**Example**

```clojure
(vec/length [3 4]) // => 5
```

### `vec/length-sq`

Squared magnitude dot(a,a)

```clojure
(vec/length-sq v)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector |

Returns: `number`

**Example**

```clojure
(vec/length-sq [3 4]) // => 25
```

### `vec/lerp`

Componentwise linear interpolation a+(b-a)*t

```clojure
(vec/lerp a b t)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | Start vector |
| `b` | `vector` | End vector |
| `t` | `number` | Interpolation factor |

Returns: `vector`

**Example**

```clojure
(vec/lerp [0 0] [10 10] 0.5) // => [5 5]
```

### `vec/normalize`

Unit vector a/len; zero-length → zero vector (same dim)

```clojure
(vec/normalize v)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector to normalize |

Returns: `vector`

**Example**

```clojure
(vec/normalize [3 4]) // => [0.6 0.8]
```

### `vec/rotate`

2D rotate by rad (z preserved): x'=x·cos-y·sin, y'=x·sin+y·cos

```clojure
(vec/rotate v rad)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector to rotate |
| `rad` | `number` | Rotation in radians |

Returns: `vector`

**Example**

```clojure
(vec/rotate [1 0] 1.57) // => [0 1]
```

### `vec/scale`

Componentwise scalar multiply a*k

```clojure
(vec/scale v k)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `v` | `vector` | Vector to scale |
| `k` | `number` | Scale factor |

Returns: `vector`

**Example**

```clojure
(vec/scale [1 2 3] 2) // => [2 4 6]
```

### `vec/sub`

Componentwise vector subtraction a-b

```clojure
(vec/sub a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `vector` | First vector |
| `b` | `vector` | Second vector |

Returns: `vector`

**Example**

```clojure
(vec/sub [5 7 9] [1 2 3]) // => [4 5 6]
```

---

← [Randomness](../../reference/operators/random.md) · [Machine learning](../../reference/operators/ml.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/spatial)
