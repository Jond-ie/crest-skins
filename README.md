# Crest skins

Skins for [Crest](https://github.com/Jond-ie/crest), the offline music player for iPhone. Every skin here was looked
at before it was added. Crest lists them in **Settings → Skins → Get Skins**.

A skin is one `.crestskin` file: JSON with colours, a layout and a corner radius. It only changes how Crest looks; no
code runs from a skin, and skins carry no pictures or fonts. [SKINS.md](SKINS.md) describes the format and why.

## Install a skin

- In Crest: Settings → Skins → Get Skins, then Get.
- Or download a `.crestskin` file from `skins/` and open it in Crest (Files, Safari or AirDrop).

## Share your skin

1. Make it in the [Skin Maker](https://jond-ie.github.io/crest-skins/make/): colours and layout with a
   live preview, all in your browser. Or, in Crest, Settings → Skins → Share Template gives you a file with your
   current look to edit in any text editor. Open the file in Crest to try it.
2. Send it, either way:
   - **Issue:** open a [Submit a skin](../../issues/new?template=submit-skin.yml) issue and attach the file
     (zip it first; GitHub doesn't take `.crestskin` attachments).
   - **Pull request:** add `skins/<id>/<Name>.crestskin` (id: lowercase letters, digits and dashes), and
     nothing else in the folder. Run `python3 tools/build_index.py --check`.
3. It's checked by hand (does it work on every layout, is the text readable) and then added. Updates work the same way; keep the same name.

### Rules

- Colours, layout and corners only: skins with pictures or fonts are turned down (Crest doesn't load them).
- Nothing offensive, and nothing that pretends to be another app or company.
- `author` is shown in Crest: use a handle, not your real name or contact details.
- By sending a skin you agree to it being shared here and in Crest. You keep the rights to it.

## For maintainers

`python3 tools/build_index.py` checks every skin and writes `index.json`, which GitHub Pages serves at
`https://jond-ie.github.io/crest-skins/index.json`. Crest checks each download against the SHA-256 in it.
