# Crest skins

A skin changes Now Playing and the accent colour, and from Crest 1.1.4 (format 2) also the background of every
screen and the dock. It sits on top of one of Crest's layouts (Deck, Stage, Full Bleed or Minimal), so
every control keeps working; a skin only changes how things look. Skins made for 1.1.3 and earlier (format 1) still work.

Get skins other people made in Settings → Skins → Get Skins, or share yours there (github.com/Jond-ie/crest-skins).

## The file

One file ending in `.crestskin`. It's JSON: colours, a layout and a corner radius, so a skin is always a small single
file you can AirDrop, share or put in Files. Open it in Crest (or Settings → Skins → Install from Files) to install it. A link like
`crest://skin?url=https://example.com/My%20Skin.crestskin` installs it from the web (Crest asks first).
Installing a skin with the same name again replaces it.

```json
{
  "format": 2,
  "name": "Sunset",
  "author": "your name",
  "description": "Warm orange on dark brown.",
  "base": "deck",
  "colors": {
    "accent": "#FF8A3D",
    "background": "#140B08",
    "plate": "#1E1210E6",
    "plateEdge": "#FFB07040",
    "keys": "#2A1A14",
    "keyIcons": "#FFB070",
    "lcd": "#FFB070",
    "page": "#120A07",
    "dock": "#2A160E80"
  },
  "cover": { "radius": 6 }
}
```

Everything except `name` is optional. Anything missing, empty or unreadable falls back to Crest's own look.

| Key | What it changes |
|---|---|
| `format` | `2` for the keys marked 1.1.4 below (`1` or none: a skin for 1.1.3 and earlier) |
| `description` | one line for the gallery (optional) |
| `base` | the layout: `deck` (the faceplate; `crest` in older skins), `stage`, `fullbleed` or `minimal` |
| `colors.accent` | buttons, chips, glows, the waveform, lit LEDs (also on other screens while the skin is on) |
| `colors.background` | the page behind the player (covers Crest's moving glow) |
| `colors.plate` / `plateEdge` | the faceplate under the controls, and its outline |
| `colors.keys` / `keyIcons` | the round transport keys and the symbols on them |
| `colors.lcd` | the dot-matrix song readout |
| `colors.page` | 1.1.4: the background of every screen (Home, Library, Settings…). Keep it dark: text is light |
| `colors.dock` | 1.1.4: a tint over the dock (mini player and tabs); use some transparency to keep the glass |
| `cover.radius` | the cover's corner radius, 0–60 |

Colours are `#RRGGBB` or `#RRGGBBAA` (the last pair is opacity).

## No pictures or fonts

Skins made for 1.1.3 and earlier could carry pictures and fonts. From 1.1.4, Crest ignores them: the `images` and `fonts` keys are
skipped without being read, and the rest of the skin works as before. A picture or font file can be crafted to attack
the code that reads it, and that code runs inside Crest, so a skin from a stranger could have been a way in. Colours
can't do that.

## Start from the template

Settings → Skins → Share Template gives you a file with every key filled in from your current look. Or use the
Skin Maker in your browser, with a live preview: jond-ie.github.io/crest-skins/make
