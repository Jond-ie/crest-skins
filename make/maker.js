// Crest Skin Maker. Builds a .crestskin (format 2, see ../SKINS.md) in the browser: nothing is uploaded.
// The draft is kept in this browser (localStorage) so a reload doesn't lose it.
// Colours, layout and corners only: Crest doesn't load pictures or fonts from skins (a crafted file could attack the
// system's image and font code), so opening an older skin that has them simply leaves them out.
"use strict";
const { parseHex, css, esc, DEFAULTS } = CrestPreview;

const MAX_BYTES = 15 * 1024 * 1024;
const COLORS = {
  player: [
    ["accent", "Accent", "buttons, chips, glows, the waveform", false],
    ["background", "Background", "behind the player", false],
    ["plate", "Plate", "the panel under the controls", true],
    ["plateEdge", "Plate edge", "its outline", true],
    ["keys", "Keys", "the round play / skip keys", false],
    ["keyIcons", "Key symbols", "the symbols on them", false],
    ["lcd", "Readout", "the dot-matrix song text", false],
  ],
  app: [
    ["page", "Pages", "behind Home, Library, Settings… keep it dark", false],
    ["dock", "Dock", "a tint over the bottom bar", true],
  ],
};
const LAYOUTS = [["deck", "Deck"], ["stage", "Stage"], ["fullbleed", "Full Bleed"], ["minimal", "Minimal"]];
const PRESETS = {
  "Crest": { base: "deck", colors: {} },
  "Sunset": { base: "deck", colors: { accent: "#FF8A3D", background: "#140B08", plate: "#1E1210E6", plateEdge: "#FFB07040", keys: "#2A1A14", keyIcons: "#FFB070", lcd: "#FFB070", page: "#120A07", dock: "#2A160E80" }, cover: { radius: 6 } },
  "Midnight": { base: "stage", colors: { accent: "#6FA8FF", background: "#070B14", plate: "#0E1424E6", plateEdge: "#6FA8FF33", keys: "#1A2438", keyIcons: "#BFD6FF", lcd: "#8CC0FF", page: "#060A12", dock: "#0E1A3380" }, cover: { radius: 14 } },
  "Moss": { base: "deck", colors: { accent: "#7FCB7A", background: "#08100A", plate: "#101A12E6", plateEdge: "#7FCB7A33", keys: "#C9D6C4", keyIcons: "#18261A", lcd: "#9BE39A", page: "#070D08", dock: "#12241480" }, cover: { radius: 0 } },
  "Mono": { base: "fullbleed", colors: { accent: "#FFFFFF", background: "#000000", plate: "#0A0A0AE6", plateEdge: "#FFFFFF22", keys: "#F2F2F2", keyIcons: "#000000", lcd: "#FFFFFF", page: "#000000", dock: "#00000099" } },
};

const $ = (s, el = document) => el.querySelector(s);
let skin = blank();
let screen = "player";

function blank() { return { format: 2, name: "", author: "", description: "", base: "deck", colors: {}, cover: {} }; }

// ── colours ────────────────────────────────────────────────────────────────────
function withAlpha(rgb, a) { return (rgb + (a >= 0.999 ? "" : Math.round(a * 255).toString(16).padStart(2, "0"))).toUpperCase(); }
function color(k) { return skin.colors[k] || (k === "lcd" ? color("accent") : DEFAULTS[k]); }

function render() {
  $("#phone").innerHTML = CrestPreview.phone(skin, screen);
  check();
}

// ── the form ───────────────────────────────────────────────────────────────────
function buildForm() {
  $("#presets").innerHTML = Object.keys(PRESETS).map(n => `<button type="button" data-preset="${n}">${n}</button>`).join("");
  $("#layouts").innerHTML = LAYOUTS.map(([id, t]) => `<button type="button" role="radio" data-layout="${id}">${t}</button>`).join("");
  for (const group of ["player", "app"]) {
    $(`#colors-${group}`).innerHTML = COLORS[group].map(([k, name, what, alpha]) => `
      <div class="color" data-color="${k}">
        <input type="color" aria-label="${name} colour">
        <span class="name">${name}</span>
        <span class="what">${what}</span>
        <span class="row2">${alpha ? `<input class="alpha" type="range" min="0" max="100" aria-label="${name} opacity" title="Opacity">` : ""}<button type="button" class="clear" title="Use Crest's own">reset</button></span>
      </div>`).join("");
  }
}

function fill() { // state → form
  for (const k of ["name", "author", "description"]) $("#" + k).value = skin[k] || "";
  document.querySelectorAll("[data-layout]").forEach(b => b.setAttribute("aria-checked", b.dataset.layout === skin.base));
  document.querySelectorAll("[data-color]").forEach(el => {
    const k = el.dataset.color, p = parseHex(skin.colors[k]) || parseHex(color(k)) || { rgb: "#000000", a: 0 };
    el.querySelector("input[type=color]").value = p.rgb;
    const a = el.querySelector(".alpha"); if (a) a.value = Math.round(p.a * 100);
    el.classList.toggle("unset", !skin.colors[k]);
  });
  $("#radius").value = skin.cover.radius ?? 18;
  $("#radius-out").textContent = `${$("#radius").value} pt`;
}

function load(json) { // a .crestskin (any format) → state
  const s = blank();
  s.name = String(json.name || "").slice(0, 40);
  s.author = String(json.author || "").slice(0, 40);
  s.description = String(json.description || "").slice(0, 140);
  s.base = { crest: "deck" }[json.base] || (LAYOUTS.some(l => l[0] === json.base) ? json.base : "deck");
  for (const [k, v] of Object.entries(json.colors || {})) if (parseHex(v)) s.colors[k] = v.startsWith("#") ? v.toUpperCase() : "#" + v.toUpperCase();
  if (json.cover && typeof json.cover.radius === "number") s.cover.radius = Math.max(0, Math.min(60, json.cover.radius));
  skin = s;
  fill(); render(); save();
}

function out() { // state → the file's JSON (only what's set)
  const j = { format: 2, name: skin.name.trim(), author: skin.author.trim() };
  if (skin.description.trim()) j.description = skin.description.trim();
  j.base = skin.base;
  if (Object.keys(skin.colors).length) j.colors = { ...skin.colors };
  if (skin.cover.radius !== undefined) j.cover = { radius: skin.cover.radius };
  return JSON.stringify(j, null, 2) + "\n";
}

// ── checks (the same rules as the gallery's tools/build_index.py) ──────────────
function check() {
  const p = [];
  if (!skin.name.trim()) p.push("Give it a name.");
  if (!skin.author.trim()) p.push("Add an author (a handle is fine) to share it in the gallery.");
  if (skin.colors.page) { const c = parseHex(skin.colors.page), n = parseInt(c.rgb.slice(1), 16); if (((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) > 110) p.push("Pages is light: Crest's text is light, so it would be hard to read. Pick a darker colour."); }
  $("#problems").innerHTML = p.map(t => `<li>${esc(t)}</li>`).join("");
  $("#download").disabled = !skin.name.trim();
  const q = new URLSearchParams({ template: "submit-skin.yml", title: `[Skin] ${skin.name.trim()}`, name: skin.name.trim(), author: skin.author.trim() });
  $("#submit").href = `https://github.com/Jond-ie/crest-skins/issues/new?${q}`;
}

// ── files ──────────────────────────────────────────────────────────────────────
function download(name, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function fileName() { return (skin.name.trim() || "My Skin").replace(/[\/:\\]/g, "-"); }

// a .zip with one stored (uncompressed) file: GitHub issues take .zip attachments, not .crestskin
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function zip(name, data) {
  let crc = 0xFFFFFFFF; for (const b of data) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8); crc = (crc ^ 0xFFFFFFFF) >>> 0;
  const fn = new TextEncoder().encode(name), n = data.length;
  const local = new DataView(new ArrayBuffer(30)), central = new DataView(new ArrayBuffer(46)), end = new DataView(new ArrayBuffer(22));
  local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
  local.setUint32(14, crc, true); local.setUint32(18, n, true); local.setUint32(22, n, true); local.setUint16(26, fn.length, true);
  central.setUint32(0, 0x02014b50, true); central.setUint16(4, 20, true); central.setUint16(6, 20, true); central.setUint16(8, 0x0800, true);
  central.setUint32(16, crc, true); central.setUint32(20, n, true); central.setUint32(24, n, true); central.setUint16(28, fn.length, true);
  const cdOffset = 30 + fn.length + n;
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, 1, true); end.setUint16(10, 1, true);
  end.setUint32(12, 46 + fn.length, true); end.setUint32(16, cdOffset, true);
  return new Blob([local, fn, data, central, fn, end], { type: "application/zip" });
}

// ── keeping the draft ──────────────────────────────────────────────────────────
function save() { try { localStorage.setItem("crest-skin-draft", JSON.stringify(skin)); } catch (e) { /* too big for storage: fine, the page still works */ } }
function restore() { try { const s = JSON.parse(localStorage.getItem("crest-skin-draft")); if (s && s.format) return load(s); } catch (e) {} load(PRESETS.Crest); }

// ── events ─────────────────────────────────────────────────────────────────────
function wire() {
  const form = $("#form");
  form.addEventListener("submit", e => e.preventDefault());
  for (const k of ["name", "author", "description"]) $("#" + k).addEventListener("input", e => { skin[k] = e.target.value; render(); save(); });
  $("#presets").addEventListener("click", e => {
    const n = e.target.dataset.preset; if (!n) return;
    const keep = { name: skin.name, author: skin.author, description: skin.description };
    load({ ...PRESETS[n], name: n === "Crest" ? keep.name : (keep.name || `${n} (mine)`), author: keep.author, description: keep.description });
  });
  $("#layouts").addEventListener("click", e => { const l = e.target.dataset.layout; if (!l) return; skin.base = l; fill(); render(); save(); });
  document.querySelectorAll("[data-color]").forEach(el => {
    const k = el.dataset.color, pick = el.querySelector("input[type=color]"), a = el.querySelector(".alpha");
    const set = () => { skin.colors[k] = withAlpha(pick.value, a ? a.value / 100 : 1); el.classList.remove("unset"); render(); save(); };
    pick.addEventListener("input", set); if (a) a.addEventListener("input", set);
    el.querySelector(".clear").addEventListener("click", () => { delete skin.colors[k]; fill(); render(); save(); });
  });
  $("#radius").addEventListener("input", e => { skin.cover.radius = +e.target.value; $("#radius-out").textContent = `${e.target.value} pt`; render(); save(); });
  $("#open").addEventListener("change", async e => {
    const file = e.target.files[0]; e.target.value = ""; if (!file) return;
    if (file.size > MAX_BYTES) return alert("This skin is larger than 15 MB.");
    try { load(JSON.parse(await file.text())); } catch (err) { alert("This isn't a Crest skin (it isn't readable JSON)."); }
  });
  $("#download").addEventListener("click", () => download(`${fileName()}.crestskin`, new Blob([out()], { type: "application/json" })));
  $("#zip").addEventListener("click", () => {
    if (!skin.name.trim()) return alert("Give it a name first.");
    download(`${fileName()}.zip`, zip(`${fileName()}.crestskin`, new TextEncoder().encode(out())));
  });
  $("#reset").addEventListener("click", () => { if (confirm("Start over? This clears the skin you're making.")) { localStorage.removeItem("crest-skin-draft"); load(PRESETS.Crest); } });
  document.querySelectorAll(".preview-tabs button").forEach(b => b.addEventListener("click", () => {
    screen = b.dataset.screen;
    document.querySelectorAll(".preview-tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
    render();
  }));
}

buildForm();
wire();
restore();
