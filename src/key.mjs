// Hinterland: the key. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// Lines that belong to nobody's land but the map's (borders, sky lanes), and the legend
// that explains every line and mark.

import { rdInk } from './roads.mjs';

    // ---- Key body -----------------------------------------------------------
    // borders inside the atlas: `minor` between regions of one allegiance, `rival` between two
    const kyBorders = (minor, rival, u) => `<path d="${minor}" fill="none" stroke="#54483f" stroke-width="${(0.8 * u).toFixed(2)}" stroke-dasharray="${(4 * u).toFixed(1)} ${(2.4 * u).toFixed(1)}" opacity="0.5"/>` +
      `<path d="${rival}" fill="none" stroke="#54483f" stroke-width="${(1.1 * u).toFixed(2)}" opacity="0.75" stroke-linejoin="round"/>`;
    const kySkylane = (d, u) => `<path class="skylane" d="${d}" fill="none" stroke="#6a4a9a" stroke-width="${(1 * u).toFixed(2)}" stroke-dasharray="${(5 * u).toFixed(1)} ${(3.5 * u).toFixed(1)}" opacity="0.6"/>`;
    // the atlas legend. `blocs` are [name, colour]; `has` says which lines are on the map; `o` as in roads.mjs
    function kyLegend(blocs, has, o) {
      const ink = rdInk(o);
      return blocs.map(([k, c]) => `<span class="swatch"><i style="background:${c}"></i>${k}</span>`).join("") +
        [["road", o.inTown ? "#8a7050" : ink, o.inTown ? ink : "none", 1], ["lumen line", "#0e4f4b", "#7ff0e0", has.lumen]].filter(q => q[3]).map(([t, edge, core]) => `<span class="swatch wired"><svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true"><path d="M1,6H29" stroke="${edge}" stroke-width="${core === "none" ? 1.8 : 4}"/><path d="M1,6H29" stroke="${core}" stroke-width="1.8"/></svg>${t}</span>`).join("");
    }

// ---- Key API ---------------------------------------------------------------
export { kyBorders, kySkylane, kyLegend };
