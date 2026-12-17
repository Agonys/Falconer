# Lighting

Below ground and in caves the game covers the map with a dark layer and paints light onto it
(around the character, equipment, creatures, lit items, spell effects). The setting turns all of
it off with the game's own switch, not by skipping its methods:

- The scene reads `devVisualFeatures.lighting` on every frame. When it's false, it hides the
  dark layer and still drops the spell lights that ended. Skipping its lighting method instead
  would leave the last dark layer on screen and let spell lights pile up.
- `devVisualFeatures` is a frozen object the game only replaces in its developer mode. We give
  the scene a copy with `lighting: false`, and put the game's own object back when the setting is
  on again; both are kept per scene, so a new scene starts from what the game gave it.
- Off also saves work: the dark layer is redrawn on every frame a light changes.
