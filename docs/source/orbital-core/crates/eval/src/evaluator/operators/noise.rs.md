## What this file is for
Lines: 1-51
This file implements the coherent noise operators noise/perlin, noise/simplex and noise/fbm for game and procedural content code. The header says they are Perlin derived, pure, and return a number in the range minus one to one. The permutation table is copied verbatim from a frozen spec so the Rust and JavaScript implementations produce byte identical output.

PERM is a const array of 256 i64 values. Its type includes the length, so the compiler checks the table has exactly 256 entries. The helper p masks an index with 255 and looks it up, so any integer wraps into the table. The attribute inline on the small functions p, fade, lerp and grad2 asks the compiler to inline them. fade is the quintic smoothing curve. lerp is linear interpolation. grad2 picks a gradient direction from the low three bits of a hash: it chooses u and v from x and y and flips signs by testing single bits.

## The Perlin kernel
Lines: 52-81
perlin takes x, y and a seed. It floors the seed and the coordinates to integer cells, adds the seed to shift the table lookup, masks to 256, and keeps the fractional parts xf and yf. It computes smoothed weights with fade, hashes the four corners through two table lookups each, calculates the gradient contribution at each corner, and interpolates along x then y. Casting a float with floor then as i64 turns it into an integer cell index.

arg_number reads one argument as a number, forwarding the type error with the question mark. seed_arg returns a default of zero when the seed argument is absent. EvalResult2 is a local type alias for Result of f64 and OrbitalError. A type alias gives a shorter name to a longer type and does not create a new type.

```mermaid
flowchart LR
A[perlin] --> B[noise perlin]
A --> C[noise simplex]
A --> D[noise fbm]
```

## The three operators
Lines: 82-130
NoisePerlinOp requires two arguments and an optional seed, and returns the Perlin value. NoiseSimplexOp, despite its name, combines three Perlin samples at doubling frequencies with offsets and weights one, a half and a quarter, and divides by 1.75 to keep the range. NoiseFbmOp, fractional Brownian motion, clamps the octave count between one and eight, then loops that many times, adding a sample at doubled frequency and halved amplitude each time, and divides by the sum of the amplitudes. The loop ignores its counter with an underscore pattern. All three implement StrictOperator, whose apply receives already evaluated argument references.

## Tests and how the crate uses the file
Lines: 131-164
The test checks that the seed defaults to zero, that fewer than two arguments is an ArityMismatch error, that fbm works, and that null arguments are number type errors.

The operator kind enum in the sibling kind module lists these three structs, and the parent registry, defined elsewhere, maps the names to them. Because they use the same frozen table as the JavaScript evaluator, programs that use noise give the same result on every host.
