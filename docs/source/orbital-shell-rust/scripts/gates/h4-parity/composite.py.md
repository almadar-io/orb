## What the script is for
Lines: 1-16
composite.py takes two screenshots of the same behavior, one from the web renderer and one from the desktop renderer, and writes a single labelled image with the two side by side. It also computes a mean pixel difference between them. The docstring states the arguments: the web png, the desktop png and the output png. It is part of the h4 parity gate and its printed line is what compare.py and summary.py later read.

The imports are os and sys from the standard library and four names from Pillow: Image, ImageChops, ImageDraw and ImageStat. The three command line values are unpacked into web, desk and out. W and H are the fixed size 1280 by 900, the same size cdp_shot.mjs captures at, so the two sides can be compared pixel for pixel.

The load function opens an image, converts it to RGB so that all images have three channels, and resizes it to the fixed size. If the file does not exist it builds a magenta placeholder and draws the words MISSING and the file name on it, so a failed capture still produces a visible composite instead of an exception. A function that returns a usable fallback is a simple way to keep a batch run going.

```mermaid
flowchart LR
A[web png] --> C[load]
B[desktop png] --> C
C --> D[resized images]
```

## Building the composite and the delta
Lines: 17-29
The script loads both images, then makes a dark gray canvas a little wider than two images, with room for a ten pixel gap and a thirty pixel label strip. It pastes the web image at the left and the desktop image to the right of the gap, both below the strip.

An ImageDraw object writes three labels: WEB above the left side, DESKTOP above the right side, and in yellow the mean delta, centered between them. The delta is computed with ImageChops.difference, which gives a per pixel absolute difference image, then ImageStat.Stat gives the mean per channel. The script sums the three channel means and divides by three, a single number from zero to two hundred fifty five that grows as the two renderings differ. Zero means identical.

The canvas is then halved in each dimension with integer division and resize so that the file stays small, and saved to the output path. The last line prints the base name of the output and the delta with one decimal, in the form name delta=value. That exact shape is what the regular expressions in compare.py and summary.py match, so the format of this print is a contract between the files of the gate.

The script has no functions beyond load and no error handling beyond the missing file case; any other failure, such as an unreadable image, raises and shows up as a failed step in the shell driver.

```mermaid
sequenceDiagram
participant S as composite
participant P as Pillow
S->>P: load web and desktop
S->>P: difference of images
P-->>S: mean per channel
S->>P: paste labels and save
S-->>S: print delta line
```
