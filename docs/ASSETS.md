# Asset record

[Project](../README.md) · [World engine](WORLD_ENGINE.md)

Where every new picture and film comes from.

| Kind | Meaning | Files |
|---|---|---|
| **Computed render** | Blender Cycles renders of geometry from the world engine and genomes. A light grade changes tone only ([finish.py](../blender/finish.py)). | [`media/renders`](../media/renders); `eden-flight`, `abyss-flight`, `exogenesis-flight`, `lineage`, `reveal` and `turntable` in [`media/cinematic`](../media/cinematic). The flights were rendered at 8 to 12 frames a second and interpolated to 30. |
| **Live capture** | Frames of the observatory page while the simulation runs | `world-formation`, `hunt`, `observatory`, `eden-live`, `abyss-live`, `exogenesis-live` in [`media/cinematic`](../media/cinematic) |
| **Interface capture** | Screenshots of Blender 4.0.2 with a project scene open ([desk.py](../blender/desk.py)) | [`media/production`](../media/production) |
| **Generated motion** | A video model (MAGI-2 through Higgsfield) animated one of our renders. The first frame is ours; the movement is artistic and is not simulation output. | `eden-motion`, `abyss-motion`, `exogenesis-motion` in [`media/cinematic`](../media/cinematic) |
| **Generated art** | Chapter banners from before this edition | [`media/art`](../media/art) |

## Composition in the renders

The terrain, water, vents, arches, plant density and bodies are computed. Where the camera stands, which organisms appear in the shot, how a school is arranged, the light, the fog and the ringed planet are directed by hand in [`worlds.py`](../blender/worlds.py). The herds and schools show the ten reference organisms, not an evolved population. For evolved animals, see the live captures and the lineage strip.

## The film

[`worlds.mp4`](../media/cinematic/worlds.mp4) runs 42 seconds. [`worlds-film.py`](../atlas/worlds-film.py) holds the edit.

| Time | Shot | Kind |
|---|---|---|
| 0:00 | Title | type |
| 0:02 | Eden forms: land, erosion, rivers, plants, animals | live capture |
| 0:08 | Eden, grazers at the river | generated motion from our render |
| 0:12 | Abyss, a hunter and a school | generated motion from our render |
| 0:16 | Abyss, evolved population | live capture |
| 0:18 | A kill at tick 6,046 | live capture |
| 0:21 | Exogenesis, evolved population | live capture |
| 0:24 | Exogenesis, gliders at the arch | generated motion from our render |
| 0:30 | Thirty-eight generations of one lineage | computed render |
| 0:34 | The skin of Ferox and the skeleton inside, one camera | computed render |
| 0:36 | The observatory | live capture |
| 0:39 | Title | type |

In the lineage shot, frames between two ancestors interpolate their genomes. The music is the score made for the first trailer.
