// Hinterland: the key. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// Lines that belong to nobody's land but the map's (borders, sky lanes), and the legend
// that explains every line and mark.

import { ctSymbol } from './carto.mjs';
import { rdDraw, rdBed } from './roads.mjs';
import { raInk } from './rails.mjs';
import { luDraw } from './lumen.mjs';

    // ---- Key body -----------------------------------------------------------
    // One system: roads are solid reds, tracks fine dots, railways ticked, lumen teal, sky lanes a fine slate line. A border
    // is dash and dot in a purple-brown no ground has, on a pale band that lifts it off dark woods.
    const KY_BORDER = "#62354f", KY_SKY = "#52608f";
    const kyDash = (u, ...n) => `stroke-dasharray="${n.map(v => (v * u).toFixed(3)).join(" ")}"`;
    // borders inside the atlas: `minor` between regions of one allegiance, `rival` between two;
    // `near` among the trees, where a fine line needs more ink
    const kyBorders = (minor, rival, u, near) => {
      const line = (d, w, o, dash) => d && `<path d="${d}" fill="none" stroke="${dash ? KY_BORDER : "#e6c9e0"}" stroke-width="${(w * u).toFixed(3)}" opacity="${o}" stroke-linejoin="round"${dash || ""}/>`;
      return line(minor, 6, near ? 0.28 : 0.18) + line(minor, near ? 1.1 : 1, near ? 0.8 : 0.66, ` stroke-linecap="round" ${kyDash(u, 7, 3.6, 0.01, 3.6)}`) +
        line(rival, 1.5, 0.85, ` stroke-linecap="round" ${kyDash(u, 9, 4, 0.01, 4, 0.01, 4)}`);
    };
    // `d` is one arc, "Mx,yQcx,cy x,y". Its ships stand at halves, quarters, eighths, so zooming
    // in adds some and moves few: one that would fly over one of `towns` flies a little before or behind
    // it, or not at all. It leans at most 25 degrees. `bare` leaves them to the ones painted close up.
    const kySkylane = (d, u, bare, towns = []) => {
      const [x0, y0, cx, cy, x1, y1] = d.match(/-?[\d.]+/g).map(Number);
      const n = 2 ** Math.min(6, Math.max(1, Math.round(Math.log2(Math.hypot(x1 - x0, y1 - y0) / (340 * u))))), ships = [];
      for (let i = 1; i < n && !bare; i++) {
        const on = (t) => [0, 1].map(k => (1 - t) * (1 - t) * [x0, y0][k] + 2 * t * (1 - t) * [cx, cy][k] + t * t * [x1, y1][k]), t = [0, 0.05, -0.05, 0.1, -0.1].map(o => i / n + o / n).find(t => { const [x, y] = on(t); return !towns.some(p => Math.hypot(p.x - x, p.y - y) < p.r + 24 * u); }); if (t === undefined) continue;
        const [x, y] = on(t), s = 1 - t, dx = s * (cx - x0) + t * (x1 - cx), dy = s * (cy - y0) + t * (y1 - cy), east = dx < 0 ? -1 : 1;
        ships.push(`<path transform="translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${Math.max(-25, Math.min(25, Math.atan2(dy * east, dx * east) * 180 / Math.PI)).toFixed(1)}) scale(${u.toFixed(4)})" d="M7.5,0C4,-3 -2,-3 -5.4,-0.9L-8,-2.8V2.8L-5.4,0.9C-4,1.7 -2.6,2.2 -1.2,2.3V4H2.4V2.2C4.4,1.8 6,1.2 7.5,0Z" fill="${KY_SKY}" stroke="#f6f1e6" stroke-width="1.6" paint-order="stroke" stroke-linejoin="round" opacity="0.9"/>`);
      }
      return `<path class="skylane" d="${d}" fill="none" stroke="${KY_SKY}" stroke-width="${(0.8 * u).toFixed(3)}" opacity="0.6"/>` + ships.join("");
    };

    // ---- the legend ----
    // the marks that stand in a town; any other is a place of its own
    const KY_BUILDINGS = ["counting_house", "temple", "keep", "library", "guildhall", "market", "gar", "healer", "waterworks", "wardstation", "camp", "still", "evt"];
    const kyPic = (w, body) => `<svg width="${w}" height="16" viewBox="0 0 ${w} 16" aria-hidden="true">${body.replace(/ (class|id)="[^"]*"/g, "")}</svg>`;
    // the lines as [name, sample]. Close up a road is painted ground, so its sample is too.
    function kyLines(has, o) {
      const D = "M2,8H38", at = { u: 1, atlas: true, inTown: false };
      const road = (cls, traffic) => has.roads.has(cls) && [{ highway: "Highway", road: "Road", track: "Track" }[cls], o.close ? rdBed(cls, D) : rdDraw([{ cls, traffic, pts: [[2, 8], [38, 8]] }], at)];
      const band = (c, y) => `<rect x="2" y="${y}" width="36" height="5" fill="${c}" opacity="0.42"/>`;
      return [
        road("highway", 55), road("road", 20), road("track", 5),
        has.rail && ["Railway", raInk(D, [], 1)], has.rail && ["Station", raInk(D, [[20, 8, 0]], 1)],
        has.lumen && ["Lumen line", luDraw([{ cls: "road", pts: [[2, 8], [20, 8], [38, 8]] }], [], at)],
        has.sky && ["Sky lane", kySkylane("M2,9Q20,6 38,9", 1)],
        has.rival && ["Frontier between powers", band(has.rival[0], 3) + band(has.rival[1], 8) + kyBorders("", D, 1)],
        has.minor && ["Border within one power", kyBorders(D, "", 1)]
      ].filter(Boolean);
    }
    // the atlas legend. `blocs` are [name, colour]; `has` says what is on the map: roads (a set of
    // classes), rail, lumen, sky, minor, rival (two of its colours), towns ([name, sample]) and
    // marks ([symbol, name, colour]); `o.close` whether roads are painted ground now
    function kyLegend(blocs, has, o) {
      const cap = (t) => t[0].toUpperCase() + t.slice(1), entry = (pic, t) => `<span class="swatch">${pic}${t}</span>`;
      const chips = blocs.map(([k, c]) => [k, `<i style="background:${c}"></i>`]), lines = kyLines(has, o);
      const marks = (own) => has.marks.filter(m => KY_BUILDINGS.includes(m[0]) === own).map(([k, n, c]) => [cap(n), kyPic(18, `<g transform="translate(9,8)">${ctSymbol(k, "", 0, 0, 1, c)}</g>`)]);
      const group = (t, list) => list.length ? `<section style="--n:${Math.ceil(list.length / 2)}"><b>${t}</b>${list.map(([n, pic]) => entry(pic, n)).join("")}</section>` : "";
      return chips.map(([k, pic]) => entry(pic, k)).join("") +
        lines.filter(([n]) => /^(Road|Railway|Lumen line)$/.test(n)).map(([n, pic]) => entry(kyPic(40, pic), n.toLowerCase())).join("") +
        `<details class="mapkey"><summary>Key</summary><div>` +
        group("Allegiance", chips.map(([k, pic]) => [cap(k), pic])) + group("Lines", lines.map(([n, pic]) => [n, kyPic(40, pic)])) +
        group("Places", has.towns.map(([n, pic]) => [n, kyPic(18, pic)]).concat(marks(false))) + group("Buildings, seen close up", marks(true)) + `</div></details>`;
    }

// ---- Key API ---------------------------------------------------------------
export { KY_BORDER, kyBorders, kySkylane, kyLegend };
