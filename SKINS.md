# Crest skins

A skin changes Now Playing and the accent colour, and from Crest 2.0 (format 2) also the background of every
screen, the dock and the app's font. It sits on top of one of Crest's layouts (Deck, Stage, Full Bleed or Minimal), so
every control keeps working; a skin only changes how things look. Skins made for 1.x (format 1) still work.

Get skins other people made in Settings → Skins → Get Skins, or share yours there (github.com/Jond-ie/crest-skins).

## The file

One file ending in `.crestskin`. It's JSON. Pictures and fonts go inside it as base64 text, so a skin is always a single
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
  "images": { "background": "", "plate": "", "play": "", "pause": "", "next": "", "previous": "" },
  "fonts": { "lcd": "", "title": "", "app": "" },
  "cover": { "radius": 6 }
}
```

Everything except `name` is optional. Anything missing, empty or unreadable falls back to Crest's own look.

| Key | What it changes |
|---|---|
| `format` | `2` for the keys marked 2.0 below (`1` or none: a 1.x skin) |
| `description` | one line for the gallery (optional) |
| `base` | the layout: `deck` (the faceplate; `crest` in 1.x skins), `stage`, `fullbleed` or `minimal` |
| `colors.accent` | buttons, chips, glows, the waveform, lit LEDs (also on other screens while the skin is on) |
| `colors.background` | the page behind the player (covers Crest's moving glow) |
| `colors.plate` / `plateEdge` | the faceplate under the controls, and its outline |
| `colors.keys` / `keyIcons` | the round transport keys and the symbols on them |
| `colors.lcd` | the dot-matrix song readout |
| `colors.page` | 2.0: the background of every screen (Home, Library, Settings…). Keep it dark: text is light |
| `colors.dock` | 2.0: a tint over the dock (mini player and tabs); use some transparency to keep the glass |
| `images.background` | a picture behind the player (fills the screen, cropped) |
| `images.plate` | a texture for the faceplate |
| `images.play` / `pause` / `next` / `previous` | your own key symbols (PNG with transparency works best, about 120 px) |
| `fonts.lcd` | the font of the song readout (TTF or OTF) |
| `fonts.title` | the song title on Now Playing |
| `fonts.app` | 2.0: titles and rows on every screen (it follows Text Size) |
| `cover.radius` | the cover's corner radius, 0–60 |

Colours are `#RRGGBB` or `#RRGGBBAA` (the last pair is opacity). Pictures can be PNG or JPEG, up to 4096 px a side;
the whole file can be up to 15 MB. Make base64 with `base64 -i picture.png` on a Mac.

Only use pictures and fonts you're allowed to share.

## Start from the template

Settings → Skins → Share Template gives you a file with every key filled in from your current look.
