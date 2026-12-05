# Demo photo credits

Photos 1-3 are freely licensed and used unmodified. Photo 4 is a real photo taken by a LemonAid team member (no EXIF or location data).

| File | What it shows | Credit | License |
|---|---|---|---|
| `1-ceiling-mold.jpg` (hero) | Mold and water damage across a ceiling | "Mold on Ceiling on House on Dublin Street New Orleans after Katrina" by Infrogmation, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mold_on_Ceiling_on_House_on_Dublin_Street_New_Orleans_after_Katrina.jpg) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `2-shower-mold.jpg` | Black mold on a bathroom ceiling | "Moldy Shower - Black Mold Growth in Bathroom" by Tony Webster, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Moldy_Shower_-_Black_Mold_Growth_in_Bathroom_(46195388355).jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| `4-cold-thermostat.jpg` | Thermostat reading 65°F at 8:54 AM | LemonAid team | Ours |
| `3-mouse-droppings.jpg` | Mouse droppings along a wall | "House Mouse Droppings" by The NYSIPM Image Gallery (New York State Integrated Pest Management), [Flickr](https://www.flickr.com/photos/99758165@N06/10069590893) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

## Tested results (gemini-3.5-flash-lite via /api/analyze-photo)

| File | Spanish | English |
|---|---|---|
| 1-ceiling-mold | mold_leak, high, 0.99 | mold_leak, high, 0.99 |
| 2-shower-mold | mold_leak, high, 0.95 | (not run) |
| 4-cold-thermostat | heat_hot_water, high, 0.99: "Thermostat shows 65°F at 8:54 AM, below the 68°F daytime minimum" | same |
| 3-mouse-droppings | pests, high, 0.95 | pests, high, 0.95 + lead_paint, medium, 0.90 |

The model is not fully deterministic: the same photo can return one extra or one fewer issue between runs.

## Demo-day steps

1. Upload these files through the real Report page on the demo laptop, in the demo language, **once before the pitch**. That saves each result to `data/demo-cache/` as the fallback if the live call fails. (The page resizes photos in the browser, so only an upload through the page matches the cache.)
2. On stage, upload `1-ceiling-mold.jpg`.
