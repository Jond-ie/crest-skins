# Crest skins

Skins for [Crest](https://github.com/Jond-ie/crest), the offline music player for iPhone. Every skin here was looked
at before it was added. Crest lists them in **Settings → Skins → Get Skins**.

A skin is one `.crestskin` file: JSON with colours, and pictures and fonts inside it. It only changes how Crest looks;
no code runs from a skin. The format is described in [SKINS.md](SKINS.md).

## Install a skin

- In Crest: Settings → Skins → Get Skins, then Get.
- Or download a `.crestskin` file from `skins/` and open it in Crest (Files, Safari or AirDrop).

## Share your skin

1. Make it: in Crest, Settings → Skins → Share Template gives you a file with your current look. Edit it in any
   text editor and open it in Crest to try it.
2. Send it, either way:
   - **Issue:** open a [Submit a skin](../../issues/new?template=submit-skin.yml) issue and attach the file
     (zip it first; GitHub doesn't take `.crestskin` attachments).
   - **Pull request:** add `skins/<id>/<Name>.crestskin` (id: lowercase letters, digits and dashes), and
     optionally `preview.png` (portrait, about 300 × 400 px, up to 500 KB). Run `python3 tools/build_index.py --check`.
3. It's checked by hand (does it work on every layout, is the text readable, are the pictures and fonts yours to
   share) and then added. Updates work the same way; keep the same name.

### Rules

- Only pictures and fonts you made or are allowed to share. No logos or artwork you don't have rights to.
- Nothing offensive, and nothing that pretends to be another app or company.
- `author` is shown in Crest: use a handle, not your real name or contact details.
- By sending a skin you agree to it being shared here and in Crest. You keep the rights to it.

## For maintainers

`python3 tools/build_index.py` checks every skin and writes `index.json`, which GitHub Pages serves at
`https://jond-ie.github.io/crest-skins/index.json`. Crest checks each download against the SHA-256 in it.
