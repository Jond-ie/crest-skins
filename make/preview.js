// Crest's Now Playing and Library, drawn from a skin's colours. Shared by the gallery and the Skin Maker so both show
// the same thing. A close look, not a screenshot: Crest draws the real one.
"use strict";
const CrestPreview = (() => {
  const DEFAULTS = { // Crest's own look, for anything a skin leaves out
    accent: "#F97316", background: "#0B0C0F", plate: "#121317E6", plateEdge: "#FFFFFF1A",
    keys: "#C9CDD2", keyIcons: "#1F1F1F", lcd: "", page: "#090A0C", dock: "",
  };
  const HEX = /^#?([0-9a-f]{6}|[0-9a-f]{8})$/i;
  function parseHex(v) { // → {rgb: "#rrggbb", a: 0…1} or null
    if (!v || !HEX.test(v)) return null;
    const h = v.replace("#", "");
    return { rgb: "#" + h.slice(0, 6).toLowerCase(), a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
  }
  function css(v) { const p = parseHex(v); if (!p) return "transparent"; const n = parseInt(p.rgb.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${p.a.toFixed(3)})`; }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /// the phone's insides for one skin: screen "player" or "library"
  function phone(skin, screen = "player") {
    skin = { base: "deck", colors: {}, cover: {}, ...skin };
    skin.colors = skin.colors || {}; skin.cover = skin.cover || {};
    if (skin.base === "crest") skin.base = "deck";
    const color = k => skin.colors[k] || (k === "lcd" ? color("accent") : DEFAULTS[k]);
    const ICONS = {
      play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>',
      previous: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 5h2.5v14H5zM20 5v14L8.5 12z"/></svg>',
      next: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16.5 5H19v14h-2.5zM4 5v14l11.5-7z"/></svg>',
    };
    function key(name, size, bare) {
      const inner = ICONS[name];
      const disc = bare && name === "play"; // Minimal: a disc behind play only
      const bg = disc ? css(skin.colors.keys || "#FFFFFF") : bare ? "transparent" : css(color("keys"));
      const ink = disc ? css(skin.colors.keyIcons || "#000000") : bare ? "#fff" : css(color("keyIcons"));
      if (bare) bare = !disc;
      return `<span class="ph-key" style="width:${size}px;height:${size}px;background:${bg};color:${ink};${bare ? "" : "box-shadow:0 2px 6px rgba(0,0,0,.4)"}">${inner}</span>`;
    }
    function keys(sizes, bare) { return `<div class="ph-keys">${key("previous", sizes[0], bare)}${key("play", sizes[1], bare)}${key("next", sizes[0], bare)}</div>`; }
    function wave(n, played, ink, rest) {
      let s = "";
      for (let i = 0; i < n; i++) {
        const h = 25 + 70 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21));
        s += `<i style="height:${h.toFixed(0)}%;background:${i < n * played ? ink : rest}"></i>`;
      }
      return `<div class="ph-wave">${s}</div>`;
    }
    function plate(inner, pad = 12) {
      return `<div style="margin:0 14px;padding:${pad}px;border-radius:18px;background:${css(color("plate"))};border:1px solid ${css(color("plateEdge"))}">${inner}</div>`;
    }
    function lcd(title, size = 13) {
      return `<div class="ph-lcd" style="background:rgba(0,0,0,.5);border-radius:8px;padding:7px 9px;color:${css(color("lcd"))};text-shadow:0 0 6px ${css(color("lcd"))};font-size:${size}px;line-height:1.25;">${esc(title)}<br><span style="opacity:.6;font-size:${size - 3}px">CREST TEST · FLAC 24/96</span></div>`;
    }
    function dock() {
      return `<div class="ph-dock"><div class="ph-dock-tint" style="background:${css(color("dock"))}"></div>
        <div class="ph-mini"><span class="ph-cover"></span><div class="ph-mini-lcd ph-lcd" style="color:${css(color("lcd"))};">Golden Hour<br><span style="opacity:.6">FLAC 24/96</span></div>${key("play", 24)}${key("next", 24)}</div>
        <div class="ph-tabs"><span>HOME</span><span>LIBRARY</span><span>SEARCH</span></div></div>`;
    }
    function player() {
      const r = skin.cover.radius ?? 18;
      const bg = `background:${css(color("background"))}`;
      const accent = css(color("accent")), rest = "rgba(255,255,255,.16)";
      let body = "";
      if (skin.base === "fullbleed") {
        body = `<div class="ph-cover" style="height:46%;border-radius:0"></div>
          <div style="height:3px;margin:0 14px;background:${rest}"><div style="width:38%;height:100%;background:${accent}"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:9px;opacity:.6;padding:4px 16px 8px"><span>1:24</span><span>-2:17</span></div>
          ${plate(lcd("GOLDEN HOUR") + `<div style="margin-top:12px">${keys([38, 50])}</div>`)}`;
      } else if (skin.base === "stage") {
        body = `<div style="padding-top:54px;display:grid;place-items:center"><span class="ph-cover" style="width:150px;height:150px;border-radius:${r * 0.7}px"></span></div>
          <div style="margin-top:16px">${plate(lcd("GOLDEN HOUR", 15) + `<div style="margin-top:8px">${wave(40, 0.38, accent, rest)}</div>`, 10)}</div>
          <div style="margin-top:18px">${keys([40, 54])}</div>`;
      } else if (skin.base === "minimal") {
        body = `<div style="padding:56px 22px 0"><span class="ph-cover" style="display:block;width:100%;aspect-ratio:1;border-radius:${r * 0.7}px"></span>
          <div style="margin-top:18px;font-weight:800;font-size:24px;letter-spacing:-.02em;">Golden Hour</div><div style="font-size:13px;opacity:.6">Crest Test</div>
          <div style="height:3px;border-radius:2px;margin:14px 0;background:${rest}"><div style="width:38%;height:100%;border-radius:2px;background:${accent}"></div></div></div>
          ${keys([40, 54], true)}`;
      } else {
        body = `<div style="padding:50px 22px 0"><span class="ph-cover" style="display:block;width:100%;aspect-ratio:1;border-radius:${r * 0.7}px"></span></div>
          <div style="margin-top:16px">${plate(lcd("GOLDEN HOUR") + `<div style="margin-top:8px">${wave(46, 0.38, accent, rest)}</div><div style="margin-top:12px">${keys([38, 50])}</div>`)}</div>`;
      }
      return `<div class="ph-bg" style="${bg}"></div>${body}`;
    }
    function library() {
      const page = skin.colors.page ? css(skin.colors.page) : css(DEFAULTS.page);
      const accent = css(color("accent"));
      const chips = ["Albums", "Artists", "Songs", "Playlists"].map((c, i) =>
        `<span style="${i === 2 ? `background:${accent};color:#000;border-color:transparent` : ""}">${c}</span>`).join("");
      const rows = [["Golden Hour", "Crest Test · FLAC 24/96"], ["Night Drive", "Neon Wire · ALAC 16/44.1"], ["Glass Echo", "Velvet · FLAC 24/48"], ["River Signal", "Summer Static · MP3 320 kbps"], ["Ghost Light", "Velvet · FLAC 16/44.1"]]
        .map(([t, d]) => `<div class="ph-row"><span class="ph-cover"></span><div><b>${t}</b><small>${d}</small></div></div>`).join("");
      return `<div class="ph-bg" style="background:${page}"></div><div><div class="ph-title">Library</div><div class="ph-chips">${chips}</div>${rows}</div>`;
    }
    return `<div class="ph-island"></div><div class="ph-status"><span>9:41</span><span>●●● ▮</span></div>${screen === "player" ? player() : library()}${dock()}`;
  }
  return { phone, parseHex, css, esc, DEFAULTS };
})();
