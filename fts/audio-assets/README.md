# Audio asset checklist

Use short, clean, loop-safe files. Keep sound effects mono and roughly 44.1 kHz; use Ogg Vorbis for music and WAV or Ogg for effects. Leave headroom so rapid mining sounds do not clip. The game loads file-backed effects when present and falls back to Web Audio synthesis for missing effects. Every pickaxe uses the shared `sfx/mine.wav` impact. Music files are listed for composition but are not yet connected to playback.

## Music

- `music/menu-theme.ogg` — 30–60 second seamless menu loop; sparse and welcoming.
- `music/world-ambience.ogg` — seamless low-key exploration loop; leave room for effects.
- `music/storm.ogg` — seamless storm layer or loop, subdued under wind and thunder.

## Player and interface effects

- `sfx/footstep-grass.wav` — soft, short steps; provide a few subtle variations.
- `sfx/jump.wav` — quick airy lift; play only when a jump actually starts.
- `sfx/chop-wood.wav` — dry axe bite with a little woody body.
- `sfx/ui-confirm.wav` — short menu/crafting confirmation.
- `sfx/ui-inventory.wav` — quiet inventory open/close ticks.
- `sfx/ui-error.wav` — restrained invalid-action cue.

## Mining impacts

Keep these especially short because held mining repeats rapidly. Provide light and heavy variations where practical.

- `sfx/mine.wav` — shared impact for every pickaxe.
- `sfx/mine-ore-break.wav` — optional deposit-exhausted cue.

## Machines and water

- `sfx/furnace-load.wav`
- `sfx/furnace-smelt-loop.ogg` — quiet, seamless furnace bed.
- `sfx/furnace-output.wav`
- `sfx/flattener-press.wav`
- `sfx/brass-kiln-smelt-loop.ogg` — low warm alloy-kiln bed.
- `sfx/machine-place.wav`
- `sfx/machine-pickup.wav`
- `sfx/channel-connect.wav`
- `sfx/chute-attach.wav`
- `sfx/water-flow-loop.ogg` — scale volume gently with channel flow; seamless loop.
- `sfx/accumulator-charge.wav`
- `sfx/voltite-power-on.wav`

## Weather

- `sfx/storm-warning.wav`
- `sfx/thunder.wav` — several non-identical takes help avoid repetition.
- `sfx/wind-loop.ogg` — seamless, low in the mix.

The corresponding visual checklist for missing sprites is maintained in `../ART-FILES.txt`.
