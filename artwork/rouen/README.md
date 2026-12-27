# Rouen skyline
Edit [Rouen.pcraft](Rouen.pcraft) in PhotoCraft. It contains both 1920 × 820 scenes and every sprite used on the website. [Rouen.psd](Rouen.psd) is a layered export for other editors.  
[Day](Exports/day.png) · [Dusk](Exports/dusk.png) · [Day sprites](Exports/day-sprites.png) · [Dusk sprites](Exports/dusk-sprites.png) · [Animation preview](Motion/Rouen.mp4)

## Edit the cat or a gull
1. In **Layer Comps**, select **Day** or **Dusk**.
2. Expand **Animation · Day** or **Animation · Dusk** in the Layers panel. Edit **Cat 01 · Rest** or **First gull 01 · Glide**, **Second gull 01 · Glide** or **Third gull 01 · Glide**. Each of these four layers supplies both the static scene and the first frame of its strip.
3. Switch to **Day · Sprites** or **Dusk · Sprites** to see those same layers laid out side by side. The twelve numbered comps for each theme show the poses in the scene. The website controls the timing and flight paths.
4. Save the document, then run `pnpm artwork:rouen` from the repository root.

## Rebuild the artwork
The export uses Node 26, ImageMagick 7 and PhotoCraft. Set `PHOTOCRAFT_CLI` to the executable if it lives outside `/Applications/PhotoCraft.app/Contents/MacOS/`. The normal website build uses the existing WebPs.  
`pnpm artwork:rouen` reads the saved master and checks both scenes, both sprite views and the [unlit Dusk view](Exports/dusk-windows-off.png) against PhotoCraft's renders. Once both palettes pass, it refreshes changed exports here and the six WebPs in [public/img/rouen](../../public/img/rouen/). The two `*-404.webp` scenes leave out the EDM115 group and the cat, keeping the rooftop, gulls and window lights.  
For a separate export, run `pnpm exec node artwork/rouen/export.ts /path/to/a/new/folder`. That folder will include the six website files in `Motion/WebP`.  
Keep the named layers and frame rectangles when repainting. Use hard pixel edges. For a solid recolor, load the layer's transparency as a selection before filling it. Filling the whole canvas can move a sprite when PhotoCraft applies the saved positions.

## Find an export
| Path | Contents |
| --- | --- |
| [Layers](Layers/) | One canvas-sized PNG per pixel layer. The four resting poses per theme live in [Layers/Animation](Layers/Animation/) |
| [Groups](Groups/) | Composites in drawing order. The **Pose 01** group combines the three gulls and the cat |
| [Layer order.json](Layer%20order.json) | The exact files to stack at (0, 0) in ascending order for each theme. The scene and frame entries share the same pose 01 file paths |
| [Motion/Frames](Motion/Frames/) | Individual frames, window lights and edge extensions with their transparent margins |
| [Motion/Day](Motion/Day/) and [Motion/Dusk](Motion/Dusk/) | Sprite strips, parallax planes and their coordinates in each 2112 × 2496 sheet |
| [Exports](Exports/) | Full-resolution scenes, both transparent sprite views and Dusk with the window lights off |
| [Swatches](Swatches/) | Adobe Swatch Exchange palettes for the scenes and additional motion colors |
