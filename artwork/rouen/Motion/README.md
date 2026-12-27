# Rouen in motion
Edit [Rouen.pcraft](../Rouen.pcraft) and run `pnpm artwork:rouen` from the repo root. See the [editing guide](../README.md) for the shared pose 01 layers and the export folders.  
For a quick check with ImageMagick 7, `pnpm exec node artwork/rouen/Motion/pack.ts` repacks the PNG strips into `Motion/WebP` without opening PhotoCraft. An optional output directory can follow the script name.

## Sprite layout
- **Cat** has twelve 72 × 88 poses. The first is also the resting cat in the poster. The next six uncurl the tail, and the last five turn the head and blink.
- **First gull**, **Second gull** and **Third gull** each have eight 40 × 32 poses. The posters show their first gliding poses.
- **Reflections** has eight 196 × 100 frames. Keep the four transparent pixels on either side of each frame to protect the trees at fractional zoom.
- **Sun** uses the same 128 × 121 silhouette in both themes. The Day poster has a smaller disc. The Dusk disc also supplies the animated Dusk sun.
- **Headphones** contains the illuminated earcup. It pulses every 375 ms in Day and 750 ms in Dusk.
- **Window masks** contains twenty separately editable lights for Dusk and is transparent in Day. **Dusk · Windows off** shows the glass underneath.
- **Right edge** supplies the extra 28 pixels of scenery that appear during parallax. The other depth planes come from the scene layers.

The [stylesheet](../../../app/assets/styles/_skyline.scss) controls the paths, timing, crop coordinates and depth offsets. [Skyline.vue](../../../app/components/home/Skyline.vue) handles the controls and pointer input.

## Recordings
[Rouen.mp4](Rouen.mp4) shows the skyline with sound. [Day](Sound/Day.mp3) and [Dusk](Sound/Dusk.mp3) are listening copies of the arrangements synthesized by [music.ts](../../../app/composables/soundscape/music.ts). The artwork exporter leaves these recordings alone.  
The [three meows](../../../public/audio/) are trimmed, filtered and level-matched excerpts of Food Time 4, 11 and 15 from [Micro Pack Cat Meows](https://cc0-sounds.exi.software/collection/micro%20pack%20-%20cat%20meows/), released under CC0.
