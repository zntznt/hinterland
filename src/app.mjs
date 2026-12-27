// Hinterland — UI layer: rendering, inspector, camera, controls, boot.
// Imports the pure engine; adds SVG rendering and DOM interaction for GitHub Pages.

import {
  WX, WY, WDIAG, SCHEMA_VERSION,
  DEFAULTS,
  hashStr, mulberry32, streams, worldStreams,
  round2, clamp, lerp,
  makeName, buildChain, chainWalk, markovWord, harborName, nameRegister,
  signedArea, centroid, asCCW, pointInRing, segInt, distPointSeg,
  clipSeg, clipPolyline, polyLen, polyPointAt, dpSimplify, bumpField,
  relaxPts,
  buildTopology, buildGeology, applyAttributes,
  edgeCost, costDistances,
  toGeoJSON, toEpochSeries, toCsvTables, epochDate, voicesFor,
  computeFindings, getFindings, composeChronicle, composeFindings,
  composeVerdict,
  parseHash,
} from './engine/engine.mjs';
import { growRelief, growFields, growBorders, shadeRelief, shadeSea, rlContour, rlArea, rlPlant, rlAerie, rlBridges, rlReach, growBuilt } from './relief.mjs';
import { rdDraw } from './roads.mjs';
import { raLines, raLay, raKey, raDraw } from './rails.mjs';
import { luDraw } from './lumen.mjs';
import { ciDraw, ciMark, ciDot } from './cities.mjs';
import { kyBorders, kySkylane, kyLegend } from './key.mjs';
import { ctFade, ctCurve, ctD, ctSmooth, ctBorders, ctRings, ctRivers, ctJoin, ctPlacer, ctSeats, ctSymbol } from './carto.mjs';

const d3 = globalThis.d3;

    // ---- Rendering (SVG, responsive) ----------------------------------------
    const RAMPS = {
      wealth:     { lo: [237, 248, 233], hi: [0, 90, 50],    label: "wealth" },
      class:      { lo: [246, 242, 250], hi: [63, 0, 125],   label: "elite share of wealth (who owns it)" },
      sky:        { lo: [241, 246, 253], hi: [10, 60, 110],  label: "sky advantage (what flight abolishes)" },
      endowment:  { lo: [242, 240, 247], hi: [84, 39, 143],  label: "aetherstone endowment" },
      centrality: { lo: [239, 243, 255], hi: [8, 48, 107],   label: "centrality to capital" },
      services:   { lo: [237, 248, 251], hi: [0, 109, 119],  label: "arcane services" },
      blight:     { lo: [253, 244, 249], hi: [174, 1, 126],  label: "blight load" },
      injustice:  { lo: [255, 245, 240], hi: [103, 0, 13],   label: "injustice (blight × poverty)" },
      burden:     { lo: [255, 247, 243], hi: [128, 0, 38],   label: "disease burden per 1k" },
      gap:        { lo: [247, 247, 247], hi: [37, 37, 37],   label: "service gap" },
      bloc:       { lo: [247, 247, 247], hi: [37, 37, 37],   label: "dominant bloc" }, // categorical; colors below
      market:     { lo: [255, 255, 204], hi: [37, 52, 148],  label: "market access" },
      egap:       { lo: [255, 255, 229], hi: [102, 37, 6],   label: "enforcement gap (shadow > state)" },
      aband:      { lo: [250, 246, 240], hi: [59, 40, 12],   label: "abandonment (hysteresis)" },
      legib:      { lo: [247, 247, 252], hi: [50, 48, 96],   label: "legibility gap (the uncounted)" },
      density:    { lo: [254, 237, 222], hi: [166, 54, 3],   label: "pop. density (per 100×100 cell)" },
      delta:      { lo: [179, 88, 6],    hi: [84, 39, 136],  label: "wealth since the founding (fell → rose)" }, // orange→purple: readable to every kind of eye
      elev:       { lo: [234, 238, 230], hi: [92, 64, 51],   label: "elevation" },
      rug:        { lo: [245, 243, 240], hi: [80, 60, 40],   label: "ruggedness (the slope of the land)" },
      temp:       { lo: [225, 238, 249], hi: [190, 84, 50],  label: "temperature (cold → warm)" },
      rain:       { lo: [248, 243, 227], hi: [26, 82, 118],  label: "rainfall (dry → wet)" },
      fert:       { lo: [247, 246, 239], hi: [62, 105, 43],  label: "fertility (derived from climate)" },
      retention:  { lo: [235, 224, 200], hi: [0, 84, 72],    label: "value retention (who keeps what it makes)" }, // floor: the low end must survive a white halo
      tolls:      { lo: [246, 246, 242], hi: [122, 31, 31],  label: "tariff burden (who pays at the gates)" },
      tribute:    { lo: [246, 244, 240], hi: [58, 47, 42],   label: "tribute rate (who pays the Dominion)" },
      seaacc:     { lo: [240, 247, 250], hi: [13, 71, 105],  label: "sea access (the second pole)" },
      smug:       { lo: [246, 242, 246], hi: [84, 39, 80],   label: "smuggling intensity (the shadow's roads)" },
      trust:      { lo: [247, 244, 238], hi: [32, 84, 120],  label: "social trust (who believes the realm)" },
      mobility:   { lo: [235, 224, 200], hi: [140, 84, 16],  label: "mobility ceiling (who can rise)" }, // floor: the low end must survive a white halo
      // the full index: every exported column earns a plate
      crown:      { lo: [222, 235, 247], hi: [33, 102, 172],  label: "crown reach (the capital's writ)" },
      temple:     { lo: [237, 231, 242], hi: [106, 61, 154],  label: "temple reach (the god's word)" },
      magnate:    { lo: [253, 232, 213], hi: [204, 76, 2],    label: "magnate reach (private coin)" },
      healing:    { lo: [237, 248, 233], hi: [0, 109, 44],    label: "healing reach (who can reach a healer)" },
      wardline:   { lo: [235, 237, 248], hi: [54, 50, 127],   label: "constabulary strength (where the wards hold)" },
      force:      { lo: [242, 242, 242], hi: [60, 60, 66],    label: "force projection (who the state can compel)" },
      order:      { lo: [237, 245, 237], hi: [40, 44, 66],    label: "order level (open ground → the police state)" }, // B9 (#131)
      blackmkt:   { lo: [246, 240, 246], hi: [74, 20, 71],    label: "black market index (the fenced goods)" },
      predation:  { lo: [253, 240, 237], hi: [152, 0, 30],    label: "predation risk (where the road is robbed)" },
      delver:     { lo: [248, 240, 227], hi: [124, 80, 30],   label: "delver flux (who digs the ruins)" },
      pilgrim:    { lo: [244, 242, 248], hi: [96, 80, 138],   label: "pilgrim flux (where the pilgrims walk)" },
      vuln:       { lo: [253, 240, 244], hi: [174, 28, 84],   label: "vulnerability (fragile when sickness comes)" },
      safewater:  { lo: [239, 246, 251], hi: [24, 100, 148],  label: "safe water (who drinks safely)" },
      kinship:    { lo: [249, 241, 231], hi: [130, 74, 34],   label: "kinship reliance (kin, not the realm)" },
      cultdist:   { lo: [246, 240, 240], hi: [112, 58, 82],   label: "cultural distance (far from the capital's manner)" },
      segreg:     { lo: [244, 242, 238], hi: [58, 50, 44],    label: "segregation (walled apart)" },
      churn:      { lo: [250, 246, 226], hi: [150, 110, 10],  label: "tenure churn (the land changed written hands)" },
      foundage:   { lo: [247, 243, 233], hi: [112, 84, 56],   label: "founding age (how old the town is)" },
      legacy:     { lo: [250, 244, 227], hi: [161, 120, 38],  label: "legacy advantage (born ahead)" },
      refining:   { lo: [252, 240, 230], hi: [176, 88, 26],   label: "refining capacity (where value is added)" },
      finance:    { lo: [246, 242, 250], hi: [63, 0, 125],    label: "elite share: ¤ marks the counting houses (+6 to the owners' row where finance sits)" },
      flips:      { lo: [246, 244, 240], hi: [122, 31, 31],   label: "bloc flips (ground that changed hands as fortunes shifted)" },
      elitedelta: { lo: [179, 88, 6],    hi: [84, 39, 136],   label: "owners' row since the founding (shrank → grew)" }, // diverging like delta: readable to every kind of eye
      rankchurn:  { lo: [140, 45, 4],    hi: [1, 102, 94],    label: "wealth rank since the founding (fell → climbed)" }, // B5 (#127): diverging — ordinary mobility
      growth:     { lo: [140, 81, 10],   hi: [1, 102, 94],    label: "wealth growth since founding (shrank → multiplied)" }, // diverging (BrBG): the ground that grew vs the ground that shrank
      volatility: { lo: [255, 247, 236], hi: [179, 0, 0],     label: "volatility (boom/bust amplitude)" },
      artifice:   { lo: [244, 240, 250], hi: [74, 20, 140],   label: "artifice (where the aetherworks learn)" }
    };
    // #62: many ramps bottom out near-white, so a view where one region spikes
    // (injustice/burden/tolls, maroon hi) reads as a single loud cell on blank
    // parchment, not a gradient. Lift every floor a step toward its hi so a low
    // cell shows a distinct tint and survives the white glyph halos. A uniform
    // lift, so the already-tinted ramps (retention/mobility) just deepen a touch;
    // delta is diverging and bloc is categorical, so both are skipped.
    for (const k in RAMPS) {
      if (k === "delta" || k === "elitedelta" || k === "rankchurn" || k === "growth" || k === "bloc") continue; // diverging/categorical: no floor-lift
      const r = RAMPS[k], lift = 0.12;
      r.lo = r.lo.map((c, i) => Math.round(c + (r.hi[i] - c) * lift));
    }
    const BLOC_COLORS = { crown: "#c4566c", temple: "#7a68b8", magnate: "#d8921f", contested: "#7fa39a", ungoverned: "#e6e8e4", dominion: "#5a5550" };
    const TRAJ_COLORS = { boom: "#2f9e44", stable: "#d9d9d9", decline: "#f08c00", collapse: "#7a1f1f", abandoned: "#5f6b76" };
    const TENURE_COLORS = { titled: "#6b93b8", mixed: "#a3bd6b", customary: "#cfc06e", contested: "#c96a2b", none: "#f7f7f7" };
    const SITE_COLORS = { holy: "#9e9ac8", market: "#d9a05b", "fortress-works": "#8c5a2f", fortress: "#6b6560", works: "#c96a2b", hamlet: "#a3bd6b", outpost: "#d8cfbe", none: "#f7f7f7" };
    const CAUSE_COLORS = { poison: "#ae017e", water: "#2b6ba5", unmet: "#62625e", well: "#f7f7f7" };
    // the dominant driver of a region's disease burden (well = negligible burden)
    function burdenCause(reg) {
      const e = reg.burdenEnv || 0, w = reg.burdenWater || 0, u = reg.burdenUnmet || 0;
      if (e + w + u < 0.5) return "well";
      return e >= w && e >= u ? "poison" : w >= u ? "water" : "unmet";
    }
    const BIOME_COLORS = { alpine: "#e8e6e1", badland: "#d9a066", moor: "#a8a58c", marsh: "#7fa88c", forest: "#4f7a4f", steppe: "#cfc06e", grassland: "#a3bd6b" };
    // Atlas land: the biome color blended toward parchment cream (#f4ecd8), so
    // the ground shows climate as a quiet tint, not a data choropleth.
    const PARCH = [244, 236, 216];
    function parchmentBiome(biome) {
      const hex = BIOME_COLORS[biome] || "#f4ecd8", mix = 0.32;
      const c = i => Math.round(PARCH[i] + (parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) - PARCH[i]) * mix);
      return `rgb(${c(0)},${c(1)},${c(2)})`;
    }
    // Ramps mix in OKLab, so the middle steps stay clean instead of going to mud,
    // and stop short of the dark end so black type still reads on the top class.
    // A diverging ramp passes through a neutral, never through the blend of its poles.
    const toLab = (c) => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
    const fromLab = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
        .map(v => Math.round(255 * Math.max(0, Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)))); };
    const rgb = (c) => `rgb(${c.join(",")})`;
    const mixLab = (p, q, t) => { const a = toLab(p), b = toLab(q); return fromLab(a.map((v, i) => v + (b[i] - v) * t)); };
    const NEUTRAL = [240, 240, 236];
    // category colours are washed toward paper on the map AND in its legend, so type stays legible
    const wash = (hex) => rgb(mixLab([1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), [255, 255, 255], 0.34));
    function rampColor(ramp, t, diverging) {
      if (diverging) return rgb(t < 0.5 ? mixLab(NEUTRAL, ramp.lo, (0.5 - t) * 1.7) : mixLab(NEUTRAL, ramp.hi, (t - 0.5) * 1.7));
      return rgb(mixLab(ramp.lo, ramp.hi, 0.02 + 0.76 * t));
    }

    // ---- The lens registry ---------------------------------------------------
    // One entry per map lens, replacing the three parallel ternary chains that
    // render() used to switch on. Each entry carries how the lens paints (t →
    // 0..1 against RAMPS[id], or cats/fill for categoricals), what it prints as
    // the region value, and the browse metadata (group, q — the question the
    // plate answers) that the lens index reads. C is the per-render context of
    // scrub-aware accessors built inside render(), so every lens stays live
    // under the epoch scrubber for free.
    // Most lenses read one 0–100 field: t = field/100, value = the raw field.
    const pctLens = (group, q, get) =>
      ({ group, q, t: (r, C) => get(r, C) / 100, value: (r, C) => get(r, C) });
    const LENSES = {
      injustice: { group: "THE ARGUMENT", q: "blight × poverty (a composite)",
        t: (r, C) => (C.RB(r) / 100) * (1 - C.RW(r) / 100),
        value: (r, C) => Math.round(100 * (C.RB(r) / 100) * (1 - C.RW(r) / 100)) },
      class: pctLens("THE ARGUMENT", "who owns the town", (r, C) => C.SE(r)),
      sky: pctLens("THE ARGUMENT", "who escapes the ground", r => r.skyAdvantage),
      delta: { group: "THE ARGUMENT", q: "who rose, who fell",
        t: (r, C) => clamp((C.RW(r) - r.wealthT0 + 40) / 80, 0, 1),
        value: (r, C) => { const d = C.RW(r) - r.wealthT0; return (d > 0 ? "+" : "") + d; } },
      // #93: elite drift as its own plate — scrub-aware since SE reads the snapshot
      elitedelta: { group: "THE ARGUMENT", q: "whose owners' row grew", featured: true,
        t: (r, C) => clamp((C.SE(r) - (C.snaps[0] ? C.snaps[0].eliteShare[r.id] : C.SE(r)) + 20) / 40, 0, 1),
        value: (r, C) => { const d = C.SE(r) - (C.snaps[0] ? C.snaps[0].eliteShare[r.id] : C.SE(r)); return (d > 0 ? "+" : "") + d; } },
      rankchurn: { group: "THE ARGUMENT", q: "who climbed, who fell (wealth rank)",
        t: (r) => clamp(((r.rankChurn || 0) + 100) / 200, 0, 1),
        value: (r) => { const c = r.rankChurn || 0; return (c > 0 ? "+" : "") + c; } },
      // A3 (#120): the neutral shape instruments — see any world, not the one
      // the old argument expected. growth reads live under the scrubber; volatility
      // reads the whole run's amplitude (max−min wealth across every epoch).
      growth: { group: "THE SHAPE", q: "how much the ground multiplied",
        t: (r, C) => { const g = (C.RW(r) - r.wealthT0) / Math.max(1, r.wealthT0); return clamp(g / 2 + 0.5, 0, 1); },
        value: (r, C) => { const g = r.wealthT0 > 0 ? Math.round(100 * (C.RW(r) - r.wealthT0) / r.wealthT0) : 0; return (g > 0 ? "+" : "") + g + "%"; } },
      volatility: { group: "THE SHAPE", q: "who boomed and busted",
        t: (r, C) => { const ws = C.snaps.map(s => s.wealth[r.id]); return clamp((Math.max(...ws) - Math.min(...ws)) / 60, 0, 1); },
        value: (r, C) => { const ws = C.snaps.map(s => s.wealth[r.id]); return Math.max(...ws) - Math.min(...ws); } },
      artifice: pctLens("THE SHAPE", "where the aetherworks learn", (r, C) => C.RA(r)), // B1: the growth channel, scrub-aware
      biome: { group: "THE LAND", q: "what the land is", cats: BIOME_COLORS, catLabel: "biome",
        value: r => r.biome.slice(0, 5), fill: r => BIOME_COLORS[r.biome] },
      elev: pctLens("THE LAND", "how high it stands", r => r.elevation),
      terrace: { group: "THE LAND", q: "stepped relief",
        cats: { water: "#4a7fae", lowland: "#8db580", upland: "#c4b87a", highland: "#b0855e", alpine: "#e8e6e1" },
        catLabel: "elevation band",
        value: r => (r.elevation >= 78 ? "alpine" : r.elevation >= 60 ? "highland" : r.elevation >= 40 ? "upland" : r.elevation >= 20 ? "lowland" : r.onCoast ? "water" : "lowland").slice(0, 6),
        fill: r => {
          const el = r.elevation;
          if (r.onCoast && el < 25) return "#4a7fae";
          if (el >= 78) return "#e8e6e1";
          if (el >= 60) return "#b0855e";
          if (el >= 40) return "#c4b87a";
          return "#8db580";
        }
      },
      rug: pctLens("THE LAND", "how rough the going", r => r.ruggedness),
      temp: pctLens("THE LAND", "how warm the year", r => r.temperature),
      rain: pctLens("THE LAND", "where the rain falls", r => r.rainfall),
      fert: pctLens("THE LAND", "where the farms pay", r => r.fertility),
      endowment: pctLens("THE LAND", "where the ore lies", (r, C) => C.RE(r)),
      wealth: pctLens("THE COIN", "who holds the coin", (r, C) => C.RW(r)),
      retention: pctLens("THE COIN", "who keeps what it makes", r => r.retention),
      tolls: pctLens("THE COIN", "who pays at the gates", r => r.tollBurden),
      tribute: { group: "THE COIN", q: "who pays the Dominion",
        t: (r, C) => C.TRIBV(r) / 3, value: (r, C) => C.TRIBV(r) },
      market: pctLens("THE COIN", "who reaches the market", r => r.marketAccess),
      seaacc: pctLens("THE COIN", "who reaches the water", r => r.seaAccess),
      centrality: pctLens("THE COIN", "who reaches the capital", r => r.centrality),
      // #93: the bloc lens reads the SNAPSHOT, so scrubbing shows the map
      // re-contesting as fortunes shift (snapshots carry dominion-mapped bloc)
      bloc: { group: "THE STATE", q: "who rules here", cats: BLOC_COLORS, catLabel: "dominant bloc",
        value: (r, C) => (C.live.bloc ? C.live.bloc[r.id] : (C.RO(r) === 1 ? "dominion" : r.bloc)).slice(0, 3),
        fill: (r, C) => BLOC_COLORS[C.live.bloc ? C.live.bloc[r.id] : (C.RO(r) === 1 ? "dominion" : r.bloc)] },
      flips: { group: "THE STATE", q: "who changed hands", featured: true,
        t: r => Math.min((r.blocChanges || 0) / 4, 1), value: r => r.blocChanges || 0 },
      services: pctLens("THE STATE", "who gets served", r => r.arcaneServices),
      gap: pctLens("THE STATE", "who was left unserved", r => r.serviceGap),
      blight: pctLens("THE STATE", "who breathes the poison", (r, C) => C.RB(r)),
      burden: { group: "THE STATE", q: "who gets sick",
        t: (r, C) => r.burden / C.maxBurden, value: r => r.burden.toFixed(1) },
      egap: pctLens("THE STATE", "where the law runs out", r => r.enforceGap),
      smug: pctLens("THE STATE", "where the shadow trades", r => r.smuggling),
      density: { group: "THE PEOPLE", q: "how many souls",
        t: (r, C) => Math.sqrt(C.dens(r) / C.maxDensity),
        value: (r, C) => (Math.round(C.dens(r) * 10) / 10).toFixed(1) },
      traj: { group: "THE PEOPLE", q: "boom and bust", cats: TRAJ_COLORS, catLabel: "trajectory",
        value: r => r.boomBust.slice(0, 4), fill: r => TRAJ_COLORS[r.boomBust] },
      trust: pctLens("THE PEOPLE", "who believes the realm", r => r.socialTrust),
      mobility: pctLens("THE PEOPLE", "who can rise", r => r.mobility),
      aband: pctLens("THE PEOPLE", "who was left behind", r => r.abandonment),
      legib: pctLens("THE PEOPLE", "who goes uncounted", r => r.legibility),
      // ---- the full index: the columns that only the export used to carry ----
      crown: pctLens("THE REACH", "how far the capital's writ runs", r => r.crownReach !== undefined ? r.crownReach : r.centrality),
      temple: pctLens("THE REACH", "how far the god's word carries", r => r.templeReach),
      magnate: pctLens("THE REACH", "how far the magnates' coin reaches", r => r.magnateReach),
      healing: pctLens("THE REACH", "who can reach a healer", r => r.healingReach),
      wardline: pctLens("THE REACH", "where the wards hold", r => r.wardline),
      force: pctLens("THE REACH", "who the state can compel", r => r.forceProjection),
      order: pctLens("THE REACH", "order and liberty (open → police state)", r => r.orderLevel), // B9 (#131): the order/liberty lens (A3)
      blackmkt: pctLens("THE SHADOW", "where the fenced goods flow", r => r.blackMarket),
      predation: pctLens("THE SHADOW", "where the road is robbed", r => r.predation),
      delver: pctLens("THE SHADOW", "who digs the ruins for a wage", r => r.delverFlux),
      pilgrim: pctLens("THE SHADOW", "where the pilgrims walk", r => r.pilgrimFlux),
      vuln: pctLens("THE BODY", "who is fragile when sickness comes", r => r.vulnerability),
      cause: { group: "THE BODY", q: "what makes them sick", cats: CAUSE_COLORS, catLabel: "dominant burden cause",
        value: r => burdenCause(r), fill: r => CAUSE_COLORS[burdenCause(r)] },
      safewater: pctLens("THE BODY", "who drinks safely", r => r.safeWater),
      kinship: pctLens("THE UNSEEN", "who relies on kin, not the realm", r => r.kinship),
      cultdist: pctLens("THE UNSEEN", "who lives far from the capital's manner", r => r.culturalDistance),
      segreg: pctLens("THE UNSEEN", "who walls themselves apart", r => r.segregation),
      tenure: { group: "THE UNSEEN", q: "whose land the registry sees", cats: TENURE_COLORS, catLabel: "tenure regime",
        value: r => (r.tenure || "none").slice(0, 6), fill: r => TENURE_COLORS[r.tenure] || TENURE_COLORS.none },
      churn: pctLens("THE UNSEEN", "how often the land changed written hands", r => r.tenureChurn),
      foundage: pctLens("DEEP TIME", "how old the town is", r => r.foundingAge),
      legacy: pctLens("DEEP TIME", "who was born ahead", r => r.legacy),
      refining: pctLens("DEEP TIME", "where the value is added", r => r.refining),
      // ---- the institutions (#91): a town is its buildings ----
      sitechar: { group: "THE INSTITUTIONS", q: "what kind of place it is", featured: true,
        cats: SITE_COLORS, catLabel: "site character",
        value: r => (r.siteCharacter || "none").slice(0, 5), fill: r => SITE_COLORS[r.siteCharacter] || SITE_COLORS.none },
      finance: { group: "THE INSTITUTIONS", q: "where finance sits", featured: true,
        t: (r, C) => C.SE(r) / 100, value: (r, C) => C.SE(r) }
    };
    const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const fy = (y) => WY - y; // flip y for display so preview matches QGIS (y-up)
    // D3 (#139): the findings are COMPOSED, not recited. The fifteen canned
    // sentences that used to live here moved to the loom as an analyst-register
    // pool (engine.mjs, composeFindings), so this function does what a renderer
    // should and nothing else: markdown emphasis to HTML, the topic's label
    // where the panel had one, escaping, and the joins.
    //
    // The engine emits **emphasis** the way composeChronicle already does and
    // stays DOM-free, which is what lets the whole surface be tested without
    // jsdom and audited slot by slot against the export.
    const FINDINGS_LABEL = {
      twins: "THE TWINS:", sovereignty: "THE DOMINION:", concessions: "THE REACH:", sky: "THE SKYWAY:",
    };
    function findingsHTML(model, params) {
      const blocks = composeFindings(model, params || { seed: model.seed, ep: model.epochSnaps.length - 1 });
      const mark = (t) => esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
      return blocks.map(b => {
        // D5 (#141): THE MORAL COLOUR IS GONE. The lead used to be painted green when
        // the gap closed and red when it widened, which is the app grading a world on
        // one axis of three — and grading at all. A world that closes its gap by
        // emptying its poorest ground was painted green. The lead now reads the
        // verdict space in words, and the words are the whole of the reading.
        const label = FINDINGS_LABEL[b.topic];
        return `<p>${label ? `<span class="lbl">${label}</span> ` : ""}${mark(b.text)}</p>`;
      }).concat([
        `<p class="note">Every figure above recomputes from the exported columns, and each one is carried with the rule that produced it.</p>`
      ]).join("");
    }

    // U1: the chronicle reader renders its own minimal markdown (the
    // downloaded artifact stays byte-exact; this is presentation only)
    // The chronicle as the report's main article: acts get eyebrow headers and
    // drop caps, pull quotes are COMPUTED from the findings (never parsed from
    // prose, so they cannot drift from the record), and a non-interactive echo
    // of the plate's timeline heads the history it narrates. The downloadable
    // .md stays byte-exact — this styles the page only, composeChronicle is law.
    function chronicleArticleHTML(md, model, params) {
      const F = getFindings(model);
      // D5 (#141): the pull quote read the gini delta three ways and called that a
      // verdict. It reads the verdict function now, so the article's headline and the
      // panel's lead cannot disagree about what happened to this world.
      const pulls = [
        `<b>${F.verdict.cell}</b>: gini ${F.gini_t0.toFixed(2)} → ${F.gini.toFixed(2)}, floor ${F.floor.p10_t0} → ${F.floor.p10}`
      ];
      if (F.owners) pulls.push(`<b>${F.owners.pop_pct}%</b> of the people hold <b>${F.owners.coin_pct}%</b> of the coin`);
      const echo = timelineHTML(model, params);
      let acts = 0, dropNext = false;
      return (echo ? `<div class="chron-tl">${echo}</div>` : "") +
        esc(md).split(/\n\n+/).map(block => {
          let b = block;
          if (b.startsWith("## ")) {
            acts++;
            const pull = acts >= 2 && pulls.length ? `<aside class="pullquote">${pulls.shift()}</aside>` : "";
            dropNext = true;
            return `${pull}<h3 class="chron-act">${b.slice(3)}</h3>`;
          }
          if (b.startsWith("# ")) return `<h2 class="chron-title">${b.slice(2)}</h2>`;
          b = b.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
          b = b.replace(/^\*([^*]+)\*$/gm, "<i>$1</i>");
          const cls = dropNext ? ` class="lede"` : "";
          dropNext = false;
          return `<p${cls}>${b}</p>`;
        }).join("");
    }

    // ---- The base map (render-only): coast, borders, roads, relief ---------
    // Built once per geology and kept: the drawing the lenses and the scrubber
    // repaint over. Headless hosts (no canvas) get the engine's plain outlines.
    const HAS_CANVAS = typeof document !== "undefined" && typeof CanvasRenderingContext2D !== "undefined";
    const RELIEF_W = 2000, RELIEF_H = 1250;
    let cart = null, _reliefTimer = null;
    const flip = (p) => [p[0], WY - p[1]];
    const waterPaths = (c) => {
      c.seaD = c.seas.map(S => S.map(rg => ctD(rg, true)).join(""));
      c.lakeD = c.lakes.map(S => S.map(rg => ctD(rg, true)).join(""));
      c.waterD = c.seaD.concat(c.lakeD).join("");
      c.shoreline = c.seas.flat(2);
      return c;
    };
    // how broad water is drawn, in px of the whole map: a river from spring (0) to mouth (1), and a brook
    const riverHalf = (flow, t) => (0.4 + (0.1 + 1.9 * Math.sqrt(Math.min(1, flow / 100))) * t) * Math.min(1, 0.2 + 10 * t);
    const brookHalf = (area, t) => Math.min(0.65, 0.175 + Math.sqrt(area) / 76) * Math.min(1, 0.12 + 1.6 * t);
    // a course as a ribbon, `half(t)` wide either side
    function ribbon(pts, half) {
      const left = [], right = [], n = pts.length - 1;
      for (let k = 0; k <= n; k++) {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hw = half(k / n), nx = -(b[1] - a[1]) / L * hw, ny = (b[0] - a[0]) / L * hw;
        left.push([pts[k][0] + nx, pts[k][1] + ny]); right.push([pts[k][0] - nx, pts[k][1] - ny]);
      }
      return "M" + left.concat(right.reverse()).map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join("L") + "Z";
    }
    function buildCart(m) { // outlines only: quick enough to paint at once
      const shapes = (S) => (S || []).map(s => [s.outer, ...s.holes].map(rg => rg.map(flip)));
      const borders = ctBorders(m.regions.map(r => r.ring.map(flip)), WX, WY);
      const rivers = ctRivers(m.rivers.map(rv => ({ pts: (rv.trace || []).map(flip), into: rv.confluenceInto >= 0 ? rv.confluenceInto : undefined })));
      const wound = ctRivers(m.brooks.map(b => ({ pts: b.pts.map(flip) })));
      const brooks = []; // each led on to the water it was making for: a river, or a brook laid before it, so no two end in each other
      m.brooks.forEach((b, i) => {
        const pts = wound[i], e = pts[pts.length - 1], near = (ls, d) => ls.map(l => [l, Math.min(...l.map(p => Math.hypot(p[0] - e[0], p[1] - e[1])))]).filter(q => q[1] < d).sort((p, q) => p[1] - q[1]).map(q => q[0]);
        const becks = brooks.map(q => q.pts), wet = [...m.seaShapes, ...m.lakeShapes].some(S => pointInRing(...b.pts[b.pts.length - 1], S.outer));
        const by = (l) => Math.min(5, ...l.slice(-24).flatMap(p => m.regions.map(r => Math.hypot(p[0] - r.c[0], p[1] - WY + r.c[1])))), room = by(pts); // how near it comes to a town's square
        const ways = [...near(rivers, 24), ...near(becks, 24)].map(l => ctJoin(pts, l, 24)).filter(Boolean);
        let out = ways.find(l => by(l) >= room) || !wet && ways[0] || pts;
        for (const l of near([...rivers, ...becks], 40)) for (let k = Math.max(1, out.length - 40); k < out.length - 1; k++) // where its bends would take it over another, it goes in there
          if (l.some((q, j) => j && segInt(out[k - 1], out[k], l[j - 1], q))) { out = ctJoin(out.slice(0, k), l, 24) || out; break; }
        brooks.push({ pts: out, area: b.area });
      });
      return waterPaths({ geo, R: null, roads: new Map(), borders, cellD: ctRings(borders.walks).map(rg => ctCurve(rg, true)),
        sites: m.regions.map(r => ({ x: r.c[0], y: WY - r.c[1], biome: r.biome, rain: r.rainfall, warm: r.temperature })),
        rivers, brooks,
        seas: shapes(m.seaShapes), lakes: shapes(m.lakeShapes) });
    }
    const sownBy = (C) => (tillFields(C, 0, 0, WX, WY), C.sites).map(s => s.till + "/" + s.was).join() + "|" + C.R.railsKey; // what this year's fields are drawn from, and the lines they make way for
    // the same cart with its ground: terrain, redrawn coast, first raster
    function* growCart(m, plain) {
      const R = yield* growRelief({ seed: hashStr(String(params.seed)), WX, WY, seaLevel: m.seaLevel, grid: plain.geo.reliefGrid,
        seas: plain.seas, lakes: plain.lakes, rivers: plain.rivers, brooks: plain.brooks.map(b => b.pts), streams: [...plain.rivers.map((p, i) => p.map((q, k) => [...q, 0.35 * riverHalf(m.rivers[i].flow, k / (p.length - 1 || 1))])), ...plain.brooks.map(b => b.pts.map((q, k) => [...q, 0.35 * brookHalf(b.area, k / (b.pts.length - 1 || 1))]))], dry: plain.sites.map(s => [s.x, s.y]), roads: m.roadEdges.map(e => routeOf(e.a, e.b)), wind: [Math.cos(m.windDeg * Math.PI / 180), -Math.sin(m.windDeg * Math.PI / 180)] });
      // courses that end in no other are led on to the redrawn shore
      const all = [...plain.rivers, ...plain.brooks.map(b => b.pts)], ends = all.map((l, i) => { const e = l[l.length - 1]; return !e || (i < plain.rivers.length ? m.rivers[i].confluenceInto >= 0 : all.some((o, j) => j < i && o.some(p => Math.hypot(p[0] - e[0], p[1] - e[1]) < 0.6))); }), reach = (l, i) => ends[i] ? l : rlReach(R, l, i < plain.rivers.length);
      R.streams = R.streams.map(reach); R.ways = waysOf(m); R.sites = plain.sites;
      const c = waterPaths({ ...plain, R, rivers: plain.rivers.map(reach), brooks: plain.brooks.map((b, i) => ({ ...b, pts: reach(b.pts, plain.rivers.length + i) })), roads: new Map(), seas: R.sea.length ? [R.sea.map(rg => ctSmooth(rg, 1, true))] : [], lakes: R.lakes.map(rg => [ctSmooth(rg, 1, true)]) });
      yield* growFields(R, c.sites, true); tillFields(c, 0, 0, WX, WY); yield* raLay(R);
      c.borders = yield* growBorders(R, c.sites, c.borders); c.cellD = ctRings(c.borders.walks).map(rg => ctCurve(rg, true));
      c.whole = yield* shadeTile(c, { x: 0, y: 0, w: WX, h: WY, sown: sownBy(c) }, mapMode === "atlas" ? "land" : "grey", RELIEF_W, RELIEF_H);
      return c;
    }
    // Long work in short turns between frames, dropped as soon as nobody wants it.
    // A message comes back at once, where a timer would keep each turn waiting 4 ms.
    function inTurns(job, wanted, done) {
      const post = globalThis.MessageChannel && new MessageChannel(), next = () => post ? post.port2.postMessage(0) : setTimeout(turn), stop = () => post && post.port1.close(); if (post) post.port1.onmessage = () => turn(); // the page the tests run in has no channels
      const turn = () => {
        if (!wanted()) return stop();
        const t = performance.now(); let r;
        do r = job.next(); while (!r.done && performance.now() - t < 12);
        if (r.done) { stop(); done(r.value); } else next();
      };
      next();
    }
    function ensureCart(m) {
      if (cart && cart.geo === geo) return;
      // outlines now, the ground when it is ready; under a dragged slider, not
      // before the hand rests
      const rest = cart ? 160 : 0, plain = cart = buildCart(m);
      if (!HAS_CANVAS) return;
      clearTimeout(_reliefTimer);
      _reliefTimer = setTimeout(() => inTurns(growCart(m, plain), () => cart === plain, (c) => { cart = c; render(model, params); }), rest);
    }
    // the drawn line between two towns, shared by roads, grid and hit-testing:
    // the way the engine walked over the land, its corners rounded
    function routeOf(a, b) {
      const k = a < b ? a + ":" + b : b + ":" + a;
      let p = cart.roads.get(k);
      if (!p) cart.roads.set(k, p = ctSmooth(model.ways.get(k).map(flip), 2, false));
      return p;
    }
    // every road as it is drawn, for whoever draws or keeps clear of it
    const waysOf = (m) => cart.waysFor === m ? cart.ways : (cart.waysFor = m, cart.ways = m.roadEdges.map(e => ({ a: e.a, b: e.b, cls: e.cls, traffic: e.traffic, pts: routeOf(e.a, e.b) })));
    // A setting can change the rank of the roads and the size of the towns, and with them where the
    // railways go. Those are laid again once the hand rests, in turns and on a copy of the ground,
    // and the old ones stay on the map until then.
    let _layTimer = 0;
    function layAgain(m) {
      const C = cart, R = C.R; if (!R || C.laidFor === m) return;
      C.laidFor = m; clearTimeout(_layTimer); tillFields(C, 0, 0, WX, WY);
      const F = R.fields, N = { ...R, ways: waysOf(m), lanes: null, laid: null, wayBins: null, luWays: null,
        fields: { ...F, lots: [], hamlets: F.hamlets.map(L => L.map(h => ({ ...h, P: undefined }))), spots: null, spans: null, inns: null } }; // whatever was worked out from the old roads
      C.laying = raKey(N) !== R.railsKey; if (!C.laying) return;
      _layTimer = setTimeout(() => inTurns(raLay(N), () => cart === C && C.laidFor === m, () => {
        C.R = N; C.laying = false; C.quarters = C.shapes = null; render(model, params); }), 160);
    }
    // where the pylons of a wire stand: at each bend, and every `span` or so between
    const pylons = (p, span) => p.flatMap((a, i) => {
      const b = p[i + 1]; if (!b) return [a];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / span));
      return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    });
    function rasterOf(w, h) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; }
    function shadeInto(cv, y, rows, buf) { cv.getContext("2d").putImageData(new ImageData(buf, cv.width, rows), 0, y); return cv; }
    // Atlas: the lit land. Data: the lens colours with neutral relief over them
    // (hard-light, where flat ground is mid-grey and leaves the colour untouched,
    // so a cell on a plain matches its legend swatch exactly).
    // `T` is a shaded view of the world: { x, y, w, h, land | grey, sea }.
    function composeBase(cv, T, atlas, fillOf) {
      const shade = atlas ? T.land : T.grey, g = cv.getContext("2d"), k = shade.width / T.w;
      if (cv.width !== shade.width || cv.height !== shade.height) { cv.width = shade.width; cv.height = shade.height; }
      const world = () => g.setTransform(k, 0, 0, k, -T.x * k, -T.y * k), pixels = () => g.setTransform(1, 0, 0, 1, 0, 0);
      if (atlas) g.drawImage(shade, 0, 0);
      else {
        cart.cellP = cart.cellP || cart.cellD.map(d => new Path2D(d));
        world(); g.lineWidth = 1.6; g.lineJoin = "round";
        cart.cellP.forEach((p, i) => { g.fillStyle = g.strokeStyle = fillOf(i); g.fill(p); g.stroke(p); });
        pixels(); g.globalCompositeOperation = "hard-light"; g.globalAlpha = 0.44;
        g.drawImage(shade, 0, 0);
        g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      }
      if (cart.waterD) {
        g.save(); world(); g.clip(new Path2D(cart.waterD), "evenodd"); pixels();
        g.drawImage(!atlas && T.calm || T.sea, 0, 0); g.restore();
      }
    }
    function paintBase(atlas, fillOf) {
      const cv = document.getElementById("relief"), zoom = document.getElementById("reliefZoom");
      if (!cv || !HAS_CANVAS) return false;
      const C = cart, T = C.whole, kind = atlas ? "land" : "grey", live = !!(T && T[kind]);
      cv.style.display = live ? "" : "none"; zoom.style.display = "none"; _sharpen++;
      if (!live) { // flat colour until this genre has been shaded once
        if (T && C.busy !== kind) { C.busy = kind; inTurns(shadeTile(C, T, kind, RELIEF_W, RELIEF_H), () => cart === C, () => { C.busy = null; render(model, params); }); }
        return false;
      }
      composeBase(cv, T, atlas, fillOf);
      sharpen(zoom, kind, atlas, fillOf);
      return true;
    }
    // Shade one kind of raster for the ground `T` covers, strip by strip.
    function* shadeTile(C, T, kind, OW, OH) {
      const px = T.w / OW, rows = Math.max(8, Math.ceil(3e4 / OW)), shade = rasterOf(OW, OH), wet = kind === "grey" && px < BUILT ? "calm" : "sea", sea = T[wet] && (kind === "grey" || px >= BUILT) ? null : rasterOf(OW, OH); // close up the atlas has ships on its sea, and data has not
      const U = kind === "land" && px < BUILT ? yield* growBuilt(C.R, C.R.fields, C.sites, T.x - 0.5 * px, T.y - 0.5 * px, OW + 2, OH + 2, px) : null; // the town once for the tile, not once a strip
      // close up, the bare ground and open water of a view outlast the year: kept on this cart
      // for the last view only, strip by strip, so a dragged slider keeps what it finished
      const view = [T.x, T.y, T.w, OW, OH].join(), K = px >= BUILT ? null : C.keep && C.keep.view === view ? C.keep : (C.keep = { view, strips: {} });
      for (let at = 0; at < OH; at += rows) {
        const n = Math.min(rows, OH - at), V = { x: T.x, y: T.y + at * px, w: T.w, h: n * px };
        const keep = K && (K.strips[at] = K.strips[at] || {});
        if (U) U.row = at;
        shadeInto(shade, at, n, shadeRelief(C.R, C.sites, OW, n, kind === "grey", V, U, keep));
        if (sea) shadeInto(sea, at, n, shadeSea(C.R, C.sites, OW, n, V, U, keep));
        yield;
      }
      T[kind] = shade; if (sea) T[wet] = sea;
      return T;
    }
    // Zoomed past what the whole-map raster can carry, shade just the view at screen
    // resolution and show it when whole; any newer paint abandons the older one.
    // The aetherworks of a year: the last ones, with every later opening and collapse undone.
    function worksIn(epoch) {
      const works = new Set(model.regions.filter(r => r.refining > 0).map(r => r.id));
      model.events.filter(ev => ev.epoch > epoch).reverse().forEach(ev => { if (ev.type === "refinery_founded") works.delete(ev.region_id); else if (ev.type === "refinery_collapse") works.add(ev.region_id); });
      return works;
    }
    // how far from its square a town of `p` people is built up, in world units
    const townReach = (p, cap) => p < 60 ? 0 : Math.round(4 + 0.3 * Math.sqrt(p) + (cap ? 6 : 0));
    // Land follows the people: how far each town ploughs and builds this year, and how far
    // it did in the 75 years before. Steps of a twentieth, so small change repaints nothing.
    // Answers with a key for what the view can see of it.
    function tillFields(C, x, y, w, h) {
      const snaps = model.epochSnaps, e = clamp(scrubEpoch, 0, snaps.length - 1);
      const till = (k, id) => { const p = k < 0 ? 0 : snaps[k].pop[id]; return p < 60 ? 0 : Math.round(20 * Math.min(1, Math.pow(p / 6000, 0.4))) / 20; };
      const works = worksIn(e);
      return C.sites.map((s, i) => {
        const id = model.regions[i].id; s.till = till(e, id); s.was = Math.max(till(e - 1, id), till(e - 2, id), till(e - 3, id));
        const cap = !!model.regions[i].isCapital, size = (q) => townReach(q.pop[id], cap); s.spires = cap; s.town = size(snaps[e]); s.peak = Math.max(...snaps.map(size));
        s.stood = Math.max(...snaps.slice(s.town ? Math.max(0, e - 3) : 0, e).map(size), 0); // stone outlasts the plough: a dead town keeps its walls
        s.works = works.has(id) && s.town > 0; s.aerie = model.regions[i].isSkyport === 1; s.port = model.regions[i].isPort === 1; s.mine = s.town > 0 && snaps[e].E[id] >= 55;
        const m = 135 + 0.72 * s.peak; // as far as growBuilt lets a town's smoke reach
        return s.x > x - m && s.x < x + w + m && s.y > y - m && s.y < y + h + m ? [s.till, Math.max(s.till, s.was), s.town, Math.max(s.town, s.stood), s.peak, +s.works, +s.mine].join("/")
          : s.aerie && s.town ? "sky" : ""; // and a far landing ground still sends ships over
      }).join();
    }
    // Pixels to the unit in the picture sharpen() makes of the view, 0 when it makes none. Finer than BUILT
    // it has streets, roads and water in it, which the lines on the map must then give way to.
    const BUILT = 0.78;
    function sharpness(box) {
      if (!box || !cam) return 0;
      const w = Math.min(WX, cam.x + cam.w) - Math.max(0, cam.x), h = Math.min(WY, cam.y + cam.h) - Math.max(0, cam.y), k = box.width * (window.devicePixelRatio || 1) / cam.w;
      // the whole map keeps its plain drawing, however fine the screen
      if (k < 1.04 * RELIEF_W / WX || cam.w > 0.9 * WX) return 0;
      return k * Math.min(1, Math.sqrt(2.4e6 / (w * h * k * k))); // ponytail: 2.4 Mpx a view; move to a worker if 4K screens want more
    }
    let _sharpen = 0;
    function sharpen(cv, kind, atlas, fillOf) {
      const job = ++_sharpen, C = cart, box = mapBox();
      const show = () => { composeBase(cv, C.tile, atlas, fillOf); cv.style.display = ""; placeBase(); clipWet(); };
      if (C.tile && C.tile[kind]) show(); // still true ground, even if the view has moved on
      if (!box || !cam) return;
      const x = Math.max(0, cam.x), y = Math.max(0, cam.y), w = Math.min(WX, cam.x + cam.w) - x, h = Math.min(WY, cam.y + cam.h) - y;
      const k = sharpness(box);
      if (!k) {
        C.tile = C.keep = null; cv.style.display = "none"; clipWet();
        // the whole map shows the fields too: once a new year has rested, it is painted again behind the old one
        const whole = C.whole, sown = sownBy(C); if (kind === "land" && whole.sown !== sown) setTimeout(() => job === _sharpen && inTurns(shadeTile(C, { ...whole, sown }, kind, RELIEF_W, RELIEF_H), () => job === _sharpen && C === cart, (t) => { C.whole = t; composeBase(document.getElementById("relief"), t, atlas, fillOf); }), 300);
        return;
      }
      const OW = Math.round(w * k), OH = Math.round(h * OW / w);
      const T = C.tile && ["x", "y", "w"].every((q, i) => Math.abs(C.tile[q] - [x, y, w][i]) < 1e-6) && (C.tile.sea || C.tile.calm).width === OW ? C.tile : null;
      const sown = tillFields(C, x, y, w, h) + "|" + C.wires.filter(e => e.pts.some(p => p[0] > x - 20 && p[0] < x + w + 20 && p[1] > y - 20 && p[1] < y + h + 20)).map(e => e.a + ":" + e.b + e.cls).join() + "|" + C.R.railsKey; // and the lumen lines it can see, and the roads and railways
      if (C.laying || T && T[kind] && (kind === "grey" || T.sown === sown)) return; // a picture of railways about to move is not worth painting
      inTurns(shadeTile(C, { x, y, w, h: OH * w / OW, ...T, ...(kind === "land" && { sown }) }, kind, OW, OH), () => job === _sharpen && C === cart, (t) => { C.tile = t; show(); });
    }
    // Close up the water is painted with the land. Its line is drawn only where that picture
    // does not reach.
    function wetD() {
      const T = cart.tile, all = `M-20,-20H${WX + 20}V${WY + 20}H-20Z`;
      return mapMode === "atlas" && T && T.land && T.w / T.land.width < BUILT ? all + `M${T.x},${T.y}h${T.w}v${T.h}h${-T.w}Z` : all;
    }
    // whether that picture is all the view shows, edge to edge
    function painted() {
      const T = cart.tile, e = T && T.land ? T.w / T.land.width : 1; // give or take a pixel: its height is a whole number of them
      return !!(mapMode === "atlas" && cam && e < BUILT && T.x <= Math.max(0, cam.x) + e && T.y <= Math.max(0, cam.y) + e && T.x + T.w >= Math.min(WX, cam.x + cam.w) - e && T.y + T.h >= Math.min(WY, cam.y + cam.h) - e);
    }
    let tints = () => ""; // the towns from afar, as the last render would draw them
    const clipWet = () => {
      const p = document.querySelector("#wetClip path"), g = document.getElementById("tints"); if (p) p.setAttribute("d", wetD());
      if (g && !g.firstChild) g.innerHTML = tints(); // left out while the picture covered the view, and now it may not
    };
    // keep the rasters under the vector map at any pan or zoom
    function placeBase() {
      if (!cam || !HAS_CANVAS) return;
      for (const [id, T] of [["relief", cart && cart.whole], ["reliefZoom", cart && cart.tile]]) {
        const cv = document.getElementById(id); if (!cv || !T) continue;
        cv.style.left = 100 * (T.x - cam.x) / cam.w + "%"; cv.style.top = 100 * (T.y - cam.y) / cam.h + "%";
        cv.style.width = 100 * T.w / cam.w + "%"; cv.style.height = 100 * T.h / cam.h + "%";
      }
    }
    let _ruler = null;
    function textWidth(s, px, face) {
      if (HAS_CANVAS) { _ruler = _ruler || document.createElement("canvas").getContext("2d"); _ruler.font = `${px}px ${face}`; return _ruler.measureText(s).width; }
      return String(s).length * px * 0.5;
    }

    // ---- Lens classes: colour in steps, breaks where the data breaks ---------
    const DIVERGING = new Set(["delta", "elitedelta", "rankchurn", "growth"]);
    // Natural breaks over every epoch of the run, so scrubbing never reshuffles
    // the legend. Diverging lenses keep seven fixed, symmetric steps instead.
    function lensClasses(id, L, ctxs, regions) {
      if (!L.t) return null;
      const div = DIVERGING.has(id), all = [];
      for (const C of ctxs) for (const r of regions) all.push([clamp(L.t(r, C), 0, 1), parseFloat(L.value(r, C))]);
      let cuts;
      if (div) cuts = [1, 2, 3, 4, 5, 6].map(i => i / 7);
      else {
        const m = new Map(); for (const [t] of all) { const q = Math.round(t * 100) / 100; m.set(q, (m.get(q) || 0) + 1); }
        const xs = [...m.keys()].sort((a, b) => a - b), n = xs.length, K = Math.min(6, n);
        const w = [0], s = [0], s2 = [0];
        xs.forEach((x, i) => { const c = Math.sqrt(m.get(x)); w.push(w[i] + c); s.push(s[i] + c * x); s2.push(s2[i] + c * x * x); });
        const sse = (i, j) => { const W = w[j] - w[i], S = s[j] - s[i]; return s2[j] - s2[i] - S * S / W; };
        let D = xs.map((_, j) => sse(0, j + 1)); const B = [xs.map(() => 0)];
        for (let k = 1; k < K; k++) {
          const E = [], P = [];
          for (let j = 0; j < n; j++) { let b = Infinity, p = k; for (let i = k; i <= j; i++) { const v = D[i - 1] + sse(i, j + 1); if (v < b) { b = v; p = i; } } E.push(b); P.push(p); }
          D = E; B.push(P);
        }
        cuts = []; for (let k = K - 1, j = n - 1; k > 0; k--) { const p = B[k][j]; cuts.unshift((xs[p] + xs[p - 1]) / 2); j = p - 1; }
      }
      const k = cuts.length + 1, of = (t) => { let i = 0; while (i < cuts.length && t > cuts[i]) i++; return i; };
      const lo = Array(k).fill(Infinity), hi = Array(k).fill(-Infinity);
      for (const [t, v] of all) { const i = of(t); if (isFinite(v)) { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); } }
      return { k, of, lo, hi, div, color: (i) => rampColor(RAMPS[id], k === 1 ? 0.35 : i / (k - 1), div) };
    }

    // the marks actually drawn this frame, in world coords: what you can see is
    // exactly what you can click
    let drawnMarks = [];
    let keyPane = { open: false, top: 0 }; // the legend's key, as the reader left it: a redraw does not shut it
    const SYM_COLOR = { port: "#1c5679", refinery: "#22303a", gar: "#22303a", tower: "#5a3a78", ruin: "#4b4f52", deadhold: "#7a6f66", pass: "#6b4a2c", bridge: "#3b4650", peak: "#3a3532",
      sanct: "#6a4a9a", skyport: "#6a4a9a", dominion: "#3a3532", maelstrom: "#1c5679", freeport: "#22303a", sanctuary: "#8a6a10", camp: "#6b4a2c", still: "#66717a", evt: "#b3560c",
      healer: "#1f7a4d", waterworks: "#1f6f9e", wardstation: "#5b4a9a", counting_house: "#5b2a86", temple: "#6a4a9a", keep: "#22303a", library: "#38406e", guildhall: "#8a5426", market: "#96700a" };

    function render(model, params) {
      document.getElementById("chronText").innerHTML = chronicleArticleHTML(composeChronicle(model, params), model, params);
      document.getElementById("findingsText").innerHTML = findingsHTML(model, params);
      const lensId = LENSES[view] ? view : "wealth"; // an unknown lens (hand-edited hash) falls back
      const LENS = LENSES[lensId];
      const ramp = RAMPS[lensId]; // undefined for traj/biome — categoricals never dereference it
      // #63: two genres, one switch — atlas is the pen's map (no lens),
      // data is the lens (terrain demoted); the model is never touched
      const atlas = mapMode === "atlas";
      const poi = atlas || showPoi;
      // Hybrid semantic zoom (§2.5): geometric scaling rides the gesture; on settle
      // this re-render compensates label/glyph sizes by zc so they hold screen size,
      // and the declutter below re-runs at zc so MORE names win deeper in. zc is
      // EXACTLY 1 at fit/contain, so the default plate is unchanged.
      const zc = labelZoom();
      // Scrub-aware accessors: the stock fields read the selected epoch's
      // snapshot; derived layers always show the final state.
      const snaps = model.epochSnaps;
      const live = snaps[Math.max(0, Math.min(scrubEpoch, snaps.length - 1))];
      const maxBurden = Math.max(...model.regions.map(r => r.burden), 1e-9);
      // one context per epoch, so a lens can be read at any year of the run
      const mkC = (S) => {
        const RP = (reg) => S.pop[reg.id], RO = (reg) => S.occupied ? S.occupied[reg.id] : (reg.occupied ? 1 : 0);
        const dens = (reg) => (RP(reg) * (1 + reg.rural)) / (reg.area / 10000);
        return { live: S, snaps, RP, RO, dens, maxBurden,
          RW: (reg) => S.wealth[reg.id], RE: (reg) => S.E[reg.id], RA: (reg) => S.A ? S.A[reg.id] : reg.A,
          RB: (reg) => S.blight[reg.id], RG: (reg) => S.onGrid[reg.id], SE: (reg) => S.eliteShare[reg.id],
          TRIBV: (reg) => model.dominion ? (RO(reg) === 1 ? 3 : (reg.bloc === "crown" ? 1 : 2)) : 0,
          maxDensity: Math.max(...model.regions.map(dens), 1e-9) };
      };
      const C = mkC(live), { RP, RG, SE, RO } = C;
      const cellValue = (reg) => LENS.value(reg, C);
      ensureCart(model);
      ensureCam();
      layAgain(model);
      // u = world units per screen pixel: marks and type are set in pixels and
      // hold their size at any zoom or window width
      const box = mapBox(), fit = box ? clamp(box.width / 1050, 0.74, 1.12) : 1;
      const u = (box ? cam.w / box.width : cam.w / WX) * fit;
      const near = zc <= 0.55; // two steps in, a town shows its buildings
      const X = (p) => p.toFixed(1), at = (reg) => [reg.c[0], fy(reg.c[1])];
      const classes = atlas ? null : lensClasses(lensId, LENS, snaps.map(mkC), model.regions);
      const cellFill = (reg) => LENS.fill ? LENS.fill(reg, C) : classes.color(classes.of(clamp(LENS.t(reg, C), 0, 1)));
      const fills = model.regions.map(reg => atlas ? parchmentBiome(reg.biome) : cellFill(reg));
      cart.wires = !(atlas || view === "services" || view === "gap") ? [] : model.conduitEdges.slice(0, live.edgeCount).map(e => ({ a: e.a, b: e.b, cls: e.cls, pts: pylons(model.wire(e.a, e.b).map(flip), 17) }));
      if (cart.R) { cart.R.wires = cart.wires; cart.R.far = u >= 0.62; } // painted close up
      const lit = paintBase(atlas, (i) => LENS.cats ? wash(fills[i]) : fills[i]);
      placeBase();
      drawnMarks = [];

      const parts = [`<svg id="map" class="${lit ? "lit" : ""}" viewBox="${camViewBox()}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">`];
      parts.push(`<defs><clipPath id="landClip"><path d="M-20,-20H${WX + 20}V${WY + 20}H-20Z${cart.waterD}" clip-rule="evenodd"/></clipPath></defs>`);

      // the cells: hit targets always, flat colour only where no raster is lit
      model.regions.forEach((reg, i) => {
        const tt = model.settlements.find(s => s.regionId === reg.id);
        const dE = snaps.length > 1 ? SE(reg) - snaps[0].eliteShare[reg.id] : 0;
        const who = tt ? esc(tt.name) : "region " + reg.id;
        const tip = atlas ? who : `${who}: ${LENS.q}, ${esc(String(cellValue(reg)))}` +
          (reg.siteCharacter && reg.siteCharacter !== "none" && reg.siteCharacter !== "outpost" ? `, ${reg.siteCharacter}` : "") +
          (Math.abs(dE) >= 3 ? `, owners' row ${dE > 0 ? "+" : ""}${dE} since founding` : "");
        parts.push(`<path d="${cart.cellD[i]}" data-region="${reg.id}" fill="${fills[i]}"><title>${tip}</title></path>`);
      });
      if (!lit) cart.seaD.forEach(d => parts.push(`<path d="${d}" fill="#bcd9e4" fill-rule="evenodd"/>`));

      // contours belong to the plates about height; shaded relief carries the rest
      if (LENS.group === "THE LAND" && !atlas) model.contours.filter(cl => cl.level > model.seaLevel).forEach(cl => {
        const lv = (cl.level - model.seaLevel) / (100 - model.seaLevel);
        const d = cart.R ? (cart.iso = cart.iso || new Map()).get(cl.level) || (() => {
          const f = cart.R.h, v = 0.10 * lv + 0.95 * Math.pow(lv, 1.9);
          const s = rlContour(f, cart.R.W, cart.R.H, cart.R.cell, v).filter(r => Math.abs(rlArea(r)) > 260).map(r => ctD(r, true)).join("");
          cart.iso.set(cl.level, s); return s;
        })() : cl.segs.map(q => `M${X(q[0][0])},${X(fy(q[0][1]))}L${X(q[1][0])},${X(fy(q[1][1]))}`).join("");
        parts.push(`<path class="contour" d="${d}" fill="none" stroke="#5d5148" stroke-width="${(0.7 * u).toFixed(2)}" opacity="0.45" clip-path="url(#landClip)"/>`);
      });

      // ---- on the land: allegiance ribbons, borders, rivers ----
      const blocOf = (i) => { const r = model.regions[i]; return live.bloc ? live.bloc[r.id] : (RO(r) === 1 ? "dominion" : r.bloc); };
      parts.push(`<g clip-path="url(#landClip)">`);
      // The printed ink lies over the painting and gives way to it by degrees: `fade` is how much is left. Only
      // then do the lines need the clip, which keeps them whole where the painting has not come yet
      const built = atlas && !!cart.R && sharpness(box) > 1 / BUILT, fade = built ? ctFade(u) : 1, inTown = fade < 1, streets = built && u < 0.62;
      const over = (o, ...ids) => inTown && fade > 0.01 ? ids.map(id => `<use href="#${id}" opacity="${o.toFixed(3)}"/>`).join("") : "";
      const wide = Math.max(u, 0.35), becks = cart.brooks.map(b => b.pts.length < 2 ? "" : ribbon(b.pts, t => brookHalf(b.area, t) * wide)), broad = cart.rivers.map((ctr, ri) => ctr.length < 2 ? "" : ribbon(ctr, t => riverHalf(model.rivers[ri].flow, t) * wide));
      // a border that follows a river leaves the water its own colour
      if (inTown) parts.push(`<mask id="dry" maskUnits="userSpaceOnUse" x="0" y="0" width="${WX}" height="${WY}"><rect width="${WX}" height="${WY}" fill="#fff"/><path d="${becks.concat(broad).join("")}" fill="#000" stroke="#000" stroke-width="${(1.2 * u).toFixed(2)}"/></mask>`);
      parts.push(`<g${inTown ? ` mask="url(#dry)"` : ""}>`);
      const inner = cart.borders.edges.filter(e => !e.rim && e.regions.length === 2);
      const rival = inner.filter(e => blocOf(e.regions[0]) !== blocOf(e.regions[1]));
      if (atlas) { // the political-map convention: a tint hugging each frontier from inside
        const by = {};
        model.regions.forEach((_, i) => { (by[blocOf(i)] = by[blocOf(i)] || []).push(i); });
        for (const [bloc, ids] of Object.entries(by)) {
          const es = rival.filter(e => e.regions.some(i => blocOf(i) === bloc));
          if (!es.length || bloc === "ungoverned") continue;
          parts.push(`<clipPath id="bl-${bloc}">${ids.map(i => `<path d="${cart.cellD[i]}"/>`).join("")}</clipPath>`);
          parts.push(`<path class="ribbon" clip-path="url(#bl-${bloc})" d="${es.map(e => ctCurve([e.pts])).join("")}" fill="none" stroke="${BLOC_COLORS[bloc]}" stroke-width="${(17 * u).toFixed(1)}" opacity="${(0.2 + 0.22 * fade).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`);
        }
        parts.push(kyBorders(inner.filter(e => !rival.includes(e)).map(e => ctCurve([e.pts])).join(""), rival.map(e => ctCurve([e.pts])).join(""), u, inTown));
      } else {
        parts.push(`<path d="${inner.map(e => ctCurve([e.pts])).join("")}" fill="none" stroke="#fff" stroke-width="${(1.5 * u).toFixed(2)}" opacity="0.85" stroke-linejoin="round"/>`);
        if (lensId !== "bloc") parts.push(`<path d="${rival.map(e => ctCurve([e.pts])).join("")}" fill="none" stroke="#2c3a42" stroke-width="${(0.9 * u).toFixed(2)}" opacity="0.6" stroke-dasharray="${(6 * u).toFixed(1)} ${(2.5 * u).toFixed(1)}"/>`);
      }
      parts.push(`</g>`);
      // brooks: the small water that feeds them, and drains everywhere else. Up close water
      // is a surface between two banks; from afar it is a line of ink
      const wet = atlas ? "#" + [[0x8c, 0x43], [0xbc, 0x87], [0xcf, 0xa8]].map(([a, b]) => Math.round(a + (b - a) * fade).toString(16)).join("") : "#5b93ae";
      const brim = inTown ? ` stroke="#4f88a3" stroke-width="${(1.2 * u * (1 - fade)).toFixed(2)}"` : "";
      parts.push(`<clipPath id="wetClip"><path d="${wetD()}" clip-rule="evenodd"/></clipPath>${over(fade * fade, "tints") + over(fade, "inkWater")}<g${inTown ? ' clip-path="url(#wetClip)"' : ""}>`); // the tints go first, for the streets under them are finer than any line
      // the towns as tints, until the painting has their streets, and the water over them
      tints = () => !(atlas && cart.R && cart.R.fields) || inTown && fade <= 0.01 && painted() ? "" : ciDraw(cart, tillFields(cart, 0, 0, WX, WY), { u });
      parts.push(`<g id="tints">${tints()}</g><g id="inkWater">`);
      parts.push(`<g fill="${wet}" opacity="${(1 - 0.25 * fade).toFixed(2)}"${brim}>` + becks.map(d => d && `<path class="brook" d="${d}"/>`).join("") + `</g>`);
      // rivers: one tapered ribbon, spring thin and mouth broad, scaled by discharge
      broad.forEach(d => parts.push(`<path class="river" d="${d}" fill="${wet}"${brim}/>`));
      parts.push(`</g></g></g>`);

      // the shore: one fine line, drawn once
      cart.seaD.forEach(d => parts.push(`<path class="sea" d="${d}" fill="none" fill-rule="evenodd" stroke="#3f7f9d" stroke-width="${(1 * u).toFixed(2)}" stroke-linejoin="round"/>`));
      cart.lakeD.forEach(d => parts.push(`<path class="lake" d="${d}" fill="${lit ? "none" : "#bcd9e4"}" fill-rule="evenodd" stroke="#3f7f9d" stroke-width="${(0.9 * u).toFixed(2)}"/>`));

      if (inTown && lit) { // the streets go over the water; close up they are painted
        const deck = (more) => rlBridges(cart.R, cart.sites).map(([x, y, r, a]) => `M${(x - (r + more) * Math.cos(a)).toFixed(2)},${(y - (r + more) * Math.sin(a)).toFixed(2)}L${(x + (r + more) * Math.cos(a)).toFixed(2)},${(y + (r + more) * Math.sin(a)).toFixed(2)}`).join("");
        parts.push(`<g clip-path="url(#wetClip)"><path transform="translate(0.35,0.35)" d="${deck(-0.6)}" fill="none" stroke="#2f4f66" stroke-width="0.9" opacity="0.45"/><path class="span" d="${deck(0)}" fill="none" stroke="#94805f" stroke-width="0.95"/><path d="${deck(0.05)}" fill="none" stroke="#e6d8b6" stroke-width="0.6"/></g>`);
      }

      // ---- lines people made: roads by flow, the railways, the grid as a lit one ----
      const ink = { u, atlas, inTown }, ways = waysOf(model);
      const spurs = !(inTown && live.edgeCount) ? [] : cart.sites.flatMap(S => { const P = S.works && S.town && rlPlant(cart.R, S); return P ? [[[P.x, P.y], [S.x, S.y]]] : []; }); // where the lumen comes from
      parts.push(rdDraw(ways, ink), atlas && cart.R ? raDraw(cart.R, ink) : "", luDraw(cart.wires, spurs, ink), over(fade, "inkRoads", "inkRails", "inkLumen"));
      const arc = (p, q, k) => `M${X(p[0])},${X(p[1])}Q${X((p[0] + q[0]) / 2 + (q[1] - p[1]) * k)},${X((p[1] + q[1]) / 2 - (q[0] - p[0]) * k)} ${X(q[0])},${X(q[1])}`;
      if (atlas || view === "sky") { // S1: the skyway, a flight line over every wall
        const sp = model.regions.filter(r => r.isSkyport === 1);
        // once the painted ships are big enough to see, the drawn ones leave the sky to them
        const lived = model.settlements.map(s => ({ x: s.x, y: fy(s.y), r: ciMark(s.tier) * u }));
        for (let i = 0; i < sp.length; i++) for (let j = i + 1; j < sp.length; j++)
          parts.push(kySkylane(arc(at(sp[i]), at(sp[j]), 0.12), u, streets, lived));
      }
      if (view === "injustice" && !atlas) { // A1: the twins, same distance, different fate
        const F2 = getFindings(model);
        if (F2.twins) {
          const p = at(model.regions.find(r => r.id === F2.twins.shadow)), q = at(model.regions.find(r => r.id === F2.twins.open));
          parts.push(`<path class="twin" d="${arc(p, q, 0.1)}" fill="none" stroke="#b3560c" stroke-width="${(2 * u).toFixed(2)}" stroke-dasharray="${(7 * u).toFixed(1)} ${(4 * u).toFixed(1)}"/>`);
        }
      }
      // the terrain's own axes: drawn invisibly, for selection and for the names
      if (atlas) model.ridges.forEach(R => parts.push(`<path class="ridge" d="${ctD(R.pts.map(flip))}" fill="none" stroke="none"/>`));

      // ---- marks ----
      // names keep inside the view when their mark does, so the frame never cuts one off
      const seen = zc < 1 ? [cam.x, cam.y, cam.x + cam.w, cam.y + cam.h] : null, place = ctPlacer([0, 0, WX, WY], seen, u);
      // a name for the mark `of`, in view if the mark is
      const seatAt = (of, w, h, air, below, seats) => { const q = seats || ctSeats(of.x, of.y, of.r, h); return (seen && of.x > seen[0] && of.x < seen[2] && of.y > seen[1] && of.y < seen[3] && place.point(q, w, h, of, air, below, seen)) || place.point(q, w, h, of, air, below); };
      // a mark of the town `t` at x, y, or as far round the town as it takes to stand on land and clear of other marks
      const stood = [], dry = (x, y) => !cart.R || !cart.R.water[clamp(y / cart.R.cell | 0, 0, cart.R.H - 1) * cart.R.W + clamp(x / cart.R.cell | 0, 0, cart.R.W - 1)];
      const onLand = (t, x, y) => { if (atlas) for (const [e, r] of [[5, 11], [2, 9], [0, 0]]) for (const a of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].map(k => k * Math.PI / 6)) {
        const dx = x - t.x, dy = y - t.y, X = t.x + dx * Math.cos(a) - dy * Math.sin(a), Y = t.y + dx * Math.sin(a) + dy * Math.cos(a);
        if (Math.min(t.x, WX - t.x) < 40 * u && (X - t.x) * (WX / 2 - t.x) > 0 && Math.abs(Y - t.y) < 16 * u) continue; // by the frame the only room for the name is on this side
        if (X > 8 * u && Y > 8 * u && X < WX - 8 * u && Y < WY - 8 * u && [[0, 0], [e, 0], [-e, 0], [0, e], [0, -e]].every(([p, q]) => dry(X + p * u, Y + q * u)) && !stood.some(q => Math.hypot(q[0] - X, q[1] - Y) < r * u)) return [X, Y]; } return [x, y]; };
      const mark = (sym, kind, id, x, y, o) => {
        o = o || {}; const s = u * (o.size || 1);
        const ring = o.held && o.held !== "none" ? `<circle class="gatering" r="7.4" fill="none" stroke="${BLOC_COLORS[o.held]}" stroke-width="1.3"/>` : "";
        const worn = o.worn ? `<circle r="6.6" fill="none" stroke="#b0432e" stroke-width="1.2" stroke-dasharray="2.4 2.4"/>` : "";
        parts.push(ctSymbol(sym, (o.cls || sym) + (o.worn ? " decayed" : ""), x, y, s, o.worn ? "#b0432e" : SYM_COLOR[sym], o.rot, ring + worn + (o.tip ? `<ellipse rx="7" ry="7" fill="#fff" fill-opacity="0" data-region="${o.at}"><title>${o.tip}</title></ellipse>` : "")));
        if (kind) drawnMarks.push({ kind, id, x, y });
        place.mark(x, y, 6 * s, o.own === undefined ? kind + id : o.own); // a town's own marks carry its region
        stood.push([x, y]);
      };
      const zoomer = box && document.querySelector(".hud-zoom"); // no name hides under the zoom buttons
      if (zoomer) { const z = zoomer.getBoundingClientRect(), k = cam.w / box.width; place.reserve(cam.x + (z.left - box.left) * k, cam.y + (z.top - box.top) * k, cam.x + (z.right - box.left) * k, cam.y + (z.bottom - box.top) * k); }
      const names = []; // [text, x, y, style, owner] queued by importance

      // settlements first: everything else yields to them
      const townR = (s) => ciMark(s.tier) * u;
      const epoch = Math.min(scrubEpoch, snaps.length - 1), fallen = model.regions.filter(r => !r.settled && r.abandonedEpoch >= 0);
      // a town that has since died still stands in the years it was lived in
      const towns = model.settlements.concat(fallen.filter(r => epoch < r.abandonedEpoch).map(r => ({ regionId: r.id, name: r.placeName, tier: RP(r) > 2000 ? "works-town" : "frontier-post", x: r.c[0], y: r.c[1] })))
        .map(s => ({ s, reg: model.regions[s.regionId], x: s.x, y: fy(s.y), r: townR(s) }));
      // close enough to see the streets, the dot shrinks to the square and marks and names keep outside the town
      if (streets) tillFields(cart, 0, 0, WX, WY);
      if (streets) towns.forEach(t => { t.dot = (ciMark(t.s.tier, true) * (1 - fade) + ciMark(t.s.tier) * fade) * u; t.r = Math.max(t.r, 0.8 * townReach(snaps[epoch].pop[t.reg.id], t.reg.isCapital)); });
      towns.forEach(t => place.mark(t.x, t.y, t.r, t.reg.id));
      const plants = new Map(), pads = new Map(); // the aetherworks and landing grounds as drawn, for the marks and the names to keep off
      if (streets) cart.sites.forEach((s, i) => { const P = s.works && rlPlant(cart.R, s), A = s.aerie && s.town && rlAerie(cart.R, s), id = model.regions[i].id; if (P) { plants.set(id, P); place.mark(P.x, P.y, 11, id); } if (A) { pads.set(id, A); place.mark(A.x, A.y, 8, id); } });
      const FACE = { town: "'Alegreya Sans'", relief: "Marcellus" };
      const along = (cls, id, str, pts, px, track, dy, into, view, avoid, on, most) => { // `view` null seats it anywhere on the map
        const caps = cls === "n-relief", face = caps ? FACE.relief : "Alegreya", w = (textWidth(caps ? str.toUpperCase() : str, px, face) + str.length * track) * u * 1.05;
        const fit = cls === "n-sea" ? 0.96 : 0.9, s = place.along(pts, w, px * u, fit, view === undefined ? seen : view, avoid, on, most) || (view === undefined && seen && place.along(pts, w, px * u, fit, null, null, on)); if (!s) return false;
        into.push(`<defs><path id="${id}" d="${ctD(ctSmooth(ease(s), 2, false).map(p => [p[0] / u, p[1] / u]))}"/></defs><text class="${cls}" transform="scale(${u.toFixed(5)})" font-size="${px}" letter-spacing="${track}" stroke-width="2.4" dy="${dy}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(str)}</textPath></text>`);
        return true;
      };
      const ease = (pts) => { let p = pts; for (let k = 0; k < 6; k++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q); return p; };
      const aside = (c, o) => c.map((q, k) => { // the same line, `o` px below it as it reads
        const a = c[Math.max(0, k - 1)], b = c[Math.min(c.length - 1, k + 1)], s = (b[0] < a[0] ? -1 : 1) * o * u / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
        return [q[0] - (b[1] - a[1]) * s, q[1] + (b[0] - a[0]) * s];
      });
      const late = []; // line names, drawn over the marks
      const out = (a, b, k) => Math.max(a[k], b[k]) <= seen[k] || Math.min(a[k], b[k]) >= seen[k + 2]; // a stretch the view does not touch is not worth dividing
      const dots = (ps) => ps.flatMap(p => seen ? p.flatMap((a, i) => { const b = p[i + 1]; return !b ? [a] : out(a, b, 0) || out(a, b, 1) ? [] : pylons([a, b], 6 * u).slice(0, -1); }) : pylons(p, 6 * u)).filter(q => !seen || q[0] > seen[0] && q[0] < seen[2] && q[1] > seen[1] && q[1] < seen[3]), frontier = dots(rival.map(e => e.pts));
      const beside = (t, k) => { const s = (k ? -1 : 1) * (t.r + 8 * u), x = t.x + s; return [x < 9 * u || x > WX - 9 * u ? t.x - s : x, Math.min(t.y + t.r + 5 * u, WY - 8 * u)]; };
      const townOf = (reg) => towns.find(t => t.reg.id === reg.id) || { x: reg.c[0], y: fy(reg.c[1]), r: 2 * u };

      if (atlas) {
        model.peaks.forEach(pk => { if (!cart.R || !cart.R.water[((fy(pk.y) / 2) | 0) * cart.R.W + ((pk.x / 2) | 0)]) mark("peak", null, 0, pk.x, fy(pk.y), { size: 0.9 }); });
        model.passes.forEach((p, i) => {
          const R = model.ridges.find(r => r.id === p.ridgeId); if (R && R.maxElev < 60) return;
          let k = 0, bd = Infinity; (R ? R.pts : []).forEach((q, j) => { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; k = j; } });
          const a = R && R.pts[Math.max(0, k - 1)], b = R && R.pts[Math.min(R.pts.length - 1, k + 1)];
          mark("pass", "pass", i, p.x, fy(p.y), { held: p.heldBy, worn: p.condition !== undefined && p.condition < 0.7, size: 0.75, rot: a ? Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI : 0 });
          if (poi) names.push([p.name, p.x, fy(p.y), "relief-pt", "pass" + i]);
        });
      }
      const toShore = (P) => { // the redrawn coast moved a little; quays move with it
        let p = flip(P), bd = Infinity;
        if (cart.R) for (const q of cart.shoreline) { if (q[0] < 1 || q[1] < 1 || q[0] > WX - 1 || q[1] > WY - 1) continue; const d = Math.hypot(q[0] - P[0], q[1] - fy(P[1])); if (d < bd) { bd = d; p = q; } }
        return p;
      };
      // from afar a town has at most two marks besides its dot, the rarest first; close up it has them all
      const works = worksIn(epoch), few = (reg, kind) => !atlas || near || [model.sanctuary && model.sanctuary.regionId === reg.id && "sanctuary", works.has(reg.id) && "refinery", reg.isSkyport === 1 && "skyport", model.dominion && model.dominion.foothold === reg.id && "dominion", reg.isPort === 1 && "port"].filter(Boolean).slice(0, 2).includes(kind);
      model.regions.filter(r => r.isPort === 1).forEach((reg, i) => {
        let p = toShore(reg.shorePt);
        const t = townOf(reg), away = Math.hypot(p[0] - t.x, p[1] - t.y), need = t.r + 8 * u;
        if (!few(reg, "port")) return;
        if (away < need) p = onLand(t, t.x + (p[0] - t.x || 1) / (away || 1) * need, t.y + (p[1] - t.y) / (away || 1) * need);
        mark("port", "port", i, clamp(p[0], 8 * u, WX - 8 * u), clamp(p[1], 8 * u, WY - 8 * u), { held: reg.heldBy, own: reg.id });
      });
      if (poi) {
        model.bridges.forEach((b, i) => { // the span stands on the bed, square to the stream
          const c = cart.rivers[model.rivers.findIndex(rv => rv.id === b.riverId)] || [];
          let k = -1, bd = Infinity; c.forEach((q, j) => { const d = Math.hypot(q[0] - b.x, q[1] - fy(b.y)); if (d < bd) { bd = d; k = j; } });
          const p = k >= 0 ? c[k] : [b.x, fy(b.y)], F = cart.R && cart.R.fields, q = F && Math.min(cart.R.H - 1, p[1] / cart.R.cell | 0) * cart.R.W + Math.min(cart.R.W - 1, p[0] / cart.R.cell | 0);
          if (atlas && !near && F && F.who[q] >= 0 && F.eff[q] < cart.sites[F.who[q]].town) return; // in a town it is one of its streets
          const a = c[Math.max(0, k - 1)] || p, z = c[Math.min(c.length - 1, k + 1)] || p;
          mark("bridge", "bridge", i, p[0], p[1], { held: b.heldBy, worn: b.condition !== undefined && b.condition < 0.7, size: 0.8, rot: Math.atan2(z[1] - a[1], z[0] - a[0]) * 180 / Math.PI + 90 });
        });
        model.regions.filter(r => r.hasTower === 1).forEach((reg, i) => mark("tower", "tower", i, reg.towerPt[0], fy(reg.towerPt[1])));
        model.ruins.forEach((r, i) => { const p = model.regions[r.regionIdx].wildPt; mark("ruin", "ruin", i, p[0], fy(p[1])); });
        fallen.forEach((r, i) => epoch >= r.abandonedEpoch && mark("deadhold", "deadhold", i, r.c[0], fy(r.c[1]), { size: 0.8 }));
        model.sanctionedSites.forEach((s, i) => mark("sanct", "sanct", i, s.x, fy(s.y)));
        if (model.maelstrom) mark("maelstrom", "maelstrom", 0, clamp(model.maelstrom.x, 14, WX - 14), clamp(fy(model.maelstrom.y), 14, WY - 14), { size: 1.4 });
        if (model.freeport) {
          const reg = model.regions.find(r => r.id === model.freeport.regionId), Q = reg.shorePt ? toShore(reg.shorePt) : at(reg);
          const x = clamp(Q[0], 8 * u, WX - 8 * u), y = clamp(Q[1] + (reg.isPort === 1 ? 15 * u : 0), 8 * u, WY - 8 * u);
          mark("freeport", "freeport", 0, x, y);
          names.push([model.freeport.name, x, y, "minor", "freeport0"]);
        }
        if (model.sanctuary) {
          const { x, y: up, name } = model.sanctuary, y = fy(up), t = towns.find(t => Math.hypot(t.x - x, t.y - y) < 6 * u), own = t ? t.reg.id : "sanctuary0"; // in a town, it is one of the town's marks
          mark("sanctuary", "sanctuary", 0, x, y, { own });
          names.push([name, x, y, "minor", own]);
        }
      }
      // beside the town: the works, the aerie, the Dominion's flag
      model.regions.filter(r => works.has(r.id)).forEach(reg => {
        const P = plants.get(reg.id), t = townOf(reg), [x, y] = P ? [P.x, P.y - 11 - 9 * u] : onLand(t, ...beside(t, 0)); if (few(reg, "refinery")) mark("refinery", "refinery", reg.id, x, y, { own: reg.id });
      });
      if (atlas || poi || view === "sky") model.regions.filter(r => r.isSkyport === 1).forEach(reg => { const t = townOf(reg), P = pads.get(reg.id), [x, y] = P ? [P.x, P.y - 5 - 9 * u] : onLand(t, ...beside(t, 1)); if (few(reg, "skyport")) mark("skyport", "skyport", reg.id, x, y, { own: reg.id }); });
      if (model.dominion && few(model.regions[model.dominion.foothold], "dominion")) { const f = townOf(model.regions[model.dominion.foothold]); mark("dominion", null, 0, ...onLand(f, f.x + 4 * u, f.y - f.r - 8 * u), { own: model.dominion.foothold }); }

      // once a town is big enough to carry them, its buildings: a short row under the dot, the rarest first,
      // and each says its name when pointed at
      const inst = lensId === "sitechar" || lensId === "finance";
      const housed = poi && near && (!atlas || u < 0.54);
      const inWay = !(housed && streets) ? [] : [[plants.values(), 11, 2], [pads.values(), 6, 2], [cart.R.halts || [], 5, 2], [dots(cart.wires.map(e => e.pts)).map(([x, y]) => ({ x, y })), 0, 0.5]].flatMap(([l, r, bad]) => [...l].map(q => [q.x, q.y, r, bad])); // works, landing grounds, stations, lumen lines
      if (housed || (inst && !atlas)) towns.forEach(t => {
        const reg = t.reg, row = [];
        if (housed) model.facilities.filter(f => f.regionId === reg.id).forEach(f => row.push([f.type, "fac", null]));
        if (housed && model.garrisons.some(g => g.regionId === reg.id)) row.push(["gar", "gar", "garrison"]);
        const have = reg.structures || [];
        ["counting_house", "temple", "keep", "library", "guildhall", "market"].filter(k => have.includes(k)).forEach(k => row.push([k, "struct", null]));
        if (housed) {
          if (model.camps.some(c => c.regionId === reg.id)) row.push(["camp", "camp", "camp"]);
          if (reg.stillair === 1) row.push(["still", "still", "still"]);
          if (reg.eventType !== "none" && reg.eventEpoch <= Math.min(scrubEpoch, snaps.length - 1)) row.push(["evt", "evt", "event"]);
        }
        const telling = ["counting_house", "temple", "library", "guildhall", "still", "gar", "keep", "evt", "healer", "wardstation", "waterworks", "camp", "market"];
        if (!atlas && !inst) telling.unshift("healer", "waterworks", "wardstation", "gar"); // on a data plate, the services it was asked for
        row.sort((a, b) => telling.indexOf(a[0]) - telling.indexOf(b[0])).splice(near ? 4 : 3);
        // over the town when it has more in its way below: water, a mark, the works, a landing ground, a station, a lumen line
        const foot = t.r * (streets ? 1.3 : 1) + (streets ? 9 : 19) * u, seat = (i) => t.x + (i - (row.length - 1) / 2) * 13 * u;
        const met = (y) => (y < 8 * u || y > WY - 8 * u ? 99 : 0) + row.filter((_, i) => !dry(seat(i), y)).length * 2 + inWay.concat(stood.map(q => [...q, 5 * u, 2])).filter(([X, Y, r]) => Math.abs(X - t.x) < 6.5 * u * row.length + r && Math.abs(Y - y) < 6 * u + r).reduce((a, q) => a + q[3], 0);
        const y = t.y + (atlas && met(t.y - foot) < met(t.y + foot) ? -foot : foot); // over the town when less is in its way there
        row.forEach(([sym, cls, kind], i) => mark(sym, kind, reg.id, seat(i), y, { cls, size: 0.85, at: reg.id, own: reg.id, tip: MARK_NAMES[sym][0].toUpperCase() + MARK_NAMES[sym].slice(1) }));
      });

      const RANK = { metropolis: 0, city: 1, "works-town": 2, "frontier-post": 3 }, SIZE = [21, 16.5, 14, 12.5], CLS = ["cap", "city", "town", "post"];
      const byRank = towns.slice().sort((a, b) => RANK[a.s.tier] - RANK[b.s.tier] || RP(b.reg) - RP(a.reg));
      const showVal = !atlas && SHOW_NUMBERS && !LENS.cats; // a category is read from the legend
      // railways, highways and rivers: how much of them a name `w` wide and `h` high at a seat lies on
      const evenly = (ps) => [...new Map(ps.map(p => [Math.round(p[0] / (6 * u)) + "," + Math.round(p[1] / (6 * u)), p])).values()]; // a line of many points is no worse than one of few
      const trunks = atlas && cart.R ? evenly(dots([...raLines(cart.R).map(l => l.pts), ...ways.filter(e => e.cls === "highway").map(e => e.pts), ...cart.rivers]).concat((cart.R.halts || []).flatMap(h => [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].map(([x, y]) => [h.x + x * u, h.y + y * u])))) : [], edge = (x, w, a) => a === "start" ? x : a === "end" ? x - w : x - w / 2;
      const crossed = (t, x, y, a, w, h) => { const l = edge(x, w, a); return (t.by = t.by || trunks.filter(p => Math.abs(p[0] - t.x) < t.r + w + 3 * h && Math.abs(p[1] - t.y) < t.r + 3 * h)).filter(p => p[0] > l - 2 * u && p[0] < l + w + 2 * u && p[1] > y - 0.75 * h && p[1] < y + 0.25 * h).length; };
      const seatTown = (t, was) => { // `was`: its seat so far, for which it gets one off those lines, or null
        const k = RANK[t.s.tier], h = SIZE[k] * u, w = textWidth(t.s.name, SIZE[k], FACE.town) * u * (k < 2 ? 1.1 : 1.04), sit = (out, air, most) => seatAt({ ...t, own: t.reg.id }, w, h, air, showVal ? 12.5 * u : 0, ctSeats(t.x, t.y, t.r * out, h, w).filter(q => !was || crossed(t, ...q, w, h) <= most));
        if (was) {
          const on = crossed(t, was.x, was.y, was.anchor, w, h); if (!on) return null;
          const all = place.held(), l = edge(was.x, w, was.anchor); place.put(all.filter(b => Math.abs(b[0] - l) + Math.abs(b[1] - was.y + 0.78 * h) > 1e-6)); const got = [0, on / 2].reduce((got, most) => got || sit(1, 7, most) || sit(1, 4, most) || sit(1 + 8 * u / t.r, 4, most) || sit(1 + 16 * u / t.r, 4, most), null), x = got && edge(got.x, w, got.anchor);
          if (got && !(seen && (x > seen[2] || x + w < seen[0] || got.y > seen[3] || got.y < seen[1]))) return got;
          place.put(all); return null; // nor does it leave the view
        }
        // a town takes a tighter seat before it goes without. The capital is always named: a step further out, or over the clutter if it must
        const seat = (k < 3 || atlas || zc < 1 ? sit(1, 7) : null) || (k < 3 ? sit(1, 2) || sit(0.8, 2) || sit(1, 0.5) || sit(0.8, 0.5) : null) || (k ? null : [1.4, 2, 3, 5, 8].reduce((got, m) => got || sit(m, 2), null)); if (seat || k) return seat;
        const left = t.x > WX / 2, x = t.x + (left ? -1 : 1) * (t.r + h * 0.22), y = t.y + h * 0.12; place.reserve(left ? x - w : x, y - h * 0.8, left ? x : x + w, y + h * 0.25);
        return { x, y, anchor: left ? "end" : "start" };
      };
      const townSeat = new Map(), seatTowns = (list) => { // those that found no room pick first the next time round, and the best round stands
        const bare = place.held(), gone = (m) => list.filter(t => !m.get(t)), loss = (m) => gone(m).reduce((a, t) => a + [1e6, 1e4, 1e2, 1][RANK[t.s.tier]], 0);
        let order = list, best = null, held = bare;
        for (let k = 0; k < 6; k++) {
          place.put(bare); const m = new Map(order.map(t => [t, seatTown(t)]));
          if (!best || loss(m) < loss(best)) { best = m; held = place.held(); }
          const out = gone(m); if (!out.length) break;
          order = order.filter(t => !RANK[t.s.tier]).concat(out, order.filter(t => RANK[t.s.tier] && !out.includes(t))); // after the capital
        }
        place.put(held); best.forEach((seat, t) => townSeat.set(t, seat));
        list.forEach(t => { const was = townSeat.get(t), got = was && seatTown(t, was); if (got) townSeat.set(t, got); }); // all are seated: now those on a line move off it if there is room, so none is lost for it
      };
      // towns pick their seats before mountains and rivers do: those have a whole line to look
      // along, and must not move a town about when the view moves them. The least places wait
      // a range is lettered on its crest, or alongside where summits and passes hold the crest
      const letterRanges = () => atlas && model.ridges.forEach((R, i) => {
        if (!(R.name && !R.isSpur || near)) return;
        const c = ease(R.pts.map(flip)), T = cart.R, ashore = (p) => !T || !T.water[clamp(p[1] / T.cell | 0, 0, T.H - 1) * T.W + clamp(p[0] / T.cell | 0, 0, T.W - 1)];
        const flanks = [5, 20, -12, 30, -22, 42, -34, 56, -48].map(o => aside(c, o));
        // clear of the coloured frontiers first, over them only if it must; in view before out of it
        [[seen, 0], [seen, 99], ...(seen ? [[null, 0], [null, 99]] : [])].some(([view, most]) => flanks.some(q => along("n-relief", "rdg" + i, `${R.name} ${R.kind}`, q, 15, 3.4, 0, late, view, frontier, ashore, most)));
      });
      const upTo = (k) => byRank.filter(t => RANK[t.s.tier] <= k);
      if (seen) { seatTowns(upTo(2)); letterRanges(); }
      else { // the whole map holds still, so there a range chooses first: clear of where the towns would like to be, or of the cities only, if no town is left bare by it
        const bare = place.held(), named = () => [...townSeat.values()].filter(Boolean).length;
        const round = (k) => {
          place.put(bare); late.length = 0; seatTowns(upTo(k)); const n = place.held().length;
          letterRanges(); place.put(bare.concat(place.held().slice(n))); seatTowns(upTo(2));
          return { towns: named(), late: late.slice(), held: place.held(), seats: [...townSeat] };
        };
        const wide = round(2);
        if (atlas && wide.late.length < model.ridges.filter(R => R.name && !R.isSpur).length) {
          const tight = round(1);
          if (tight.late.length <= wide.late.length || tight.towns < wide.towns) { place.put(wide.held); late.splice(0, late.length, ...wide.late); wide.seats.forEach(([t, seat]) => townSeat.set(t, seat)); }
        }
      }
      towns.forEach(({ s, reg, x, y, r, dot }) => parts.push(ciDot(s.tier, RG(reg), x, y, dot || r, u)));

      // ---- names, by importance; a name without clear ground is left off ----
      const textAt = (cls, str, seat, px, extra) => `<text class="${cls}" x="${X(seat.x)}" y="${X(seat.y)}" font-size="${(px * u).toFixed(2)}" text-anchor="${seat.anchor}" stroke-width="${(2.6 * u).toFixed(2)}"${extra || ""}>${esc(str)}</text>`;
      const nameTown = (t) => {
        const k = RANK[t.s.tier], px = SIZE[k], h = px * u, val = showVal ? String(cellValue(t.reg)) : "", vh = 12.5 * u;
        const seat = townSeat.get(t);
        if (seat) parts.push(textAt("placename n-" + CLS[k], t.s.name, seat, px));
        if (showVal) {
          const v = seat ? { x: seat.x, y: seat.y + vh * 0.98, anchor: seat.anchor }
            : seatAt({ ...t, own: t.reg.id }, textWidth(val, 12.5, FACE.town) * u, vh, 2) || { x: t.x, y: t.y + t.r + vh, anchor: "middle" };
          parts.push(textAt("cellval", val, v, 12.5));
        }
      };
      const posts = byRank.filter(t => RANK[t.s.tier] === 3);
      if (showVal) seatTowns(posts); // their numbers are wanted before the sea's name
      byRank.filter(t => showVal || !posts.includes(t)).forEach(nameTown);
      if (showVal) model.regions.forEach(reg => { // land without a town still has its number
        if (!towns.some(t => t.reg.id === reg.id)) parts.push(textAt("cellval", String(cellValue(reg)), { x: reg.c[0], y: fy(reg.c[1]), anchor: "middle" }, 12.5));
      });
      parts.push(...late);
      // open water is named across its widest clear reach
      if (atlas || poi || !near) model.seaShapes.forEach((S, si) => {
        if (!S.name) return;
        let best = null;
        if (cart.R) {
          const R = cart.R, w = textWidth(S.name, 21, "Alegreya") * u + S.name.length * 3 * u;
          const outer = S.outer.map(flip), dist = cart.seaDist = cart.seaDist || (() => { const o = new Float32Array(R.W * R.H); for (let y = 0; y < R.H; y++) { let run = 0; for (let x = 0; x < R.W; x++) { run = R.water[y * R.W + x] ? run + 1 : 0; o[y * R.W + x] = run; } } return o; })();
          for (let y = 14; y < R.H - 10; y += 4) for (let x = 0; x < R.W; x += 4) {
            const run = dist[y * R.W + x] * R.cell; if (run < w * 1.1) continue;
            const up = dist[(y - 9) * R.W + x] * R.cell, dn = dist[(y + 7) * R.W + x] * R.cell; if (Math.min(up, dn) < w * 1.05) continue;
            const cx = x * R.cell - run / 2, cy = y * R.cell, sc = Math.min(run, 700) - 0.4 * Math.abs(cx - WX / 2) * 0.2;
            if ((!best || sc > best[2]) && pointInRing(cx, cy, outer)) best = [cx, cy, sc, w];
          }
        } else { const n = S.outer.length; best = [S.outer.reduce((a, p) => a + p[0], 0) / n, S.outer.reduce((a, p) => a + fy(p[1]), 0) / n, 0, 200]; }
        if (best) along("n-sea", "sealbl" + si, S.name, [[best[0] - best[3] * 0.6, best[1] + 5 * u], [best[0], best[1] - 5 * u], [best[0] + best[3] * 0.6, best[1] + 5 * u]], 21, 3, 5, parts);
      });
      const ashore = (pts, ok) => { // a river's stretches on land, longest first: a name out on a lake reads as the lake's
        const runs = [[]]; for (const [k, p] of pts.entries()) { if (!ok(k / (pts.length - 1)) || cart.R && cart.R.water[(p[1] / cart.R.cell | 0) * cart.R.W + (p[0] / cart.R.cell | 0)]) runs.push([]); else runs[runs.length - 1].push(p); }
        return runs.filter(r => r.length > 2).sort((a, b) => b.length - a.length);
      };
      // a river's name keeps off every line that people made, on its other bank if need be, and over as few as can be if it must
      const roads = (track) => model.roadEdges.filter(e => (e.cls === "track") === track).map(e => routeOf(e.a, e.b));
      const loud = dots([...cart.wires.map(e => e.pts), ...(cart.R ? raLines(cart.R).map(l => l.pts) : []), ...roads(false)]), made = loud.concat(frontier, dots(roads(true)));
      const water = cart.rivers.concat(cart.brooks.map(b => b.pts)).filter(w => w.length > 1).flatMap(w => dots([w]).map(q => [q[0], q[1], w]));
      if (poi || atlas) cart.rivers.forEach((pts, i) => {
        const RV = model.rivers[i], str = RV.kind === "River" ? "the " + RV.name : RV.name + " " + RV.kind, half = (t) => riverHalf(RV.flow, t);
        const bank = Math.max(0, half(0.7) * wide / u - 2), all = made.concat(water.filter(q => q[2] !== pts)); // off the water where it is broad
        // where it is a river first; its headwaters, a hairline that could be any brook, only for want of that
        const [main, rest] = [(t) => half(t) >= 0.5 * half(1), () => true].map(ok => { const runs = ashore(pts, ok).map(r => ease(ease(r))); return [-bank, 21 + bank].flatMap(o => runs.map(r => aside(r, o))); }), tries = [[all, 0], [made, 0], [loud, 0], [loud, 10]]; // and over two lines at most: where only they keep it from the broad river, it is left out
        const lay = (list) => list.some(([runs, view, lines, most]) => runs.some(r => along("n-river", "rvl" + i, str, r, 14, 0.6, -5, parts, view, lines, null, most)));
        const held = place.held(), broadly = (view) => { const some = main.some(r => along("n-river", "", str, r, 14, 0.6, -5, [], view, loud, null, 999)); place.put(held); return some; };
        lay(tries.map(t => [main, seen, ...t])) || !broadly(seen) && lay(tries.map(t => [rest, seen, ...t])) || lay([[main, null, loud, 10]]) || !broadly(null) && lay([[rest, null, loud, 10]]);
      });
      const still = model.regions.filter(r => r.stillair === 1);
      if (poi && model.stillName && still.length) names.push([model.stillName, still.reduce((a, r) => a + r.c[0], 0) / still.length, fy(still.reduce((a, r) => a + r.c[1], 0) / still.length), "minor", null]);
      // country has no mark: its name lies on it, far from any town or town's name and off the frontiers, or it is left out
      const openSeats = (x, y, w, h) => {
        const rings = still.map(r => r.ring.map(flip)), [X0, X1, Y0, Y1] = [0, 1].flatMap(k => [Math.min, Math.max].map(m => m(...rings.flat().map(p => p[k])))), step = Math.max(10 * u, (X1 - X0) / 20, (Y1 - Y0) / 20), held = place.held(), out = [];
        for (let sy = Y0; sy < Y1; sy += step) for (let sx = X0; sx < X1; sx += step) if (rings.some(r => pointInRing(sx, sy, r))) out.push([sx, sy, "middle"]);
        const off = (b, x, y, air) => Math.hypot(Math.max(b[0] - x, x - b[2], 0), Math.max(b[1] - y, y - b[3], 0)) > air;
        return out.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y)).filter(([sx, sy]) => {
          const b = [sx - w / 2, sy - 0.7 * h, sx + w / 2, sy + 0.2 * h];
          return towns.every(t => off(b, t.x, t.y, t.r + 44 * u)) && frontier.every(q => off(b, q[0], q[1], 11 * u)) && !held.some(o => b[0] < o[2] + 30 * u && b[2] > o[0] - 30 * u && b[1] < o[3] + 30 * u && b[3] > o[1] - 30 * u);
        });
      };
      const inTowns = names.filter(n => n[4] === null || towns.some(t => t.reg.id === n[4])), nameSpot = ([str, x, y, cls, own]) => {
        const h = 12 * u, w = textWidth(str, 12, FACE.town) * u * 1.04, t = towns.find(t => t.reg.id === own), T = t && townSeat.get(t), k = t && SIZE[RANK[t.s.tier]] * u;
        // a name for something in a named town goes under or over the town's,
        // for on the other side of the dot it would be a second town
        const seats = own === null ? openSeats(x, y, w, h) : T ? [[T.x, T.y + 0.22 * k + 4.2 * u + 0.78 * h, T.anchor], [T.x, T.y - 0.78 * k - 4.2 * u - 0.22 * h, T.anchor]] : null;
        const seat = seatAt({ x, y, r: own === null ? Infinity : t ? t.r : 6 * u, own }, w, h, own === null ? 12 : 7, 0, seats); if (seat) parts.push(textAt("n-" + cls, str, seat, 12));
      };
      names.filter(n => !inTowns.includes(n)).forEach(nameSpot);
      if (!showVal) { seatTowns(posts); posts.forEach(nameTown); }
      inTowns.forEach(nameSpot);

      // ---- what the reader has picked ----
      if (inspectId >= 0 && inspectId < model.regions.length)
        parts.push(`<path class="sel" d="${cart.cellD[inspectId]}" fill="none" stroke="#b14a36" stroke-width="${(2.6 * u).toFixed(2)}" stroke-linejoin="round"/>`);
      if (selFeat) {
        const k = selFeat.kind, id = selFeat.id;
        const line = k === "ridge" ? (model.ridges.find(r => r.id === id) || { pts: [] }).pts.map(flip)
          : k === "river" ? cart.rivers[model.rivers.findIndex(r => r.id === id)]
          : k === "road" ? routeOf(model.roadEdges[id].a, model.roadEdges[id].b)
          : k === "conduit" ? (cart.wires[id] || {}).pts : null;
        const m = drawnMarks.find(q => q.kind === k && q.id === id);
        if (line && line.length) parts.push(`<path d="${ctD(line)}" fill="none" stroke="#b14a36" stroke-width="${(5 * u).toFixed(2)}" opacity="0.55" stroke-linecap="round" stroke-linejoin="round"/>`);
        else if (m) parts.push(`<circle cx="${X(m.x)}" cy="${X(m.y)}" r="${(11 * u).toFixed(1)}" fill="none" stroke="#b14a36" stroke-width="${(2 * u).toFixed(2)}"/>`);
      }
      parts.push(`</svg>`);
      const stage = document.getElementById("stage");
      stage.innerHTML = parts.join("");
      wireMap(stage.querySelector("#map"));
      updateScaleBar();

      { // the title and the legend: what this plate asks, and how to read it
        const wind = document.getElementById("windMark"), year = 1000 + 25 * Math.min(scrubEpoch, snaps.length - 1);
        wind.innerHTML = `<svg viewBox="-8 -8 16 16" aria-hidden="true"><path d="M-6,0H5M1.5,-3.5L5,0L1.5,3.5" transform="rotate(${-model.windDeg})"/></svg>wind`;
        const cap1 = (t) => t[0].toUpperCase() + t.slice(1);
        document.getElementById("lensChipQ").textContent = atlas ? `${model.capitalName} and its hinterland` : cap1(LENS.q);
        document.getElementById("sheetDek").textContent = (atlas ? "Land, water, roads and allegiance" : cap1(LENS.cats ? LENS.catLabel : ramp.label)) + `, year ${year}`;
        const bar = document.getElementById("legendBar"), lab = document.getElementById("legendLabel");
        const sw = (c, t) => `<span class="swatch"><i style="background:${c}"></i>${t}</span>`;
        document.querySelector(".poictl").style.visibility = atlas ? "hidden" : ""; // the atlas always shows them
        const was = bar.querySelector("details"), held = !!was && was.contains(document.activeElement);
        if (was) keyPane = { open: was.open, top: was.lastChild.scrollTop };
        bar.className = "bar " + (atlas || LENS.cats ? "cats" : "steps");
        if (atlas) {
          lab.textContent = "Who rules";
          const here = new Set(model.regions.map((_, i) => blocOf(i)));
          const on = (q) => !!stage.querySelector("#map " + q), blocs = Object.entries(BLOC_COLORS).filter(([k]) => here.has(k)), S = model.settlements, year = Math.min(scrubEpoch, snaps.length - 1);
          const inside = new Set([...model.facilities.map(f => f.type), ...model.regions.flatMap(r => (r.structures || []).concat(r.stillair === 1 ? "still" : [], r.eventType !== "none" && r.eventEpoch <= year ? "evt" : [])), model.garrisons.length && "gar", model.camps.length && "camp"]); // in the towns, drawn from two steps in
          const close = fade < 0.5, dot = (t, on) => ciDot(t, on, 9, 8, ciMark(t, close), 1), tier = (t) => S.some(s => s.tier === t);
          const hues = blocs.filter(([k]) => k !== "ungoverned").map(b => b[1]);
          bar.innerHTML = kyLegend(blocs, {
            roads: new Set(ways.map(e => e.cls)), lumen: live.edgeCount > 0, rail: !!cart.R && raLines(cart.R).length > 0, sky: on(".skylane"),
            minor: rival.length < inner.length, rival: rival.length && [hues[0], hues[1] || hues[0]],
            towns: [...[["metropolis", "Capital"], ["city", "City"], ["works-town", "Works town"], ["frontier-post", "Outpost"]].map(([t, n]) => tier(t) && [n, dot(t, true)]),
              towns.some(t => !RG(t.reg)) && ["Town off the grid", dot("works-town", false)],
              on(".gatering") && ["Gate held by a power", `<circle cx="9" cy="8" r="6.8" fill="none" stroke="${hues[0]}" stroke-width="1.3"/>`],
              on(".decayed") && ["In disrepair", `<circle cx="9" cy="8" r="6.6" fill="none" stroke="#b0432e" stroke-width="1.2" stroke-dasharray="2.4 2.4"/>`]].filter(Boolean),
            marks: Object.keys(MARK_NAMES).filter(k => inside.has(k) || on("g." + k)).map(k => [k, MARK_NAMES[k], SYM_COLOR[k]])
          }, { ...ink, close });
          const key = bar.querySelector("details"); key.open = keyPane.open; key.lastChild.scrollTop = keyPane.top; if (held) key.querySelector("summary").focus({ preventScroll: true });
        } else if (LENS.cats) {
          lab.textContent = LENS.catLabel;
          bar.innerHTML = Object.entries(LENS.cats).map(([k, c]) => sw(wash(c), k)).join("");
        } else {
          lab.textContent = ramp.label;
          const n = (v) => isFinite(v) ? String(Math.round(v * 10) / 10).replace("-", "−") : "";
          bar.innerHTML = Array.from({ length: classes.k }, (_, i) => `<span class="step"><i style="background:${classes.color(i)}"></i><b>${classes.lo[i] === classes.hi[i] ? n(classes.lo[i]) : isFinite(classes.lo[i]) ? n(classes.lo[i]) + (classes.lo[i] < 0 ? " to " : "–") + n(classes.hi[i]) : "&nbsp;"}</b></span>`).join("");
        }
      }

      const ws = model.regions.map(r => r.wealth);
      const totalPop = model.regions.reduce((s, r) => s + r.population, 0);
      const tierCounts = model.settlements.reduce((m, s) => { m[s.tier] = (m[s.tier] || 0) + 1; return m; }, {});
      const refineries = model.regions.filter(r => r.refining > 0).length;
      const rows = [
        ["seed", esc(params.seed)],
        ...(params.fate ? [["fate", esc(params.fate)]] : []),
        ["regions", model.regions.length],
        ["capital", `${esc(model.capitalName)} (region #${model.capital.id})`],
        ["income mix", `ext ${params.we} / ref ${params.wf} / trade ${params.wt} / grad ${params.wg}`],
        ["population", totalPop.toLocaleString("en-US")],
        ["tiers", `${tierCounts.metropolis || 0} metropolis / ${tierCounts.city || 0} city / ${tierCounts["works-town"] || 0} works-town / ${tierCounts["frontier-post"] || 0} frontier-post`],
        ["aetherworks", refineries],
        ["on-grid", `${model.settlements.filter(s => s.onConduit).length} of ${model.settlements.length} settlements (threshold ${params.gt})`],
        ["wind / disposal", `${model.windDeg}° / ${model.disposalDoctrine}`],
        ["facilities", (() => { const c = model.facilities.reduce((m, f) => { m[f.type] = (m[f.type] || 0) + 1; return m; }, {}); return `${c.healer || 0} healer / ${c.waterworks || 0} water / ${c.wardstation || 0} ward`; })()],
        ["worst burden", Math.max(...model.regions.map(r => r.burden)).toFixed(1) + " /1k"],
        ["blocs", (() => { const c = model.regions.reduce((m, r) => { const b = r.occupied ? "dominion" : r.bloc; m[b] = (m[b] || 0) + 1; return m; }, {}); return ["crown", "temple", "magnate", "contested", "ungoverned"].map(b => `${c[b] || 0} ${b.slice(0, 3)}`).join(" / ") + (c.dominion ? ` / ${c.dominion} dom` : ``); })()],
        ["roads", (() => { const c = model.roadEdges.reduce((m, e) => { m[e.cls] = (m[e.cls] || 0) + 1; return m; }, {}); return `${model.roadEdges.length} edges (${c.highway || 0} hwy / ${c.road || 0} road / ${c.track || 0} track)`; })()],
        ["security", (() => { const c = model.regions.reduce((m, r) => { m[r.security] = (m[r.security] || 0) + 1; return m; }, {}); return `${model.garrisons.length} constabularies: ${c.secured || 0} sec / ${c.patrolled || 0} pat / ${c.contested || 0} con / ${c.ungoverned || 0} ung`; })()],
        ["deep time", (() => { const dead = model.regions.filter(r => r.exhausted).length; const shocked = model.regions.filter(r => r.shock !== "none").length; return `${dead} dead-lode regions · ${shocked} scarred by shocks`; })()],
        ["uncounted", model.regions.reduce((s, r) => s + r.uncounted, 0).toLocaleString("en-US") + " people the census misses"],
        ["epochs", (() => { const c = model.regions.reduce((m, r) => { m[r.boomBust] = (m[r.boomBust] || 0) + 1; return m; }, {}); return `${params.ep} run: ${c.boom || 0} boom / ${c.stable || 0} stable / ${c.decline || 0} decline / ${c.collapse || 0} collapse`; })()],
        ["events", model.events.length
          // C1 (#134): the enum DATA-keys stay stable (refinery_collapse etc.), but the
          // readout renders them in the new register — the data is the anchor, the
          // presentation is the skin (so no medieval word reaches the reader).
          ? (() => {
              const EVL = { refinery_collapse: "aetherworks collapse", refinery_founded: "aetherworks founded", toll_amnesty: "tariff amnesty", toll_crackdown: "tariff crackdown", conduit_boom: "grid boom" };
              const lab = (k) => EVL[k] || k.replace("_", " ");
              return model.events.map(ev => `e${ev.epoch}: ${ev.name && ev.name.startsWith("the ") ? ev.name : lab(ev.type) + (ev.region_id !== undefined ? " @ #" + ev.region_id : ev.measure ? " (" + lab(ev.measure) + ")" : ev.name ? " (" + ev.name + ")" : "")}`).join(" · ");
            })()
          : "none: a quiet age"],
        ["wealth min / max", `${Math.min(...ws)} / ${Math.max(...ws)}`],
        ["the owners", (() => { const FR = getFindings(model); return FR.owners ? `${FR.owners.pop_pct}% of people hold ${FR.owners.coin_pct}% of the coin` : "not measured"; })()],
        ["the skyway", (() => { const sp = model.regions.filter(r => r.isSkyport === 1); return sp.length >= 2 ? `${esc(model.skywayName)} Lane: ${sp.length} aeries (${sp.map(r => esc((model.settlements.find(s => s.regionId === r.id) || {name:(model.regions.find(rg=>rg.id===r.id)||{}).placeName||"the aerie"}).name)).join(", ")})` : "no lane worth the lift"; })()],
        ["the dominion", model.dominion ? `arrived ${1000 + 25 * model.dominion.arrived}: ${model.regions.filter(r => r.occupied).length} regions occupied` : "beyond the horizon, this age"],
        ["the powers", (() => { const c = model.regions.filter(r => r.concession).length, a = model.regions.filter(r => r.concessionEnded).length; return `${esc(model.metropole || "?")} courts · ${esc(model.rival || "?")} rivals` + (c ? ` · ${c} concession${c > 1 ? "s" : ""}` : "") + (a ? `${c ? "," : " ·"} ${a} wound up` : "") + (!c && !a ? " · reach, not a landing, this age" : ""); })()],
        ["rank-size", (() => { const F5 = getFindings(model); return F5.zipf ? `α ${F5.zipf.alpha.toFixed(2)} · tail fit ${F5.zipf.tail_r2.toFixed(2)} · primacy ${F5.zipf.primacy}×` : "too few towns to fit"; })()],
        ["richest lode", Math.max(...model.regions.map(r => r.endowment)) + " (endowment)"],
        ["CRS", "planar 0–1600 × 0–1000 (y-up)"]
      ];
      document.getElementById("info").innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("");
      document.getElementById("powersPanel").innerHTML = powersHTML(model);
      document.getElementById("instPanel").innerHTML = institutionsHTML(model);
    }

    // ---- The inspector (U2): one click, the whole ledger ---------------------
    let inspectId = -1, pinArm = false;
    // U3: the SELECTED FEATURE — a ridge, river, pass, or wild-layer glyph the
    // reader clicked. Mutually exclusive with a region: clicking a feature shows
    // its own card, clicking a region (or dead water) clears it. {kind, id}.
    let selFeat = null;

    // U3: the feature card — a ridge/river/pass/port/etc reads its own data.
    // Returns true if it painted a feature (so renderInspector can return early).
    function renderFeatureCard() {
      const card = document.getElementById("inspector");
      if (!selFeat || !model) return false;
      const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
      const yr = (e) => 1000 + 25 * e;
      const townAt = (idx) => (model.settlements.find(s => s.regionId === model.regions[idx].id) || { name: model.regions[idx].placeName || "open country" }).name;
      let name = "", sub = "", L = [];
      if (selFeat.kind === "ridge") {
        const R = model.ridges.find(r => r.id === selFeat.id); if (!R) { selFeat = null; return false; }
        const myPasses = model.passes.filter(p => p.ridgeId === R.id);
        const spurs = model.ridges.filter(r => r.isSpur).length;
        name = `${R.name} ${R.kind}`;
        sub = `mountain range · ${R.isSpur ? "spur" : "main range"} #${R.id}`;
        L.push(`<div class="insp-sec">THE RANGE</div><table>` +
          row("grade", `${R.kind} · peak elevation ${R.maxElev}`) +
          row("form", `${R.pts.length}-node crest${R.isSpur ? " (a spur off a main range)" : ""}`) +
          row("passes", myPasses.length ? myPasses.map(p => esc(p.name || "an unnamed pass")).join(" · ") : "no pass crosses it, a full wall") +
          `</table>`);
        if (spurs && !R.isSpur) L.push(`<div class="insp-ev">the realm's ranges throw ${spurs} spur${spurs === 1 ? "" : "s"} between them</div>`);
      } else if (selFeat.kind === "river") {
        const RV = model.rivers.find(r => r.id === selFeat.id); if (!RV) { selFeat = null; return false; }
        const chainLen = model.regions.filter(r => r.riverId === RV.id).length;
        const into = RV.confluenceInto !== undefined && RV.confluenceInto >= 0 ? (model.rivers.find(r => r.id === RV.confluenceInto) || {}).name : null;
        const mouthReg = RV.chain && RV.chain.length ? model.regions[RV.chain[RV.chain.length - 1]] : null;
        name = RV.kind === "River" ? "the " + RV.name : `${RV.name} ${RV.kind}`;
        sub = `watercourse · ${RV.kind.toLowerCase()} #${RV.id}`;
        L.push(`<div class="insp-sec">THE WATER</div><table>` +
          row("grade", `${RV.kind} · ${chainLen} region${chainLen === 1 ? "" : "s"} on its course`) +
          row("joins", into ? `flows into the ${esc(into)}` : "runs its own course to the sea or a lake") +
          (mouthReg ? row("mouth", `reaches ${mouthReg.onCoast === 1 ? "the coast" : "still water"} at ${townAt(RV.chain[RV.chain.length - 1])}`) : "") +
          `</table>`);
      } else if (selFeat.kind === "pass") {
        const p = model.passes[selFeat.id]; if (!p) { selFeat = null; return false; }
        const R = model.ridges.find(r => r.id === p.ridgeId);
        name = p.name || "the pass";
        sub = `mountain pass${R ? " through the " + R.name + " " + R.kind : ""}`;
        L.push(`<div class="insp-sec">THE CROSSING</div><table>` +
          row("through", R ? `${R.name} ${R.kind} (peak ${R.maxElev})` : "a range") +
          row("worth", "the one gap an army or a caravan takes instead of the wall") +
          row("held by", p.heldBy && p.heldBy !== "none" ? p.heldBy : "no one, a free crossing") +
          `</table>`);
      } else {
        // wild-layer point features: {kind, id} where id indexes the model array
        const F = FEATURE_META[selFeat.kind];
        const item = F.get(selFeat.id); if (!item) { selFeat = null; return false; }
        name = F.name(item); sub = F.sub(item);
        L.push(`<div class="insp-sec">${F.cap}</div><table>${F.rows(item, row)}</table>`);
      }
      card.style.display = "block";
      document.getElementById("inspName").textContent = name;
      document.getElementById("inspSub").textContent = sub;
      document.getElementById("inspBody").innerHTML = L.join("");
      return true;
    }

    // per-kind readers for the wild-layer point features (ports, bridges, ruins,
    // deadholds, towers, shrines, the maelstrom). get() returns the datum; the
    // rest read its fields for the card.
    const FEATURE_META = {
      port: { get: (i) => model.regions.filter(r => r.isPort === 1)[i],
        name: (r) => harborName((model.settlements.find(s => s.regionId === r.id) || { name: r.placeName }).name), sub: () => "port · where the realm meets the water", cap: "THE HARBOR",
        rows: (r, row) => row("held by", r.heldBy || "no one") + row("sea reach", `${r.seaAccess}`) },
      bridge: { get: (i) => model.bridges[i],
        name: (b) => `${(model.settlements.find(s => s.regionId === model.regions[b.regionIdx].id) || { name: model.regions[b.regionIdx].placeName }).name} Bridge`, sub: (b) => `span over the ${(model.rivers.find(r => r.id === b.riverId) || {}).name || "river"}`, cap: "THE SPAN",
        rows: (b, row) => row("held by", b.heldBy || "no one") + row("worth", "a gate on the river: whoever holds it holds the crossing") },
      tower: { get: (i) => model.regions.filter(r => r.hasTower === 1)[i],
        name: (r) => `${(model.settlements.find(s => s.regionId === r.id) || { name: r.placeName }).name} Tower`, sub: () => "apostate tower · out where no writ runs", cap: "THE TOWER",
        rows: (r, row) => row("stands where", "governance failed and the grid never came") },
      ruin: { get: (i) => model.ruins[i],
        name: (r) => `the ${r.type} ${r.name}`, sub: (r) => `ruin (${r.type}) · the past on the land`, cap: "THE RUIN",
        rows: (r, row) => row("peril / yield", `${r.peril} / ${r.yield}`) + row("kind", r.type === "delve" ? "old workings, still worth the digging" : r.type === "tomb" ? "a barrow best left shut" : "a deadhold, poisoned before living memory") },
      deadhold: { get: (i) => model.regions.filter(r => !r.settled && r.abandonedEpoch >= 0)[i],
        name: (r) => "the ruins of " + (r.placeName || "a forgotten hold"), sub: (r) => `deadhold · a town that emptied in ${1000 + 25 * r.abandonedEpoch}`, cap: "THE DEADHOLD",
        rows: (r, row) => row("fell", `${1000 + 25 * r.abandonedEpoch}`) + row("rebirths", r.rebirths ? `came back ${r.rebirths}× before` : "never came back") + row("the ground", "still what it was, only the people are gone") },
      sanct: { get: (i) => model.sanctionedSites[i],
        name: (s) => `the shrine ${s.name}`, sub: () => "sanctioned site · holy ground", cap: "THE SHRINE",
        rows: (s, row) => row("consecrated", "where the Temple planted its standard, often after the harm") },
      maelstrom: { get: () => model.maelstrom,
        name: (m) => m.name, sub: () => "the maelstrom · a turning of the sea", cap: "THE MAELSTROM",
        rows: (m, row) => row("side", `the ${m.side} water`) + row("sailors", "they shun it, and ports keep clear of its reach") },
      freeport: { get: () => model.regions.find(r => r.id === model.freeport.regionId) || model.regions[0],
        name: () => model.freeport.name, sub: () => "freeport · a harbor beyond any writ", cap: "THE FREE PORT",
        rows: (r, row) => row("writ", "no crown charter, no temple toll — its trade enters no ledger") + row("sea reach", `${r.seaAccess}`) },
      sanctuary: { get: () => model.regions.find(r => r.id === model.sanctuary.regionId) || model.regions[0],
        name: () => model.sanctuary.name, sub: () => "high sanctuary · refuge above the sanctioned faith", cap: "THE SANCTUARY",
        rows: (r, row) => row("heals", "without a charter — a healer the planner never rationed") + row("legibility", `hides ${r.legibility} from the census`) },
      peak: { get: (id) => model.regions[id],
        name: (r) => (model.settlements.find(s => s.regionId === r.id) || { name: r.placeName }).name + " summit", sub: (r) => `peak · spot height ${r.elevation}`, cap: "THE SUMMIT",
        rows: (r, row) => row("elevation", `${r.elevation}`) + row("ruggedness", `${r.ruggedness}`) + row("biome", `${r.biome}`) },
      skyport: { get: (id) => model.regions[id],
        name: (r) => ((model.settlements.find(s => s.regionId === r.id) || {}).name || r.placeName) + " Aerie", sub: () => "skyport · an aerie of the skyway", cap: "THE AERIE",
        rows: (r, row) => row("sky advantage", `${r.skyAdvantage}`) + row("capital by air", `${r.seatCostSky}`) },
      camp: { get: (id) => model.regions[id],
        name: (r) => (model.settlements.find(s => s.regionId === r.id) || { name: r.placeName }).name + " camp", sub: () => "hunter camp · where the beasts are worth a bounty", cap: "THE CAMP",
        rows: (r, row) => row("predation", `−18 from camp ground`) + row("mobility", `+4 — risk is a wage`) },
      refinery: { get: (id) => model.regions[id],
        name: (r) => ((model.settlements.find(s => s.regionId === r.id) || {}).name || r.placeName) + " aetherworks", sub: () => "refinery · turns aetherstone into lumen", cap: "THE AETHERWORKS",
        rows: (r, row) => row("capacity", r.refining || "none, it has since collapsed") + row("blight", `spoil load ${r.blight}`) },
      still: { get: (id) => model.regions[id],
        name: () => model.stillName, sub: () => "stillair · ground where the lift-stones die", cap: "THE STILL",
        rows: (r, row) => row("skyway", "no aerie can be chartered — a wall no money crosses") },
      garrison: { get: (id) => model.regions[id],
        name: (r) => ((model.settlements.find(s => s.regionId === r.id) || {}).name || r.placeName) + " post", sub: () => "constabulary post · the crown's force on the ground", cap: "THE POST",
        rows: (r, row) => row("strength", `${r.wardline}`) + row("force projection", `${r.forceProjection}`) },
      event: { get: (id) => model.regions[id],
        name: (r) => r.eventType ? r.eventType.replace(/_/g, " ") : "event", sub: (r) => `event · ${1000 + 25 * (r.eventEpoch || 0)}`, cap: "THE EVENT",
        rows: (r, row) => row("type", `${r.eventType}`) + row("severity", `${r.eventSeverity}`) + row("epoch", `${r.eventEpoch}`) },
      conduit: { get: (i) => model.conduitEdges[i],
        name: (e) => `lumen line ${model.regions[e.a].id}–${model.regions[e.b].id}`, sub: (e) => `${e.cls || "branch"} line`, cap: "THE LUMEN LINE",
        rows: (e, row) => row("class", `${e.cls || "branch"}`) + row("from", (model.settlements.find(s => s.regionId === model.regions[e.a].id) || { name: model.regions[e.a].placeName }).name) + row("to", (model.settlements.find(s => s.regionId === model.regions[e.b].id) || { name: model.regions[e.b].placeName }).name) },
      road: { get: (i) => model.roadEdges[i],
        name: (e) => `${e.name || "road"} (${e.cls || "track"})`, sub: (e) => `road · traffic ${e.traffic || 0}`, cap: "THE ROAD",
        rows: (e, row) => row("class", `${e.cls || "track"}`) + row("traffic", `${e.traffic || 0}`) + row("from", (model.settlements.find(s => s.regionId === model.regions[e.a].id) || {}).name || model.regions[e.a].placeName) + row("to", (model.settlements.find(s => s.regionId === model.regions[e.b].id) || {}).name || model.regions[e.b].placeName) },
    };

    function renderInspector() {
      const card = document.getElementById("inspector");
      if (selFeat && renderFeatureCard()) return; // U3: a feature is selected
      if (inspectId < 0 || !model || inspectId >= model.regions.length) { card.style.display = "none"; return; }
      card.style.display = "block"; // the stylesheet hides it; inline must override
      const reg = model.regions[inspectId];
      const st = model.settlements.find(s => s.regionId === reg.id);
      const yr = (e) => 1000 + 25 * e;
      // living world: a dead zone is LAND with no town. It has no settlement, so
      // the society sections (which read `st`) do not apply — show the ground and
      // its story instead of crashing on a missing settlement.
      if (!st) {
        document.getElementById("inspName").textContent = reg.placeName || "open country";
        document.getElementById("inspSub").textContent = `dead zone · region #${reg.id} · ${reg.biome}`;
        const drow = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
        const D = [`<div class="insp-sec">THE LAND</div><table>` +
          drow("elevation / rugged", `${reg.elevation} / ${reg.ruggedness}`) +
          drow("climate", `temp ${reg.temperature} · rain ${reg.rainfall} · fertility ${reg.fertility}`) +
          drow("livability", `${reg.livability !== undefined ? reg.livability : 0} · the land could hold life, but no one holds it`) +
          drow("ore", `${reg.E} in the ground${reg.exhausted ? " · DEAD LODE" : ""}`) +
          `</table>`];
        D.push(`<div class="insp-sec">THE GHOST COUNTRY</div><div class="insp-ev">` +
          (reg.abandonedEpoch >= 0 ? `a town stood here and emptied in <b>${yr(reg.abandonedEpoch)}</b>${reg.rebirths ? `. It had come back ${reg.rebirths}× before` : ""}. The ground is still what it was; only the people are gone.` : `no one ever settled this ground.`) +
          `</div>`);
        const dev = model.events.filter(ev => ev.region_id === reg.id);
        if (dev.length) D.push(`<div class="insp-sec">ITS STORY</div>` +
          dev.map(ev => `<div class="insp-ev"><b>${yr(ev.epoch)}</b>: ${ev.name && ev.name.startsWith("the ") ? ev.name : ev.type.replace(/_/g, " ")}</div>`).join(""));
        document.getElementById("inspBody").innerHTML = D.join("");
        return;
      }
      document.getElementById("inspName").textContent = st.name + (reg.epithet ? ", " + reg.epithet : "");
      document.getElementById("inspSub").textContent =
        `${reg.tier} · ${reg.siteCharacter} · region #${reg.id} · ${reg.biome}${reg.occupied ? " · OCCUPIED" : ""}`;
      const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
      const L = [];
      L.push(`<div class="insp-sec">THE LAND</div><table>` +
        row("elevation / rugged", `${reg.elevation} / ${reg.ruggedness}`) +
        row("climate", `temp ${reg.temperature} · rain ${reg.rainfall} · fertility ${reg.fertility}`) +
        row("ore", `${reg.E} in the ground (founded ${reg.endowment0})${reg.exhausted ? " · DEAD LODE" : ""}`) +
        row("features", [reg.onRiver === 1 ? "river" : "", reg.onCoast === 1 ? "coast" : "", reg.isPass === 1 ? "pass" : "", reg.rangeShadow === 1 ? "mountain shadow" : "", reg.aquifer === 1 ? "aquifer" : "", reg.stillair === 1 ? "STILLAIR (no lift)" : ""].filter(Boolean).join(" · ") || "open country") +
        row("founded", `${(reg.era || "").replace(/_/g, " ")} · age ${reg.foundingAge} · legacy ${reg.legacy}`) +
        `</table>`);
      L.push(`<div class="insp-sec">THE COIN</div><table>` +
        row("wealth", `${reg.wealth} (founded ${reg.wealthT0}, peak ${reg.peakWealth})`) +
        row("keeps", `${reg.retention} of every 100 it makes`) +
        row("tariffs", reg.tollBurden > 0 ? `${reg.tollBurden} at gates it never chose` : "pays no gate") +
        // B6 (#128): the crossing this town keeps (if any) — sound, decaying, or rotted —
        // and the friction it PAYS for others' rotted spans on its road to market
        (reg.crossingCondition !== null && reg.crossingCondition !== undefined
          ? row("crossing", `its ${reg.crossingType} is ${reg.crossingCondition >= 0.85 ? "sound" : reg.crossingCondition >= 0.4 ? "decaying" : "rotted"} (${Math.round(reg.crossingCondition * 100)}% kept, ${reg.crossingHeldBy && reg.crossingHeldBy !== "none" ? "tariffs fund upkeep" : "no tariff funds it"})`)
          : "") +
        (reg.crossFriction > 0 ? row("rotted road", `+${reg.crossFriction} trade friction from decayed spans between it and the market`) : "") +
        (model.dominion ? row("tribute", `${reg.occupied ? 3 : (reg.bloc === "crown" ? 1 : 2)} per year to the Dominion`) : "") +
        row("reach", `market ${reg.marketAccess} · sea ${reg.seaAccess} · capital ${reg.centrality} · sky +${reg.skyAdvantage}%`) +
        `</table>`);
      { // #93: THE DRIFT — the region's history drawn, cursor on the scrubbed epoch
        const snaps = model.epochSnaps || [];
        if (snaps.length > 1) {
          const ser = (k) => snaps.map(S => S[k][reg.id]);
          const cur = Math.min(scrubEpoch, snaps.length - 1);
          const dRow = (label, k) => { const s = ser(k); return row(label, `${sparkSVG(s, cur)} ${s[0]} → ${s[s.length - 1]}`); };
          const wSer = ser("wealth");
          const peakE = wSer.indexOf(Math.max(...wSer));
          const eSer = ser("eliteShare");
          const dElite = eSer[eSer.length - 1] - eSer[0];
          L.push(`<div class="insp-sec">THE DRIFT</div><table>` +
            dRow("wealth", "wealth") +
            dRow("artifice", "A") + // B1: the growth channel drawn — where the works learned or forgot
            dRow("owners' share", "eliteShare") +
            dRow("souls", "pop") +
            dRow("blight", "blight") +
            // B3 (#125): the diaspora, drawn only where it exists — the emigration
            // era reads as a souls dip against a wealth floor the remittances hold.
            ((reg.emigrantsTotal || 0) > 0 ? dRow("emigration", "emig") + dRow("remittances", "remit") : "") +
            row("trajectory", `${reg.boomBust} · peaked ${1000 + 25 * peakE} at wealth ${wSer[peakE]} · owners' row ${dElite >= 0 ? "+" : ""}${dElite} since founding` +
              ((reg.emigrantsTotal || 0) > 0 ? ` · ${reg.emigrantsTotal} gone to the metropole, ${reg.remittanceTotal} coin sent home` : "")) +
            `</table>`);
        }
      }
      L.push(`<div class="insp-sec">THE TWO ROWS</div><table>` +
        row("the owners", `${reg.elitePopPct} in 100 people hold ${reg.eliteShare} of every 100 coins`) +
        row("the gap", `an owner lives ${reg.classGap}× better than a laborer here`) +
        ((reg.structures || []).includes("counting_house")
          ? row("why", reg.A - reg.A0 > 3
              // B2 (#124): the counting house has two edges. It intermediates
              // world capital into the local works — and whether that reads as
              // development finance or comprador extraction is a fact about THIS
              // town's history, not a verdict: did the works actually grow?
              ? `development finance: the counting house built the aetherworks here (artifice ${reg.A0}→${reg.A}). It still banks +6 to the owners' row`
              : `comprador extraction: the counting house banks the town's coin to the owners' row (+6), the aetherworks no richer for it (artifice ${reg.A0}→${reg.A})`)
          : "") +
        `</table>`);
      // #93: read the bloc dynamism as the oligarchy story, not just the current
      // ruler — ground that changed hands is where the compounding of power shows
      const rulesStr = (reg.occupied ? "the Dominion" : reg.bloc) +
        (reg.blocChanges > 0 ? ` · changed hands ${reg.blocChanges}× as the balance shifted` : reg.bloc === "contested" ? " · still contested" : "");
      L.push(`<div class="insp-sec">THE STATE</div><table>` +
        row("who rules", rulesStr) +
        row("the grid", reg.onConduit ? `on the grid · services ${reg.arcaneServices}` : `OFF THE GRID · access ${reg.conduitAccess}`) +
        row("order", `${reg.security} · force ${reg.forceProjection} · shadow ${reg.smuggling}`) +
        `</table>`);
      L.push(`<div class="insp-sec">THE PEOPLE</div><table>` +
        row("souls", `${reg.population.toLocaleString("en-US")} (founded ${Math.round(reg.popT0 * (1 + reg.rural)).toLocaleString("en-US")}) · ${reg.boomBust}`) +
        row("health", `burden ${reg.burden}/1k = ${reg.burdenEnv} poison + ${reg.burdenWater} water + ${reg.burdenUnmet} unmet`) +
        row("care", `healer reach ${reg.healingReach} · safe water ${reg.safeWater} · fragility ${reg.vulnerability}`) +
        row("standing", `trust ${reg.socialTrust} · mobility ${reg.mobility} · uncounted ${reg.uncounted.toLocaleString("en-US")}`) +
        `</table>`);
      const stands = [];
      // #91: the institutions lead — they are what the town IS, with the
      // counting house carrying its mechanism so the cause is never silent
      const STRUCT_TELL = {
        counting_house: "a counting house: it intermediates world capital into the aetherworks, and banks its cut to the owners' row (+6 elite share)",
        temple: "a temple", keep: "a citadel", guildhall: "a guildhall",
        library: "a library", market: "a market", tavern: "a tavern"
      };
      (reg.structures || []).forEach(t => { if (STRUCT_TELL[t]) stands.push(STRUCT_TELL[t]); });
      if (reg.refining > 0) stands.push("the aetherworks");
      if (reg.isPort === 1) stands.push(harborName(st.name));
      if (reg.isFreeport === 1 && model.freeport) stands.push(`${model.freeport.name} (freeport, no writ runs here)`);
      if (reg.hasSanctuary === 1 && model.sanctuary) stands.push(`${model.sanctuary.name} (unsanctioned)`);
      for (const cp of model.camps) if (cp.regionId === reg.id) stands.push(`${cp.name} (hunters)`);
      if (reg.isSkyport === 1) stands.push(`${st.name} Aerie`);
      if (reg.hasTower === 1) stands.push(`${st.name} Tower (apostate)`);
      if (reg.hasBridge === 1) stands.push(`${st.name} Bridge`);
      for (const r of model.ruins) if (model.regions[r.regionIdx].id === reg.id) stands.push(`the ${r.type} ${r.name}`);
      for (const s2 of model.sanctionedSites) if (s2.regionId === reg.id) stands.push(`the shrine ${s2.name}`);
      for (const g of model.garrisons) if (g.regionId === reg.id) stands.push("a constabulary");
      if (stands.length) L.push(`<div class="insp-sec">WHAT STANDS HERE</div><div class="insp-ev">${stands.join(" · ")}</div>`);
      // the gates on its road to the seat
      if (!model._seatRun) {
        const seatIdx = model.regions.findIndex(r => r.isCapital);
        model._seatRun = costDistances(model.regions, [seatIdx]);
      }
      {
        const held = new Map();
        model.holdings.forEach(h => { if (h.heldBy !== "none") held.set(h.regionIdx, h.heldBy); });
        const gates = [];
        let cur = inspectId;
        while (model._seatRun.parent[cur] !== -1) {
          cur = model._seatRun.parent[cur];
          if (held.has(cur)) gates.push(`${(model.settlements.find(s => s.regionId === model.regions[cur].id) || {name: model.regions[cur].placeName || "the gate"}).name} (${held.get(cur)})`);
        }
        if (gates.length) L.push(`<div class="insp-sec">THE ROAD TO THE CAPITAL</div><div class="insp-ev">pays at ${gates.join(", ")}</div>`);
      }
      const evs = model.events.filter(ev => ev.region_id === reg.id);
      if (evs.length || reg.occupiedEpoch !== -1) {
        L.push(`<div class="insp-sec">ITS STORY</div>` +
          evs.map(ev => `<div class="insp-ev"><b>${yr(ev.epoch)}</b>: ${ev.name && ev.name.startsWith("the ") ? ev.name : ev.type.replace(/_/g, " ")}${ev.outcome ? " (" + ev.outcome + ")" : ""}${ev.faction ? " (" + ev.faction + ")" : ""}</div>`).join("") +
          (reg.occupiedEpoch !== -1 && !reg.occupied ? `<div class="insp-ev"><b>freed</b>: threw the Dominion out</div>` : ""));
      }
      // THE FULL LEDGER: every exported column, with a short description of
      // what it measures and how. Collapsed by default — click to expand.
      L.push(`<div class="insp-sec" onclick="
        const t=this.nextElementSibling;t.style.display=t.style.display==='none'?'':'none';
        this.textContent=t.style.display==='none'?'THE FULL LEDGER ▸':'THE FULL LEDGER ▾'
      " style="cursor:pointer">THE FULL LEDGER ▸</div>`);
      L.push(`<table style="display:none;font-size:13px;line-height:1.3;max-height:420px;overflow-y:auto">` +
        row("region_id", `${reg.id} — stable id within the file`) +
        row("wealth", `${reg.wealth} — emergent blend of extraction, artifice, and trade income`) +
        row("is_capital_region", `${reg.isCapital ? 1 : 0} — region containing the metropolis`) +
        row("population", `${reg.population} — settlement + rural population`) +
        row("pop_density", `${reg.popDensity} — persons per 100×100 cell`) +
        row("aetherstone_endowment", `${reg.endowment} — ore richness: blind geology`) +
        row("artifice_index", `${reg.A} — command of magically-enabled productivity`) +
        row("artifice_index_t0", `${reg.A0} — the works as founded`) +
        row("terrain_ruggedness", `${reg.ruggedness} — blind geology; feeds travel friction`) +
        row("fertility", `${reg.fertility} — derived from climate, water, elevation, biome`) +
        row("elevation", `${reg.elevation} — blind geology; blight flows downhill`) +
        row("biome", `${reg.biome} — ordered rules from elevation, rain, temp`) +
        row("biome_habitability", `${reg.biomeHabitability} — per-biome land quality (grassland=80, alpine=10)`) +
        row("biome_move_cost", `${reg.biomeMoveCost} — per-biome movement friction`) +
        row("water_access", `${reg.waterAccess} — surface + aquifer; income precondition`) +
        row("centrality_to_capital", `${reg.centrality} — inverted cost-distance from the capital`) +
        row("aetherworks_capacity", `${reg.refining} — 0 except refinery regions`) +
        row("value_retention", `${reg.retention} — share of value that stays local`) +
        row("on_grid", `${reg.onConduit ? 1 : 0} — wired to the lumen grid`) +
        row("grid_access", `${reg.conduitAccess} — 100 when wired; decays off-wire`) +
        row("arcane_service_index", `${reg.arcaneServices} — metered magic; needs grid + wealth`) +
        row("blight_load", `${reg.blight} — aetherworks plumes + disposal doctrine spoil`) +
        row("injustice_idx", `${reg.injustice} — labeled composite (blight × poverty)`) +
        row("healing_reach", `${reg.healingReach} — decay to nearest healer`) +
        row("safe_water", `${reg.safeWater} — waterworks/grid/wealth minus blight`) +
        row("vulnerability_idx", `${reg.vulnerability} — poverty + peripherality + tier`) +
        row("disease_burden_per_1k", `${reg.burden} — total = env + water + unmet causes`) +
        row("service_gap_idx", `${reg.serviceGap} — inverse reach + facility distance + off-grid`) +
        row("dominant_bloc", `${reg.occupied ? "dominion" : reg.bloc} — argmax of crown/temple/magnate`) +
        row("market_access", `${reg.marketAccess} — Hansen index over road-network costs`) +
        row("pilgrim_flux", `${reg.pilgrimFlux} — pilgrim traffic to sanctioned sites`) +
        row("force_projection", `${reg.forceProjection} — how far the state can throw force`) +
        row("order_level", `${reg.orderLevel} — realm order + local police state`) +
        row("constabulary_strength", `${reg.wardline} — strategic priority × lumen`) +
        row("security_status", `${reg.security} — thresholded on force projection`) +
        row("smuggling_intensity", `${reg.smuggling} — value routed around patrolled ground`) +
        row("predation_risk", `${reg.predation} — traffic × absence of protection`) +
        row("black_market_index", `${reg.blackMarket} — reliance on unsanctioned channels`) +
        row("enforcement_gap", `${reg.enforceGap} — illicit pressure minus state capacity`) +
        row("exhausted_lode", `${reg.exhausted ? 1 : 0} — ore mined out, no income today`) +
        row("founding_era", `${reg.era} — when the land was first settled`) +
        row("founding_age", `${reg.foundingAge}`) +
        row("legacy_advantage", `${reg.legacy} — head starts from founding age × grid`) +
        row("shock_legacy", `${reg.shock} — calamity that scarred this ground`) +
        row("shock_severity", `${reg.shockSeverity}`) +
        row("abandonment_index", `${reg.abandonment} — hysteresis: past value minus now`) +
        row("tenure_churn", `${reg.tenureChurn} — how often the land changed hands`) +
        row("segregation_index", `${reg.segregation} — wealth standing above neighbors`) +
        row("mobility_ceiling", `${reg.mobility} — chain-role × services × market access`) +
        row("social_trust", `${reg.socialTrust} — claiming the state vs routing around it`) +
        row("kinship_reliance", `${reg.kinship} — designed mirror of social_trust`) +
        row("cultural_distance", `${reg.culturalDistance} — distance from dominant culture`) +
        row("tenure_regime", `${reg.tenure} — whose land the registry recognizes`) +
        row("legibility_gap", `${reg.legibility} — how badly the census undercounts`) +
        row("uncounted_population", `${reg.uncounted} — add to pop for corrected rates`) +
        row("endowment_t0", `${reg.endowment0} — founding ore stock`) +
        row("wealth_t0", `${reg.wealthT0} — founding wealth`) +
        row("population_t0", `${Math.round(reg.popT0 * (1 + reg.rural))}`) +
        row("peak_wealth", `${reg.peakWealth} — high-water mark`) +
        row("ore_depleted", `${reg.oreDepleted ? 1 : 0} — mine died during the run`) +
        row("boom_bust", `${reg.boomBust} — settlement trajectory`) +
        row("won_arc", `${reg.wonArc || "null"} — what a won rising bought`) +
        row("elite_share", `${reg.eliteShare} — owners' row share of coin`) +
        row("elite_pop_pct", `${reg.elitePopPct} — owners' row headcount %`) +
        row("class_gap", `${reg.classGap} — coin-per-owner ÷ coin-per-laborer`) +
        row("tariff_burden", `${reg.tollBurden} — tariff at held gates`) +
        row("river_flux", `${reg.riverFlux} — accumulated rainfall flow; navigable if ≥40`) +
        row("downstream_blight", `${reg.downstreamBlight} — blight carried from upstream`) +
        `</table>`);

      // D2 (#138): WHAT THEY SAY / WHAT IS WRITTEN. The two registers on one
      // region, side by side, with the arithmetic of their disagreement under them.
      // This is the panel the whole surface exists for: not that the ledger is
      // wrong, but that the distance between the two is a NUMBER, computed from
      // legibility and distrust, leaning the way the office's interest leans.
      {
        // memoized per (model, params) and normally already primed by the last
        // export build — clicking a region must not rebuild the whole world
        const mine = (voicesFor(model, params) || []).filter(v => v.region_id === reg.id);
        const oral = mine.find(v => v.kind === "oral");
        const written = mine.find(v => v.kind === "written");
        if (oral || written) {
          const V = [`<div class="insp-sec">WHAT THEY SAY / WHAT IS WRITTEN</div>`];
          if (oral) V.push(`<div class="insp-voice"><b>the street</b> <span class="insp-band">${esc(oral.band)} · ${oral.sentiment > 0 ? "+" : ""}${oral.sentiment}</span><p>${esc(oral.text)}</p></div>`);
          if (written) V.push(`<div class="insp-voice"><b>the record</b> <span class="insp-band">${written.sentiment_written > 0 ? "+" : ""}${written.sentiment_written}${written.written.corridor ? " · corridor" : ""}</span><p>${esc(written.text)}</p></div>`);
          if (written) V.push(`<table>` +
            row("divergence", `${written.written.D} — 0.45·legibility_gap + 0.15·(100 − social_trust)`) +
            row("skew", `${written.written.skew > 0 ? "+" : ""}${written.written.skew} — ${esc(written.written.why)}`) +
            row("lead topic", `${esc(written.lead)} — what the entry is mostly about`) +
            `</table>`);
          V.push(`<div class="insp-note">The record is not a second opinion. It is the street's own sentiment moved by the skew above, toward whatever the office writing it has an interest in — which is not always the rosier direction.</div>`);
          L.push(V.join(""));
        }
      }
      document.getElementById("inspBody").innerHTML = L.join("");
    }

    // ---- E2 (#143): the reign controller -------------------------------------
    // Every card the seat is offered, in the order the years reach them. A
    // decision is ANSWERABLE at its own epoch: the reign walks the frontier
    // forward and stops at the first one it has not answered.
    const reignAnswered = (d) => reign.taken.some(t => t.split(":")[0] === d.key);
    const reignPending = () =>
      (model.decisions || []).filter(d => d.options.length > 1 && !reignAnswered(d))
        .sort((a, b) => a.epoch - b.epoch)[0] || null;

    // The seat's own vocabulary for the nine decisions. The card states the NEAR
    // edge only — §5 amendment (a): "Cards state the near edge; the far edge is
    // discovered." Anything here that promised the long edge would be the app
    // grading the choice before the world answers it, which is the thing the
    // whole instrument is against.
    const REIGN_CARD = {
      w: { kind: "the wound", brief: "Something has torn in the realm, and the seat is asked what it will spend to close it." },
      r: { kind: "the rising", brief: "A town has had enough. The wardline is ready; so is a room with a table in it." },
      d: { kind: "the Dominion", brief: "A fleet stands off the coast, and its envoys are polite. The quay can be opened or the approaches burned." },
      c: { kind: "the conduit", brief: "The dark country can be wired this year, on the metropole's credit rather than the realm's." },
      g: { kind: "the granary", brief: "The year has bled. The crown's own stores can be opened, or kept." },
      o: { kind: "the ore floor", brief: "The metropole names the price for what the diggers pull up. The seat may name a different one." },
      t: { kind: "the gates", brief: "Every road out of the realm passes a gate, and every gate is a number the seat sets." },
      s: { kind: "the spoil", brief: "The doctrine writes one country off to spare the rest. It can be reversed." },
      n: { kind: "the charter", brief: "The metropole wants a coast, and today it simply takes one. A governor may refuse." },
    };
    // Per-option phrasing: the road, in the seat's words, near edge only.
    const REIGN_ROAD = {
      hold: "Hold", borrow: "Charter the wire on the metropole's credit",
      open: "Open the granary", floor: "Name a floor the diggers keep",
      cut: "Cut the tariff", raise: "Raise the tariff",
      // the wound's ladder names a MEASURE, not a road, so each gets its own words
      retention_act: "Pass a Retention Act", crown_granary: "Open the Crown Granary",
      grid_charter: "Charter the grid outward", toll_amnesty: "Declare a Tariff Amnesty",
      dumping_reform: "Reform the dumping doctrine",
      disperse: "Spread the spoil thin", accept: "Let the charter stand",
      refuse: "Refuse the charter", won: "Let it run", crushed: "Send the wardline",
      averted: "Buy the peace", land: "Open the quay", repel: "Burn the approaches",
      mercy: "Mercy", fist: "The fist",
    };
    const reignRoadLabel = (opt) => REIGN_ROAD[opt] ||
      (opt.charAt(0).toUpperCase() + opt.slice(1)).replace(/_/g, " ");

    // Walk the frontier forward until a card stands or the reign reaches its end.
    // The frontier is what the MAP is allowed to show, so it stops AT the year of
    // the standing decision: the governor sees the realm as it was when the
    // question arrived, never as it will be once answered.
    function reignAdvance() {
      const d = reignPending();
      reign.standing = d && d.epoch <= reign.target ? d : null;
      reign.frontier = reign.standing ? reign.standing.epoch : reign.target;
      scrubEpoch = Math.min(reign.frontier, (model.epochSnaps || []).length - 1);
      const sc = document.getElementById("scrub");
      if (sc) { sc.value = scrubEpoch; document.getElementById("scrubVal").textContent = `${scrubEpoch}/${params.ep}`; }
      updateAgeLabel();
    }

    // The year's ledger, as the card shows it: what moved between the epoch before
    // the decision and the epoch it stands in. Plain deltas off epochSnaps — the
    // same numbers the export carries, no commentary.
    function reignDeltasHTML() {
      const snaps = model.epochSnaps || [];
      const e = Math.min(reign.frontier, snaps.length - 1);
      const prev = snaps[Math.max(0, e - 1)], now = snaps[e];
      if (!prev || !now) return "";
      const live = (S) => S.wealth.filter((_, i) => S.pop[i] > 0);
      const g0 = giniOf(live(prev)), g1 = giniOf(live(now));
      const tot = (S) => S.wealth.reduce((a, b) => a + b, 0);
      const settled = (S) => S.pop.filter(x => x > 0).length;
      const row = (label, a2, b2, dp) => {
        const dv = b2 - a2, sign = dv > 0 ? "+" : "";
        return `<tr><td>${label}</td><td>${b2.toFixed(dp)} <span class="dc-edge">(${sign}${dv.toFixed(dp)})</span></td></tr>`;
      };
      return `<table>${row("the gap", g0, g1, 2)}${row("total wealth", tot(prev), tot(now), 0)}` +
        `${row("towns standing", settled(prev), settled(now), 0)}</table>`;
    }

    // The gini line so far, revealed only as far as the frontier: the card may not
    // plot a year the governor has not lived.
    function reignSparkHTML() {
      const snaps = (model.epochSnaps || []).slice(0, Math.min(reign.frontier, (model.epochSnaps || []).length - 1) + 1);
      if (snaps.length < 2) return "";
      const gs = perEpochGini(snaps);
      const W = 190, H = 38, lo = Math.min(...gs), span = (Math.max(...gs) - lo) || 1;
      const pts = gs.map((g, i) => `${((i / Math.max(1, reign.target)) * W).toFixed(1)},${(H - 4 - ((g - lo) / span) * (H - 10)).toFixed(1)}`).join(" ");
      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="the gap so far">` +
        `<polyline points="${pts}" fill="none" stroke="#221d16" stroke-width="1.2" opacity="0.8"/></svg>`;
    }

    function updateDilemmaCard() {
      const card = document.getElementById("dilemmaCard");
      if (!card) return;
      const d = reign.standing;
      card.style.display = reign.on && d ? "" : "none";
      if (!reign.on || !d) return;
      const C = REIGN_CARD[d.kind] || { kind: d.kind, brief: "" };
      document.getElementById("dcYear").textContent = `Year ${1000 + 25 * d.epoch}`;
      document.getElementById("dcKind").textContent = C.kind;
      document.getElementById("dcBrief").textContent = C.brief;
      // D2 (#138) seam: voices mount here when the gate opens. Empty until then.
      document.getElementById("dcVoices").innerHTML = "";
      const opts = document.getElementById("dcOptions");
      opts.innerHTML = d.options.map((o, k) =>
        `<button type="button" data-opt="${k}"><b>${esc(reignRoadLabel(o))}</b>` +
        `<span class="dc-edge">${k === 0 ? "what the dice would have done" : "the seat decides otherwise"}</span></button>`
      ).join("");
      opts.querySelectorAll("button").forEach(b =>
        b.addEventListener("click", () => reignChoose(+b.dataset.opt)));
      document.getElementById("dcDeltas").innerHTML = reignDeltasHTML();
      document.getElementById("dcSpark").innerHTML = reignSparkHTML();
    }

    // Answering is the C1 pattern applied to a decision rather than a policy:
    // append the road, recompute the SAME world shape, walk on. `params.ep` never
    // moves, so the history the reign is played against is the history it ends in.
    function reignChoose(k) {
      const d = reign.standing;
      if (!d) return;
      reign.taken.push(`${d.key}:${k}`);
      params.ch = reign.taken.join(",");
      reignRecompute();
    }
    function reignRecompute() {
      model = applyAttributes(topology, params, geo);
      // a fork can retire a decision the governor already answered (a different
      // history reaches different cards), so drop entries the world no longer
      // offers — the parser ignores them anyway, and the seat should not be told
      // it decided something that never came up.
      const live = new Set((model.decisions || []).map(x => x.key));
      reign.taken = reign.taken.filter(t => live.has(t.split(":")[0]));
      params.ch = reign.taken.join(",");
      delete model._seatRun;
      reignAdvance();
      document.getElementById("timeline").innerHTML = timelineHTML(model, params);
      render(model, params);
      renderInspector();
      updateDilemmaCard();
      updateReignPanel();
      updateReignVerdict();
      writeHash();
    }

    function updateReignPanel() {
      const st = document.getElementById("reignState");
      const btn = document.getElementById("reignTake");
      if (!st || !btn) return;
      st.style.display = reign.on ? "" : "none";
      btn.textContent = reign.on ? "Leave the seat" : "Take the Seat";
      btn.disabled = !reign.on && !reignAvailable(params);
      btn.title = btn.disabled ? "A founding snapshot has no years to reign over. Run the world forward first." : "";
      const rc = document.getElementById("reignRecant");
      if (rc) rc.disabled = reign.taken.length === 0;
      const hint = document.getElementById("reignHint");
      if (!hint) return;
      if (!reign.on) { hint.textContent = ""; return; }
      const n = reign.taken.length;
      hint.textContent = reign.standing
        ? `Year ${1000 + 25 * reign.standing.epoch}. A decision stands; the map is held at this year until you answer it.` +
          (n ? ` ${n} decree${n === 1 ? "" : "s"} so far.` : "")
        : `The reign is run to ${1000 + 25 * reign.target}. ${n ? `${n} decree${n === 1 ? "" : "s"} stand in the record.` : "The history offered no forks."}`;
    }

    // Taking the seat re-runs nothing: the world is already computed, and the only
    // change is which year the map is allowed to show. Leaving it restores the
    // present. `ch` survives both, which is what "Abdicate keeps ch in the hash"
    // means — a reign you walked away from is still a reign you can send.
    function reignTake(on) {
      if (on && !reignAvailable(params)) { toast("no years to reign over: run the world forward first"); return; }
      reign.on = on;
      reign.target = reignTargetEp(params);
      if (on) {
        reign.taken = params.ch ? params.ch.split(",").filter(Boolean) : [];
        if (cfOn) { cfOn = false; updateCf(); }     // §5.1: no counterfactual mid-reign (spoiler)
        reignAdvance();
      } else {
        reign.standing = null;
        scrubEpoch = params.ep;
        const sc = document.getElementById("scrub");
        if (sc) { sc.value = params.ep; document.getElementById("scrubVal").textContent = `${params.ep}/${params.ep}`; }
        updateAgeLabel();
      }
      document.getElementById("cfBtn").disabled = on;
      document.getElementById("cfBtnGrid").disabled = on;
      document.getElementById("cfBtnBoth").disabled = on;
      render(model, params);
      updateDilemmaCard();
      updateReignPanel();
      updateReignVerdict();
    }
    function reignRecant() {
      if (!reign.taken.length) return;
      reign.taken.pop();
      params.ch = reign.taken.join(",");
      reignRecompute();
    }
    // A reign is played against ONE world. Change the rock or the clock and the
    // reign is against a history that no longer exists, so the seat is vacated to
    // a defined state rather than left standing in a world that moved under it.
    function reignAbortOnWorldChange() {
      if (!reign.on) return;
      reignTake(false);
      toast("the world changed under the reign: the seat is vacant");
    }

    // The verdict on a reign: the history played, against the one the dice would
    // have run. Same instrument as C1 — run the alternate, take plain numbers,
    // restore the world as played — pointed at `ch:""` instead of a policy knob.
    // §3.5's axes only (gap x floor x growth), plus what the years cost in events.
    // No score: the judge argues, and the table is the argument's evidence.
    function updateReignVerdict() {
      const box = document.getElementById("reignVerdict");
      if (!box) return;
      const done = reign.on && !reign.standing;
      box.style.display = done ? "" : "none";
      if (!done) return;
      const played = getFindings(model);
      const playedEv = model.events.length;
      // the auto-history: identical in everything but the reign
      const autoModel = applyAttributes(topology, { ...params, ch: "" }, geo);
      const autoF = computeFindings(autoModel);
      const autoEv = autoModel.events.length;
      const dec = (model.decisions || []).filter(d => d.options.length > 1).length;

      // G5 finding 6, the null-fork reign: a history that offered no forks gets a
      // line, not a diff table of a world identical to itself.
      if (!reign.taken.length) {
        document.getElementById("rvJudgment").innerHTML =
          dec === 0
            ? `<i>This history offered no forks. Nothing in the ${reign.target} epochs of ${esc(model.capitalName)} turned on a decision the seat could have taken differently, so there is no reign to judge — only the world, which is judged in the findings above.</i>`
            : `<i>You took the seat and let every die stand. The history is the dice's own, and the verdict on it is the verdict on any unreigned world.</i>`;
        document.getElementById("rvTable").innerHTML = "";
        return;
      }
      const jl = composeVerdict(model, params, { surface: "reign-verdict" });
      document.getElementById("rvJudgment").innerHTML =
        `${jl && jl.text ? esc(jl.text) : ""}`;
      const g = (F) => F.gini, fl = (F) => F.floor.p10, gr = (F) => F.growth.per_capita;
      const row = (label, a2, b2, dp) => {
        const d2 = b2 - a2, sign = d2 > 0 ? "+" : "";
        return `<tr><td>${label}</td><td>${a2.toFixed(dp)}</td><td>${b2.toFixed(dp)}</td>` +
          `<td>${d2 === 0 ? "—" : `${sign}${d2.toFixed(dp)}`}</td></tr>`;
      };
      document.getElementById("rvTable").innerHTML =
        `<table><tr><th></th><th>the dice's history</th><th>your reign</th><th>the difference</th></tr>` +
        row("the gap (gini)", g(autoF), g(played), 2) +
        row("the floor (poorest tenth)", fl(autoF), fl(played), 0) +
        row("growth per head", gr(autoF), gr(played), 1) +
        row("events", autoEv, playedEv, 0) +
        `<tr><td>the §3.5 reading</td><td>${esc(autoF.verdict.cell)}, ${esc(autoF.verdict.growth)}</td>` +
        `<td>${esc(played.verdict.cell)}, ${esc(played.verdict.growth)}</td><td>${autoF.verdict.class === played.verdict.class ? "the same story" : "a different story"}</td></tr>` +
        `<tr><td>decrees</td><td>0</td><td>${reign.taken.length} of ${dec} forks offered</td><td></td></tr>` +
        `</table>`;
    }

    // ---- The counterfactual (C1) ---------------------------------------------
    // One button re-runs THIS world with lambda = 0 and puts the two
    // injustice maps side by side. Built on stage-3 purity: run the
    // alternate, extract plain numbers, restore the real world — the
    // export is byte-identical before and after.
    let cfOn = false, cfMode = "db";
    const CF_MODES = {
      db:   { over: (p) => ({ ...p, db: 0 }),        capR: "DISPERSED (spoil spread, none aimed): injustice",
              already: (p) => p.db < 34,
              note: `This world already disperses its spoil (doctrine below concentrate): the blight falls where the wind and the water carry it, with no hand aiming it. Concentrate or treat to see what a doctrine adds.` },
      gt:   { over: (p) => ({ ...p, gt: 0 }),        capR: "THE FULL GRID (threshold 0): injustice",
              already: (p) => p.gt === 0,
              note: `This world already wires everyone (threshold 0): the grid is a right, not a return. Raise the grid threshold to see what the ledgers withhold.` },
      both: { over: (p) => ({ ...p, db: 0, gt: 0 }), capR: "BOTH MERCIES (dispersed, threshold 0): injustice",
              already: (p) => p.db < 34 && p.gt === 0,
              note: `This world already runs on both mercies. There is nothing left to forgive it.` }
    };
    function cfPaneSVG(vals) {
      const parts = [`<svg viewBox="0 0 ${WX} ${WY}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">`];
      model.regions.forEach((reg, i) =>
        parts.push(`<path d="${cart.cellD[i]}" fill="${rampColor(RAMPS.injustice, clamp(vals[i] * 1.6, 0, 1))}" stroke="#fff" stroke-width="2"/>`));
      parts.push(`<path d="${cart.waterD}" fill-rule="evenodd" fill="#c3dde7" stroke="#3f7f9d" stroke-width="1.5"/>`);
      parts.push(`</svg>`);
      return parts.join("");
    }
    function updateCf() {
      const box = document.getElementById("cfBox");
      box.style.display = cfOn ? "" : "none";
      if (!cfOn) return;
      const note = document.getElementById("cfNote");
      const grid = document.getElementById("cfGrid");
      const stats = document.getElementById("cfStats");
      const MODE = CF_MODES[cfMode];
      if (MODE.already(params)) {
        note.innerHTML = MODE.note;
        grid.style.display = "none"; stats.innerHTML = "";
        return;
      }
      note.innerHTML = "";
      grid.style.display = "";
      // the alternate world: identical in everything but the policy
      const cfModel = applyAttributes(topology, MODE.over(params), geo);
      const cfVals = cfModel.regions.map(r => (r.blight / 100) * (1 - r.wealth / 100));
      const cfF = computeFindings(cfModel);
      const cfPlagues = cfModel.events.filter(ev => ev.type === "blight_plague").length;
      const cfDark = cfModel.regions.filter(r => !r.onConduit).length;
      // restore the world as rolled (stage 3 is pure: byte-identical)
      model = applyAttributes(topology, params, geo);
      const asVals = model.regions.map(r => (r.blight / 100) * (1 - r.wealth / 100));
      const asF = getFindings(model);
      const asPlagues = model.events.filter(ev => ev.type === "blight_plague").length;
      const asDark = model.regions.filter(r => !r.onConduit).length;
      document.getElementById("cfCapL").innerHTML = `AS ROLLED (${model.disposalDoctrine}, threshold ${params.gt}): injustice`;
      document.getElementById("cfCapR2").innerHTML = MODE.capR;
      document.getElementById("cfLeft").innerHTML = cfPaneSVG(asVals);
      document.getElementById("cfRight").innerHTML = cfPaneSVG(cfVals);
      // #178: blight_ratio is over the realm's TOWNS now, and is null where too few
      // stand to rank a fifth against a fifth. Guard the arithmetic, or a sparse world
      // renders "null×" and a NaN delta.
      const haveRatio = asF.blight_ratio !== null && cfF.blight_ratio !== null;
      const dRatio = haveRatio ? Math.round((asF.blight_ratio - cfF.blight_ratio) * 10) / 10 : 0;
      const ratioCell = (v) => v === null ? "too few towns to rank" : `<b>${v}&times;</b>`;
      const dDark = asDark - cfDark;
      const verdict = cfMode === "gt"
        ? (dDark > 0
          ? `The charter alone lights <b>${dDark} settlement${dDark === 1 ? "" : "s"}</b> the ledgers left in darkness. <b>The gap between these maps is a policy.</b>`
          : `The ledgers already reached everyone here; the charter would change nothing. Luck, not virtue.`)
        : cfMode === "both"
        ? `Both mercies together: <b>${dRatio > 0 ? dRatio + "&times; less blight on the poorest fifth" : "the blight unchanged"}</b> and <b>${dDark > 0 ? dDark + " settlements lit" : "the grid unchanged"}</b>. <b>The gap between these maps is a policy.</b>`
        : !haveRatio
        ? `Too few towns stand in this realm to rank a poorest fifth against a richest one, so the doctrine's share of the poison cannot be read here. That is a limit of the measurement, not a verdict about the world.`
        : dRatio > 0
        ? `The doctrine alone puts <b>${dRatio}&times; extra blight</b> on the poorest fifth of towns, over the dispersed spread the wind and water would have made. <b>The gap between these maps is a policy.</b>`
        : `In this world the dispersed spread already found the poor; the doctrine moved little the terrain had not. That kind of innocence is luck, not virtue. A doctrine can also land the poison on the RICH, where the ratio reads the other way.`;
      stats.innerHTML = verdict +
        `<table><tr><th></th><th>as rolled</th><th>the counterfactual</th></tr>` +
        `<tr><td>poorest fifth of towns' blight vs richest fifth's</td><td>${ratioCell(asF.blight_ratio)}</td><td>${ratioCell(cfF.blight_ratio)}</td></tr>` +
        `<tr><td>settlements off the grid</td><td>${asDark}</td><td>${cfDark}</td></tr>` +
        `<tr><td>plagues in the record</td><td>${asPlagues}</td><td>${cfPlagues}</td></tr>` +
        `<tr><td>gini at the close</td><td>${asF.gini.toFixed(2)}</td><td>${cfF.gini.toFixed(2)}</td></tr></table>`;
    }

    // ---- State + recompute orchestration ------------------------------------
    let params = { ...DEFAULTS };
    let topology = null;   // regions with geology baked in (stages 1+2)
    let geo = null;        // world-level geology (wind)
    let model = null;
    let view = "wealth";   // A3 (#120, decision 3): boot into the neutral coin, not a verdict
    let mapMode = "data";  // #63: atlas = the pen's map, data = the lens; render-only
    let showPoi = false;   // a data plate is about its data; the gazetteer is one click away (the atlas always shows it)
    // #63 wants the numbers hover-only in data mode; the suite counts them,
    // so the flag stays true until the hover layer lands
    const SHOW_NUMBERS = true;
    let scrubEpoch = 0;    // preview-only: which epoch the map shows

    // ---- E2 (#143): THE REIGN ------------------------------------------------
    // §5.1's Core mechanism says the controller re-runs with `ep: frontier` and
    // reads the decisions for that epoch. MEASURED, IT CANNOT: `ep` is not a
    // playback length, it is a world-shaping parameter. #88's `evWindow` scales
    // one-shot event scheduling by the total run length, so the SAME draw lands
    // on a different year in a 4-epoch world than in a 10-epoch one. Events at
    // ep=N are a prefix of events at ep=10 in 0 of 60 worlds. Stepping `ep` would
    // show the governor a different world at every step, and the reign they built
    // would be against a history that never happens at the final `ep`.
    //
    // So the frontier is a REVEAL, not a re-run: `ep` stays at the target and the
    // year we are living is `scrubEpoch`, which already exists for exactly this
    // (the map, the region event stamps and the age label all honour it). A card
    // resolves by appending to `params.ch` and recomputing THE SAME WORLD SHAPE —
    // which is what `ch`'s epoch-qualified keys were built for, and what
    // tools/proto/reign-proto.mjs --sample already does headlessly.
    const reign = {
      on: false,        // is the seat taken
      frontier: 0,      // the year being lived; the map shows no further
      standing: null,   // the decision awaiting an answer, or null
      taken: [],        // ch entries in the order the governor added them
      target: 0,        // the epoch the reign runs to (params.ep at the outset)
    };
    // §5.1 writes this target as `params.ep > 0 ? params.ep : 8`, which assumed the
    // controller could SET the length. It cannot: `ep` shapes the world (see above),
    // so falling back to 8 would reign over a history the page is not showing. The
    // target is the world's own length, and a founding snapshot has no years to
    // reign over at all — the seat is simply not offered there.
    const reignTargetEp = (p) => p.ep;
    const reignAvailable = (p) => p.ep > 0;

    // ---- The camera (#116/#117): the main map's viewBox becomes a pan/zoom rect
    // over the world [0,W]². It is a module-level value, so it survives render()'s
    // innerHTML rebuilds untouched; the counterfactual panes (cfPaneSVG) carry no
    // #map and keep their whole-world framing. Click math moved to
    // getScreenCTM().inverse(), so any viewBox is correct — the old square-box
    // invariant is retired.
    let cam = null;                 // {x,y,w,h} in SVG user space (= the viewBox), null before first frame
    let _pendingCam = null;         // {x,y,z} parsed from a cam= hash, materialized once the box is known
    const CAM_MAX_ZOOM = 16;        // deepest zoom: viewBox = contain / 16
    const CAM_SLOP = 5;             // px: sub-threshold pointer travel stays a click (inspect/pin unharmed)
    let suppressClick = false;      // a pan just ended on this pointer — swallow the click it spawns
    const _ptrs = new Map();        // live pointers (id -> {x,y}) for pan + pinch
    let _drag = null;               // active one-finger pan
    let _pinch = null;              // active two-finger zoom
    let _settleTimer = null;

    function mapSvg() { const s = document.getElementById("stage"); return s ? s.querySelector("#map") : null; }
    function mapBox() {
      const el = document.getElementById("stage"); // the frame, which exists before the first map does
      if (!el || typeof el.getBoundingClientRect !== "function") return null;
      const b = el.getBoundingClientRect();
      return (b && b.width > 0 && b.height > 0) ? b : null;
    }
    // the pixel box's aspect (h/w); 1 (square) when unmeasurable — jsdom, or before
    // the first paint. The plate is CSS-square, so this is ~1 in the browser too.
    function camAspect() { const b = mapBox(); return b ? b.height / b.width : 1; }
    // the smallest viewBox at the box's aspect that shows the whole world — min zoom.
    function camContain() {
      const a = camAspect();               // viewport h/w
      const worldA = WY / WX;              // the world's own h/w (0.625 at 16:10)
      let w, h;
      if (a >= worldA) { w = WX; h = WX * a; }  // viewport taller than the world → fit width, mat top/bottom
      else { h = WY; w = WY / a; }              // viewport wider → fit height, mat left/right
      return { x: (WX - w) / 2, y: (WY - h) / 2, w, h };
    }
    // the default: the world fills the viewport WIDTH (a wider box then pans N–S).
    function camFitWidth() { return clampRect({ x: 0, y: 0, w: WX, h: WX * camAspect() }); }
    function clampRect(c) {
      const contain = camContain();
      c.w = Math.min(c.w, contain.w);
      c.h = Math.min(c.h, contain.h);
      c.x = c.w >= WX ? (WX - c.w) / 2 : clamp(c.x, 0, WX - c.w);
      c.y = c.h >= WY ? (WY - c.h) / 2 : clamp(c.y, 0, WY - c.h);
      return c;
    }
    function clampCam() { if (cam) clampRect(cam); }
    function ensureCam() {
      if (cam) return;
      if (_pendingCam) {
        const a = camAspect(), contain = camContain();
        const w = clamp(WX / _pendingCam.z, contain.w / CAM_MAX_ZOOM, contain.w);
        cam = { x: _pendingCam.x, y: _pendingCam.y, w, h: w * a };
        clampCam();
        _pendingCam = null;
      } else {
        cam = camFitWidth();
      }
    }
    const camN = (v) => Math.round(v * 100) / 100;   // 2-dp viewBox numbers, stable strings
    function camViewBox() { ensureCam(); return `${camN(cam.x)} ${camN(cam.y)} ${camN(cam.w)} ${camN(cam.h)}`; }
    function applyCam() {   // cheap: update the live viewBox during a gesture, no full re-render
      const svg = mapSvg();
      if (svg && cam) svg.setAttribute("viewBox", camViewBox());
      placeBase();
      updateScaleBar();
    }
    // zoom compensation for labels/glyphs: world-unit sizes × this hold screen size.
    // EXACTLY 1 at fit/contain, so the default render stays byte-for-byte unchanged.
    function labelZoom() { ensureCam(); return clamp(cam.w / WX, 1 / CAM_MAX_ZOOM, 1); }
    function camIsDefault() {
      ensureCam();
      const f = camFitWidth();
      return Math.abs(cam.x - f.x) < 0.5 && Math.abs(cam.y - f.y) < 0.5 &&
             Math.abs(cam.w - f.w) < 0.5 && Math.abs(cam.h - f.h) < 0.5;
    }
    // client (screen) px -> SVG user coords, correct under any viewBox/pan/zoom.
    // null when unavailable (jsdom, or a detached node) so callers fall back safely.
    function clientToUser(svg, clientX, clientY) {
      if (!svg || typeof svg.getScreenCTM !== "function" || typeof svg.createSVGPoint !== "function") return null;
      const m = svg.getScreenCTM();
      if (!m || typeof m.inverse !== "function") return null;
      const pt = svg.createSVGPoint(); pt.x = clientX; pt.y = clientY;
      const loc = pt.matrixTransform(m.inverse());
      return (isFinite(loc.x) && isFinite(loc.y)) ? { x: loc.x, y: loc.y } : null;
    }
    // set the viewBox width to targetW, keeping the given screen point pinned.
    function zoomToWidthAbout(svg, clientX, clientY, targetW) {
      ensureCam();
      const contain = camContain();
      targetW = clamp(targetW, contain.w / CAM_MAX_ZOOM, contain.w);
      const before = clientToUser(svg, clientX, clientY);
      const scale = targetW / cam.w;
      if (before) { cam.x = before.x - (before.x - cam.x) * scale; cam.y = before.y - (before.y - cam.y) * scale; }
      cam.w = targetW; cam.h = cam.h * scale;
      clampCam(); applyCam(); scheduleSettle();
    }
    function zoomAbout(svg, clientX, clientY, factor) { ensureCam(); zoomToWidthAbout(svg, clientX, clientY, cam.w * factor); }
    // zoom about the viewport centre — used by the HUD buttons + keyboard (no CTM
    // needed, so it works headlessly); renders synchronously since it is discrete.
    function zoomAboutCenter(factor) {
      ensureCam();
      const cx = cam.x + cam.w / 2, cy = cam.y + cam.h / 2;
      const contain = camContain();
      const nw = clamp(cam.w * factor, contain.w / CAM_MAX_ZOOM, contain.w);
      const scale = nw / cam.w;
      cam.w = nw; cam.h = cam.h * scale;
      cam.x = cx - cam.w / 2; cam.y = cy - cam.h / 2;
      clampCam(); camRenderNow();
    }
    function camRenderNow() { if (model) render(model, params); else applyCam(); writeHash(); }
    // debounced "semantic settle" for continuous gestures: one re-render with the
    // declutter re-run and labels/glyphs re-sized for the new zoom (§2.5 hybrid).
    function scheduleSettle() {
      if (typeof setTimeout !== "function") { if (model) render(model, params); writeHash(); return; }
      if (_settleTimer) clearTimeout(_settleTimer);
      _settleTimer = setTimeout(() => { _settleTimer = null; if (model) render(model, params); writeHash(); }, 130);
    }
    function updateScaleBar() {
      const cap = document.querySelector("#scaleBar .scale-cap");
      if (!cap || !cam) return;
      // the bar is a fixed 20% of the viewport; the world's WIDTH (WX) reads as
      // 100 leagues, so 20% of a cam.w-wide view is (20 * cam.w / WX) leagues —
      // 20 at fit-width, honest at any zoom (the fixed 16:10 world is 100 leagues across).
      const leagues = 20 * cam.w / WX;
      const nice = leagues >= 10 ? Math.round(leagues) : Math.round(leagues * 10) / 10;
      cap.textContent = `${nice} leagues`;
    }

    // ---- Map pointer wiring: pan + pinch + wheel + double-click zoom, re-bound on
    // every render (the old #map dies with the innerHTML rebuild, taking its
    // listeners). onMapClick stays on the click event so a plain tap still inspects.
    function wireMap(svg) {
      if (!svg) return;
      svg.addEventListener("click", onMapClick);
      svg.addEventListener("dblclick", onMapDblClick);
      svg.addEventListener("wheel", onMapWheel, { passive: false });
      svg.addEventListener("pointerdown", onMapPointerDown);
      svg.addEventListener("mousedown", (e) => { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); }); // Safari would select the page's text
      svg.addEventListener("pointermove", onMapPointerMove);
      svg.addEventListener("pointerup", onMapPointerUp);
      svg.addEventListener("pointercancel", onMapPointerUp);
    }
    function onMapWheel(e) {
      e.preventDefault();
      // scroll up (deltaY<0) zooms in; about the cursor
      zoomAbout(e.currentTarget, e.clientX, e.clientY, Math.exp((e.deltaY || 0) * 0.0015));
    }
    function onMapDblClick(e) { e.preventDefault(); zoomAbout(e.currentTarget, e.clientX, e.clientY, 0.5); }
    function onMapPointerDown(e) {
      const svg = e.currentTarget;
      suppressClick = false;   // a new gesture starts clean: never let a stale flag swallow this tap
      _ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (_ptrs.size === 2) {                       // a pinch takes over from any pan
        _drag = null;
        const [a, b] = [..._ptrs.values()];
        ensureCam();
        _pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, camw0: cam.w };
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;   // left button only
      ensureCam();
      _drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, camx0: cam.x, camy0: cam.y, moved: false };
      if (svg.setPointerCapture) { try { svg.setPointerCapture(e.pointerId); } catch (_) {} }
    }
    function onMapPointerMove(e) {
      if (_ptrs.has(e.pointerId)) _ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (_pinch && _ptrs.size >= 2) {
        const [a, b] = [..._ptrs.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > 0) zoomToWidthAbout(e.currentTarget, (a.x + b.x) / 2, (a.y + b.y) / 2, _pinch.camw0 * (_pinch.d0 / d));
        return;
      }
      if (!_drag || e.pointerId !== _drag.id) return;
      const b = mapBox();
      if (!b) return;
      const dx = e.clientX - _drag.x0, dy = e.clientY - _drag.y0;
      if (!_drag.moved && Math.hypot(dx, dy) <= CAM_SLOP) return;   // still a click
      _drag.moved = true;
      cam.x = _drag.camx0 - dx * cam.w / b.width;
      cam.y = _drag.camy0 - dy * cam.h / b.height;
      clampCam(); applyCam();
    }
    function onMapPointerUp(e) {
      const wasPinch = !!_pinch;
      _ptrs.delete(e.pointerId);
      if (_ptrs.size < 2) _pinch = null;
      let dragged = false;
      if (_drag && e.pointerId === _drag.id) {
        const svg = e.currentTarget;
        if (svg && svg.releasePointerCapture) { try { svg.releasePointerCapture(e.pointerId); } catch (_) {} }
        dragged = _drag.moved;
        if (dragged) suppressClick = true;   // the click this pointerup spawns is a pan artefact
        _drag = null;
      }
      if (dragged || wasPinch) scheduleSettle();
    }

    function regenerateTopology() {
      reignAbortOnWorldChange();        // redraws the old world, so it goes before the new ground lands
      topology = buildTopology(params);
      geo = buildGeology(topology, params);   // stage 2: seed + topology only
      recomputeAttributes();
    }
    let toastT = null, _booted = false;
    function toast(msg) {
      let el = document.getElementById("toast");
      if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(toastT);
      toastT = setTimeout(() => el.classList.remove("show"), 1100);
    }
    function recomputeAttributes() {    // stage 3 only — geology untouched
      reignAbortOnWorldChange();        // E2: a reign is played against ONE world
      model = applyAttributes(topology, params, geo);
      scrubEpoch = params.ep;           // land on the present
      const row = document.getElementById("scrubRow");
      row.style.display = params.ep > 0 ? "" : "none";
      const sc = document.getElementById("scrub");
      sc.max = params.ep; sc.value = params.ep;
      document.getElementById("scrubVal").textContent = `${params.ep}/${params.ep}`;
      document.getElementById("timeline").innerHTML = timelineHTML(model, params);
      updateAgeLabel();
      delete model._seatRun;
      if (inspectId >= model.regions.length) inspectId = -1;
      selFeat = null; // U3: a new world invalidates any selected feature
      render(model, params);
      renderInspector();
      updateCf();
      // E2: the seat's availability tracks the world — a founding snapshot offers
      // no years to reign over, and this is the only place `ep` can have changed.
      updateReignPanel();
      updateDilemmaCard();
      updateReignVerdict();
      writeHash();
      if (_booted) toast("World recomputed"); // the rewrite is never silent
      _booted = true;
    }

    // Coalesce rapid re-render requests (view/POI/mode toggles, scrub drags)
    // into one paint per frame, so a fast drag does not rebuild the SVG dozens
    // of times. Model recompute stays synchronous; only the redraw is deferred.
    let _renderPending = false;
    function scheduleRender() {
      if (_renderPending || !model) return;
      // no frame scheduler (jsdom, old embedders): paint now, correctness
      // beats coalescing wherever there is no frame to coalesce into
      if (typeof requestAnimationFrame !== "function") { render(model, params); return; }
      _renderPending = true;
      requestAnimationFrame(() => { _renderPending = false; render(model, params); });
    }

    // ---- URL hash <-> params (shareable, reproducible worlds) ---------------
    function writeHash() {
      const p = new URLSearchParams();
      p.set("seed", params.seed);
      if (params.fate) p.set("fate", params.fate);   // off-default only (the lens= precedent)
      // E2 (#143): the reign rides the URL, off-default only, on the same
      // precedent. This is the whole persistence layer for a reign — abdicating
      // keeps `ch`, so the link in the bar is always the history as played.
      if (params.ch) p.set("ch", params.ch);
      if (params.world && params.world !== DEFAULTS.world) p.set("world", params.world); // the Concordat era stays clean
      p.set("regions", params.regions);
      p.set("relax", params.relax);
      if (params.bias !== DEFAULTS.bias) p.set("bias", params.bias); // B10: bias retired into legacy; emit off-default only (forward-compat)
      p.set("we", params.we); p.set("wf", params.wf);
      p.set("wt", params.wt); p.set("wg", params.wg);
      p.set("gt", params.gt);
      p.set("db", params.db);
      p.set("iq", params.iq);
      if (params.order !== DEFAULTS.order) p.set("order", params.order); // B9: keep the default link clean
      if (params.openness !== DEFAULTS.openness) p.set("openness", params.openness); // B10: hb retired into openness; emit off-default only
      p.set("ep", params.ep);
      if (params.capital) { p.set("cx", round2(params.capital[0])); p.set("cy", round2(params.capital[1])); }
      // the lens and mode change what a shared map argues, so they ride along —
      // but only off-default, so stock links stay exactly as they always were
      if (view !== "wealth") p.set("lens", view);
      if (mapMode !== "data") p.set("mode", mapMode);
      // the camera rides too, off-default only (the lens= precedent): a share link
      // reproduces the exact view; a fit-width/contain view keeps the link clean.
      if (cam && !camIsDefault()) p.set("cam", `${round2(cam.x)},${round2(cam.y)},${round2(WX / cam.w)}`);
      history.replaceState(null, "", "#" + p.toString());
    }
    // lens/mode arrive OUTSIDE readHash's return shape on purpose: params stays
    // byte-compatible with every consumer; the view state applies to the DOM here
    function applyHashView() {
      const p = new URLSearchParams(location.hash.replace(/^#/, ""));
      const lens = p.get("lens");
      if (lens && LENSES[lens]) {
        view = lens;
        const r = document.querySelector(`input[name="view"][value="${lens}"]`);
        if (r) r.checked = true;
      }
      const m = p.get("mode") === "atlas" ? "atlas" : "data";
      if (m !== mapMode) {
        mapMode = m;
        document.getElementById("modeAtlas").classList.toggle("on", m === "atlas");
        document.getElementById("modeData").classList.toggle("on", m === "data");
      }
      // the camera: the hash fully drives the frame on load/hashchange. cam is
      // rebuilt from cam= (or the default) by ensureCam once the box is known.
      // (Our own writeHash uses replaceState, which never fires hashchange — so
      // interacting never round-trips back through here and resets the view.)
      const camStr = p.get("cam");
      _pendingCam = null;
      if (camStr) {
        const a = camStr.split(",").map(Number);
        if (a.length === 3 && a.every(isFinite) && a[2] > 0) _pendingCam = { x: a[0], y: a[1], z: a[2] };
      }
      cam = null;
      syncLensChip();
    }
    // #172: the parser lives in the engine now, so the app and the tooling read a
    // hash the same way by construction. Change the schema in engine.mjs.
    function readHash() {
      return parseHash(location.hash);
    }

    // ---- UI sync ------------------------------------------------------------
    function syncControls() {
      const set = (id, v) => { document.getElementById(id).value = v; };
      set("seed", params.seed); set("fate", params.fate); set("world", params.world); set("regions", params.regions); set("relax", params.relax);
      set("we", params.we); set("wf", params.wf);
      set("wt", params.wt); set("wg", params.wg); set("gt", params.gt); set("db", params.db); set("order", params.order); set("openness", params.openness); set("ep", params.ep);
      document.getElementById("regionsVal").textContent = params.regions;
      document.getElementById("relaxVal").textContent = params.relax;
      for (const kid of ["we", "wf", "wt", "wg", "gt", "iq", "order", "openness", "ep"])
        document.getElementById(kid + "Val").textContent = params[kid];
      // B4 (#126): the disposal knob reads out its DOCTRINE, not a bare number
      document.getElementById("dbVal").textContent =
        params.db + " · " + (params.db < 34 ? "disperse" : params.db < 67 ? "concentrate" : "treat");
      // the hints say what the dial does; the default says where home is
      if (!document.body.dataset.hintsStamped) {
        document.body.dataset.hintsStamped = "1";
        for (const [kid, dv] of Object.entries(DEFAULTS)) {
          const el = document.getElementById(kid);
          const row = el && el.closest ? el.closest(".row") : null;
          const hint = row ? row.querySelector(".hint") : null;
          if (hint && typeof dv === "number") hint.textContent += ` Default ${dv}.`;
        }
      }
    }

    // ---- The institutions card (#91): the record's built landscape ----------
    function institutionsHTML(model) {
      const counts = {};
      (model.structures || []).forEach(s => { counts[s.type] = (counts[s.type] || 0) + 1; });
      const ORDER = ["counting_house", "temple", "keep", "library", "guildhall", "market", "tavern"];
      const rows = ORDER.filter(t => counts[t]).map(t =>
        `<tr><td>${MARK_NAMES[t] || t}</td><td>${counts[t]}</td></tr>`).join("");
      if (!rows) return `<div class="sec-title">THE INSTITUTIONS</div><div class="insp-ev">nothing stands but huts and roads.</div>`;
      const chTowns = model.regions.filter(r => (r.structures || []).includes("counting_house"))
        .sort((a, b) => b.eliteShare - a.eliteShare);
      const st = chTowns.length ? model.settlements.find(s => s.regionId === chTowns[0].id) : null;
      return `<div class="sec-title">THE INSTITUTIONS</div><table>${rows}</table>` +
        (st ? `<div class="insp-ev">the sharpest counting-house town is <b>${esc(st.name)}</b>. The house banks the coin to the owners' row (+6 elite share).</div>` : "");
    }

    // ---- The drift (#93): a region's history as sparklines ------------------
    // Pure string builder; preserveAspectRatio=none stretches to the table cell,
    // so only shapes live inside. The gold cursor marks the scrubbed epoch.
    function sparkSVG(vals, cursor) {
      if (!vals || vals.length < 2) return "";
      const SW = 120, SH = 22, mn = Math.min(...vals), span = (Math.max(...vals) - mn) || 1;
      const X = (i) => (i / (vals.length - 1)) * SW, Y = (v) => SH - 3 - ((v - mn) / span) * (SH - 6);
      return `<svg class="spark" viewBox="0 0 ${SW} ${SH}" preserveAspectRatio="none">` +
        `<polyline points="${vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}" fill="none" stroke="#221d16" stroke-width="1.2" opacity="0.75"/>` +
        (cursor != null && cursor < vals.length ? `<line x1="${X(cursor).toFixed(1)}" y1="0" x2="${X(cursor).toFixed(1)}" y2="${SH}" stroke="#d9b96c" stroke-width="1.5"/>` : "") +
        `</svg>`;
    }

    // ---- The powers (#93): treasuries, tensions, and the gate ledger -------
    function powersHTML(model) {
      const FACTIONS = ["crown", "temple", "magnate"];
      const maxT = Math.max(...FACTIONS.map(f => model.treasuries[f]), 1);
      const holdCount = (f) => model.holdings.filter(h => h.heldBy === f).length;
      const bar = (f) => { const n = holdCount(f); return `<tr><td>${f}</td><td><span class="pw-bar"><i style="width:${Math.round(100 * model.treasuries[f] / maxT)}%; background:${BLOC_COLORS[f]}"></i></span> ${Math.round(model.treasuries[f])} coin · ${n} gate${n === 1 ? "" : "s"}</td></tr>`; };
      const TN = { crown_magnate: "crown ↔ magnate", crown_temple: "crown ↔ temple", magnate_temple: "magnate ↔ temple" };
      // war fires when a tension clears a per-world bar rolled in 55–75; the
      // gauge shades that band rather than faking a precise line
      const gauge = (k) => { const v = Math.round(model.tensions[k]); return `<tr><td>${TN[k]}</td><td><span class="pw-bar pw-tension"><i style="width:${Math.min(100, v)}%"></i></span> ${v}${v >= 55 ? " · war-ripe" : ""}</td></tr>`; };
      const ledger = model.events.filter(ev => ["war", "seizure", "treaty", "annexation"].includes(ev.type))
        .map(ev => `<div class="insp-ev"><b>${1000 + 25 * ev.epoch}</b>: ${esc(ev.name || ev.type.replace(/_/g, " "))}</div>`).join("");
      return `<div class="sec-title">THE POWERS</div><table>` +
        FACTIONS.map(bar).join("") + Object.keys(TN).map(gauge).join("") + `</table>` +
        (ledger ? `<div class="lens-cap">SEIZURES, TREATIES, WARS</div>${ledger}`
                : `<div class="insp-ev">no gate changed hands; no war came.</div>`);
    }

    // ---- The timeline (#86): the realm's ages under the scrubber -----------
    const AGE_COLORS = { accumulation: "#8d7fc0", gates: "#d08674", desolation: "#8f969a", restoration: "#84b89a", quiet: "#d5dee1" };
    // per-epoch between-place gini over settled wealth — the same formula the
    // findings use, kept UI-side so the exported findings blob never changes
    const giniOf = (xs) => {
      const t = xs.slice().sort((a, b) => a - b);
      const m = t.reduce((a, b) => a + b, 0) / t.length;
      if (m === 0) return 0;
      let g = 0;
      for (let i = 0; i < t.length; i++) g += (2 * (i + 1) - t.length - 1) * t[i];
      return Math.round(g / (t.length * t.length * m) * 100) / 100;
    };
    function perEpochGini(snaps) {
      return snaps.map(S => {
        const xs = S.wealth.filter((_, i) => S.pop[i] > 0);
        return giniOf(xs);
      });
    }
    function ageAt(ages, e) {
      const a = (ages || []).find(x => e >= x.from_epoch && e <= x.to_epoch);
      return a ? a.name : "";
    }
    function timelineHTML(model, params) {
      const snaps = model.epochSnaps || [];
      const N = params.ep;
      if (!N || snaps.length < 2) return "";
      const F = getFindings(model);
      const TW = 300, TH = 34, X = (e) => (e / N) * TW;
      // preserveAspectRatio=none stretches the strip to its CSS box, so only
      // shapes live inside (text would distort); words ride the <title>s
      const parts = [`<svg viewBox="0 0 ${TW} ${TH}" preserveAspectRatio="none">`];
      for (const a of (F.ages || [])) {
        // an age spans epochs [from, to] INCLUSIVE: paint through to+1 so
        // adjacent ages tile the strip with no gap (clamped at the right edge)
        const w = Math.max(Math.min(X(a.to_epoch + 1), TW) - X(a.from_epoch), 2);
        parts.push(`<rect x="${X(a.from_epoch).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${TH}" fill="${AGE_COLORS[a.character] || "#d5dee1"}" opacity="0.75"><title>${a.name} · ${1000 + 25 * a.from_epoch}–${1000 + 25 * a.to_epoch} · gini ${a.gini_start} → ${a.gini_end}</title></rect>`);
      }
      const gs = perEpochGini(snaps);
      const gmin = Math.min(...gs), span = (Math.max(...gs) - gmin) || 1;
      parts.push(`<polyline points="${gs.map((g, e) => `${X(e).toFixed(1)},${(TH - 5 - ((g - gmin) / span) * (TH - 12)).toFixed(1)}`).join(" ")}" fill="none" stroke="#22303a" stroke-width="1.4"/>`);
      for (let e = 0; e <= N; e++)
        parts.push(`<line x1="${X(e).toFixed(1)}" y1="${TH - 4}" x2="${X(e).toFixed(1)}" y2="${TH}" stroke="#5a6971" stroke-width="0.6"/>`);
      for (const ev of model.events)
        parts.push(`<rect x="${(X(ev.epoch) - 0.5).toFixed(1)}" y="0" width="1" height="8" fill="#a8402d"><title>${1000 + 25 * ev.epoch}: ${esc(ev.name || ev.type.replace(/_/g, " "))}</title></rect>`);
      parts.push(`</svg>`);
      return parts.join("");
    }
    function updateAgeLabel() {
      if (!model) return;
      const name = ageAt(getFindings(model).ages, scrubEpoch);
      document.getElementById("ageLabel").textContent = name;
    }

    // ---- The index of plates: the lens browser, generated from LENSES ------
    // Rows are REAL name=view radios so selection keeps native radio-group
    // semantics (arrows preview lenses live); RECENT rows are plain buttons
    // that check the one real radio, so a value never exists twice as a radio.
    let recentLenses = [];
    function lensMiniHTML(id) {
      const L = LENSES[id];
      if (L.cats) return `<span class="lens-mini cats">${Object.values(L.cats).slice(0, 4).map(c => `<i style="background:${c}"></i>`).join("")}</span>`;
      return `<span class="lens-mini" style="background:linear-gradient(to right, ${[0, 0.25, 0.5, 0.75, 1].map(t => rampColor(RAMPS[id], t, DIVERGING.has(id))).join(", ")})"></span>`;
    }
    // the key to the marks, drawn with the marks themselves
    const MARK_NAMES = { refinery: "aetherworks", port: "port", bridge: "bridge or ford", pass: "mountain pass", peak: "summit", skyport: "aerie", dominion: "the Dominion's foothold", ruin: "ruin", tower: "tower", sanct: "shrine", sanctuary: "sanctuary", freeport: "freeport", maelstrom: "maelstrom", deadhold: "abandoned town", gar: "constabulary", healer: "healer", waterworks: "waterworks", wardstation: "wardstation", counting_house: "counting house", temple: "temple", keep: "citadel", library: "library", guildhall: "guildhall", market: "market", camp: "camp", still: "still air", evt: "a recorded event" };
    function renderKey() {
      document.getElementById("glyphKey").innerHTML = Object.entries(MARK_NAMES).map(([k, n]) =>
        `<span class="gk"><svg viewBox="-8 -8 16 16" aria-hidden="true">${ctSymbol(k, "", 0, 0, 1, SYM_COLOR[k])}</svg>${n}</span>`).join("") +
        `<p>Filled towns are on the grid, hollow ones are off it. Zoom in to see a town's buildings.</p>`;
    }
    function renderLensList() {
      const groups = [];
      const featured = Object.keys(LENSES).filter(id => LENSES[id].featured);
      if (featured.length) groups.push(["FEATURED PLATES", featured, true]);
      if (recentLenses.length) groups.push(["RECENT", recentLenses.slice(0, 5), true]);
      const byGroup = new Map();
      for (const id of Object.keys(LENSES)) {
        if (!byGroup.has(LENSES[id].group)) byGroup.set(LENSES[id].group, []);
        byGroup.get(LENSES[id].group).push(id);
      }
      for (const [g, ids] of byGroup) groups.push([g, ids, false]);
      document.getElementById("lensList").innerHTML = groups.map(([cap, ids, asButtons]) =>
        `<div class="lens-cap">${cap}</div>` + ids.map(id => asButtons
          ? `<button type="button" class="plate-row recent-row" data-lens="${id}">${lensMiniHTML(id)}<span>${LENSES[id].q}</span></button>`
          : `<label class="plate-row" data-lens="${id}"><input type="radio" name="view" value="${id}"${id === view ? " checked" : ""} />${lensMiniHTML(id)}<span>${LENSES[id].q}</span></label>`
        ).join("")).join("");
      filterLenses(document.getElementById("lensFilter").value);
    }
    function filterLenses(q) {
      q = (q || "").trim().toLowerCase();
      const list = document.getElementById("lensList");
      list.querySelectorAll(".plate-row").forEach(row => {
        const id = row.dataset.lens, L = LENSES[id];
        row.style.display = !q || id.includes(q) || L.q.includes(q) || L.group.toLowerCase().includes(q) ? "" : "none";
      });
      list.querySelectorAll(".lens-cap").forEach(cap => {
        let el = cap.nextElementSibling, any = false;
        while (el && !el.classList.contains("lens-cap")) { if (el.style.display !== "none") any = true; el = el.nextElementSibling; }
        cap.style.display = any ? "" : "none";
      });
    }
    function syncLensChip() {
      const L = LENSES[view];
      if (L && mapMode === "data") document.getElementById("lensChipQ").textContent = L.q[0].toUpperCase() + L.q.slice(1);
    }
    function applyLens(id) {
      view = id;
      if (mapMode !== "data") { // asking a question of the atlas turns to the data plate
        mapMode = "data";
        document.getElementById("modeAtlas").classList.remove("on"); document.getElementById("modeData").classList.add("on");
      }
      recentLenses = [id, ...recentLenses.filter(x => x !== id)].slice(0, 5);
      syncLensChip();
      writeHash();
      scheduleRender();
    }
    function setLensPanel(open) {
      document.getElementById("lensPanel").classList.toggle("open", open);
      document.getElementById("lensChip").setAttribute("aria-expanded", String(open));
      if (open) { renderLensList(); document.getElementById("lensFilter").focus(); }
      else document.getElementById("lensChip").focus();
    }

    // ---- Drawers (the shell): overlays on the plate's mat. Visibility is a
    // class on the DRAWER; renderInspector keeps owning #inspector's inline
    // display — two independent switches, so the inspector logic never changed.
    const UI_KEY = "hl.ui";
    function uiLoad() { try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch (_) { return {}; } }
    function uiSave(patch) { try { localStorage.setItem(UI_KEY, JSON.stringify({ ...uiLoad(), ...patch })); } catch (_) {} }
    function setDrawer(which, open) {
      const el = document.getElementById(which === "controls" ? "drawerControls" : "drawerInspect");
      const tab = document.getElementById(which === "controls" ? "tabControls" : "tabInspect");
      el.classList.toggle("open", open);
      tab.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle(which === "controls" ? "controls-open" : "inspect-open", open);
      uiSave({ [which]: open });
    }
    function drawerOpen(which) {
      return document.getElementById(which === "controls" ? "drawerControls" : "drawerInspect").classList.contains("open");
    }

    function onMapClick(ev) {
      if (suppressClick) { suppressClick = false; return; }   // a pan ended here — not a click
      if (ev.detail && ev.detail > 1) return;                 // the 2nd tap of a double-click; onMapDblClick zooms
      const svg = ev.currentTarget;
      // click math via getScreenCTM().inverse(): correct under any viewBox (the
      // camera's pan/zoom), retiring the old linear square-box map. null headlessly.
      const loc = clientToUser(svg, ev.clientX, ev.clientY);
      if (pinArm) { // the armed pin: this click moves the seat
        pinArm = false;
        document.getElementById("pinCap").classList.remove("armed");
        if (!loc) return;
        params.capital = [clamp(round2(loc.x), 0, WX), clamp(round2(WY - loc.y), 0, WY)]; // un-flip y
        recomputeAttributes(); // society only — geology and polygons untouched
        return;
      }
      // U3: resolve the click. A direct hit on a region path (it carries its id,
      // no coords needed) inspects that region. Otherwise use the click point to
      // hit-test the FEATURES the reader can now inspect (terrain + wild layer),
      // and only then fall back to the nearest town.
      const haveXY = !!loc;
      const wx = haveXY ? loc.x : null;
      const wy = haveXY ? WY - loc.y : null;
      const feat = haveXY ? hitTestFeature(wx, wy) : null;
      if (feat) {
        selFeat = feat; inspectId = -1; // a feature card supersedes the region
      } else {
        selFeat = null;
        // U2: the region path carries its id; else nearest town by map point
        const t = ev.target && ev.target.getAttribute ? ev.target.getAttribute("data-region") : null;
        if (t !== null && t !== undefined && t !== "") {
          inspectId = +t;
        } else if (haveXY) {
          let bi = -1, bd = Infinity;
          model.regions.forEach((reg, i) => {
            const d2 = Math.hypot(reg.c[0] - wx, reg.c[1] - wy);
            if (d2 < bd) { bd = d2; bi = i; }
          });
          inspectId = bi;
        } else return; // no target and no usable coords: nothing to inspect
      }
      setDrawer("inspect", true); // the ledger slides in with its subject
      render(model, params);
      renderInspector();
    }

    // U3: find the feature nearest a click, within a pixel-ish threshold in world
    // units. POINT glyphs (passes, ports, ruins, ...) win over LINE features
    // (ridges, rivers) so clicking a pass on a ridge selects the pass; both win
    // over the region beneath. Returns {kind, id} or null.
    function hitTestFeature(wx, wy) {
      if (!model) return null;
      const atlas = mapMode === "atlas";
      // grab radii divide by the zoom factor so targets stay screen-constant: at
      // 4× the world-unit radius is 4× smaller, i.e. the same number of pixels.
      const z = cam ? (WX / cam.w) : 1;
      const PT = 11 / z, LN = 6 / z; // points are forgiving, lines tighter
      const d2 = (x, y) => Math.hypot(x - wx, y - wy);
      const nearPoly = (pts) => { let m = Infinity; for (let i = 0; i + 1 < pts.length; i++) m = Math.min(m, distPointSeg(wx, wy, pts[i], pts[i + 1])); return m; };
      let best = null, bestD = Infinity;
      // marks first: render() records every mark it drew, so what is drawn is
      // exactly what is clickable, at the place it was drawn
      for (const m of drawnMarks) { const d = d2(m.x, WY - m.y); if (d < PT && d < bestD) { bestD = d; best = { kind: m.kind, id: m.id }; } }
      if (best) return best; // a mark wins over the line it stands on
      if (model.regions.some(r => d2(r.c[0], r.c[1]) < 5.5 / z)) return null; // so does a town over the lines that end at it: its own card opens
      const tryLine = (pts, kind, id) => { const d = nearPoly(pts.map(flip)); if (d < LN && d < bestD) { bestD = d; best = { kind, id }; } };
      cart.rivers.forEach((pts, i) => tryLine(pts, "river", model.rivers[i].id));
      if (atlas) {
        model.ridges.forEach(R => tryLine(R.pts.map(flip), "ridge", R.id));
        (cart.wires || []).forEach((e, i) => tryLine(e.pts, "conduit", i));
        model.roadEdges.forEach((e, i) => tryLine(routeOf(e.a, e.b), "road", i));
      }
      return best;
    }

    // ---- Wiring -------------------------------------------------------------
    function wire() {
      const $ = (id) => document.getElementById(id);

      $("seed").addEventListener("change", (e) => { params.seed = e.target.value || DEFAULTS.seed; params.capital = null; regenerateTopology(); });
      $("diceSeed").addEventListener("click", () => {
        params.seed = makeName(mulberry32((hashStr(params.seed) ^ (params.regions << 8) ^ params.bias) >>> 0)) +
          "-" + (1000 + Math.floor((Date.now ? (Date.now() % 9000) : 0)));
        params.capital = null; syncControls(); regenerateTopology();
      });
      $("fate").addEventListener("change", (e) => { params.fate = e.target.value.trim(); regenerateTopology(); });
      $("diceFate").addEventListener("click", () => {
        // a random 5-char token, then deterministic: the luck reshuffles, the rock holds.
        // capital is untouched — fate never moves geology or the seat.
        const rr = mulberry32((hashStr(params.fate || params.seed) ^ (params.regions << 4) ^ ((Date.now ? Date.now() : 0) >>> 0)) >>> 0);
        const ch = "abcdefghijkmnpqrstuvwxyz23456789";
        let tok = ""; for (let i = 0; i < 5; i++) tok += ch[Math.floor(rr() * ch.length)];
        params.fate = tok; syncControls(); regenerateTopology();
      });
      $("world").addEventListener("change", (e) => { params.world = e.target.value.trim() || DEFAULTS.world; regenerateTopology(); });
      $("diceWorld").addEventListener("click", () => {
        // a different world history — a new regime chain and price series; the
        // rock and its names never move (the world is exogenous).
        const rr = mulberry32((hashStr(params.world) ^ (params.regions << 6) ^ ((Date.now ? Date.now() : 0) >>> 0)) >>> 0);
        const ch = "abcdefghijkmnpqrstuvwxyz23456789";
        let tok = ""; for (let i = 0; i < 6; i++) tok += ch[Math.floor(rr() * ch.length)];
        params.world = tok; syncControls(); regenerateTopology();
      });

      $("regions").addEventListener("input", (e) => { params.regions = +e.target.value; $("regionsVal").textContent = params.regions; params.capital = null; regenerateTopology(); });
      $("relax").addEventListener("input", (e) => { params.relax = +e.target.value; $("relaxVal").textContent = params.relax; regenerateTopology(); });
      for (const kid of ["we", "wf", "wt", "wg", "gt", "db", "ep"]) {
        $(kid).addEventListener("input", (e) => {
          params[kid] = +e.target.value;
          $(kid + "Val").textContent = params[kid];
          recomputeAttributes();
        });
      }

      $("diceCapital").addEventListener("click", () => {
        const reg = topology[Math.floor(Math.random() * topology.length)];
        params.capital = [round2(reg.c[0]), round2(reg.c[1])];
        recomputeAttributes();
      });

      // the index of plates: one delegated listener survives list rebuilds
      $("lensPanel").addEventListener("change", (e) => {
        if (e.target && e.target.name === "view") applyLens(e.target.value);
      });
      $("lensList").addEventListener("click", (e) => {
        const btn = e.target.closest ? e.target.closest(".recent-row") : null;
        if (!btn) return;
        const r = document.querySelector(`input[name="view"][value="${btn.dataset.lens}"]`);
        if (r) { r.checked = true; applyLens(btn.dataset.lens); }
        setLensPanel(false);
      });
      $("lensChip").addEventListener("click", () => setLensPanel(!$("lensPanel").classList.contains("open")));
      $("lensClose").addEventListener("click", () => setLensPanel(false));
      $("lensFilter").addEventListener("input", (e) => filterLenses(e.target.value));
      $("lensPanel").addEventListener("keydown", (e) => {
        if (e.key === "Escape") { setLensPanel(false); return; }
        if (e.target === $("lensFilter") && e.key === "ArrowDown") {
          const rows = [...$("lensList").querySelectorAll('input[name="view"]')]
            .filter(r => r.closest(".plate-row").style.display !== "none");
          const target = rows.find(r => r.checked) || rows[0];
          if (target) { e.preventDefault(); target.focus(); }
        } else if (e.target === $("lensFilter") && e.key === "Enter") {
          const first = [...$("lensList").querySelectorAll('input[name="view"]')]
            .find(r => r.closest(".plate-row").style.display !== "none");
          if (first) { first.checked = true; applyLens(first.value); setLensPanel(false); }
        } else if (e.key === "Enter" && e.target.name === "view") {
          setLensPanel(false);
        }
      });
      document.addEventListener("mousedown", (e) => {
        if (!$("lensPanel").classList.contains("open")) return;
        if (e.target.closest && (e.target.closest("#lensPanel") || e.target.closest("#lensChip"))) return;
        setLensPanel(false);
      });

      // #63: the mode toggle re-renders only — the model never recomputes
      const setMode = (m) => {
        if (mapMode === m) return;
        mapMode = m;
        $("modeAtlas").classList.toggle("on", m === "atlas");
        $("modeData").classList.toggle("on", m === "data");
        writeHash();
        scheduleRender();
      };
      $("modeAtlas").addEventListener("click", () => setMode("atlas"));
      $("modeData").addEventListener("click", () => setMode("data"));
      $("showPoiCk").addEventListener("change", (e) => { showPoi = e.target.checked; scheduleRender(); });

      $("iq").addEventListener("input", (e) => {
        params.iq = +e.target.value;
        $("iqVal").textContent = params.iq;
        recomputeAttributes();
      });
      $("order").addEventListener("input", (e) => { // B9 (#131): the order axis
        params.order = +e.target.value;
        $("orderVal").textContent = params.order;
        recomputeAttributes();
      });
      $("openness").addEventListener("input", (e) => { // B10 (#132): openness (hb folded in)
        params.openness = +e.target.value;
        params.hb = params.openness === 0 ? 0 : 1; // the sealed end IS the closed harbor
        $("opennessVal").textContent = params.openness;
        recomputeAttributes();
      });
      $("scrub").addEventListener("input", (e) => {
        scrubEpoch = +e.target.value;
        $("scrubVal").textContent = `${scrubEpoch}/${params.ep}`;
        updateAgeLabel();
        renderInspector(); // the drift cursor tracks the timeline
        scheduleRender();
      });

      $("dlSeries").addEventListener("click", () => {
        if (!model) return;
        const blob = new Blob([JSON.stringify(toEpochSeries(model, params), null, 2)], { type: "application/geo+json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "hinterland-epochs.geojson";
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
      });

      $("pinCap").addEventListener("click", () => {
        pinArm = !pinArm;
        $("pinCap").classList.toggle("armed", pinArm);
      });

      // the camera's HUD: discrete steps (2× per press) about the viewport centre,
      // plus a reset to the default fit-width frame.
      $("camZoomIn").addEventListener("click", () => zoomAboutCenter(0.5));
      $("camZoomOut").addEventListener("click", () => zoomAboutCenter(2));
      $("camFit").addEventListener("click", () => { cam = camFitWidth(); camRenderNow(); });
      // the box aspect can only change on resize; keep the frame centred + valid
      // (the CSS-square plate makes this a no-op in practice, but tall embeds pan).
      const refit = () => {
        if (!cam) return;
        const cx = cam.x + cam.w / 2, cy = cam.y + cam.h / 2;
        cam.h = cam.w * camAspect();
        cam.x = cx - cam.w / 2; cam.y = cy - cam.h / 2;
        clampCam(); applyCam(); scheduleSettle(); // type and marks are sized in screen pixels
      };
      if (typeof window !== "undefined") window.addEventListener("resize", refit);
      // a side panel opening or closing changes the map's size too, and no window event says so
      if (typeof ResizeObserver === "function") { let was = ""; new ResizeObserver(() => { const b = mapBox(), now = b ? b.width + "x" + b.height : ""; if (was && now && now !== was) refit(); was = now || was; }).observe($("stage")); }
      $("inspClose").addEventListener("click", () => { inspectId = -1; selFeat = null; setDrawer("inspect", false); renderInspector(); if (model) render(model, params); });

      // the shell: edge tabs toggle the drawers; open-state persists locally
      // (the hash describes the WORLD; chrome state never rides a share link)
      $("tabControls").addEventListener("click", () => setDrawer("controls", !drawerOpen("controls")));
      $("tabInspect").addEventListener("click", () => setDrawer("inspect", !drawerOpen("inspect")));
      $("ctrlClose").addEventListener("click", () => setDrawer("controls", false));
      const ui = uiLoad();
      const wide = typeof matchMedia === "function" ? matchMedia("(min-width: 1080px)").matches : true;
      setDrawer("controls", ui.controls !== undefined ? !!ui.controls : wide);
      if (ui.inspect) setDrawer("inspect", true);
      // the drawers follow the plate: scrolled into the report, they retreat
      if (typeof IntersectionObserver === "function") {
        new IntersectionObserver((es) =>
          document.body.classList.toggle("plate-away", !es[0].isIntersecting),
          { threshold: 0.12 }).observe(document.getElementById("plate"));
      }

      // ---- the keyboard grammar: one listener, guarded off every input ----
      const keyHelp = (show) => { $("keyCard").style.display = show ? "block" : "none"; };
      document.addEventListener("keydown", (e) => {
        if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
        if (e.key === "Escape") {
          // one layer per press: the pin, the key card, the index, the
          // selection, then the drawers — the same order a reader backs out in
          if (pinArm) { pinArm = false; $("pinCap").classList.remove("armed"); return; }
          if ($("keyCard").style.display !== "none") { keyHelp(false); return; }
          if ($("lensPanel").classList.contains("open")) { setLensPanel(false); return; }
          const key = document.querySelector("details.mapkey[open]"); if (key) { key.open = false; return; }
          if (inspectId >= 0 || selFeat) { inspectId = -1; selFeat = null; setDrawer("inspect", false); renderInspector(); if (model) render(model, params); return; }
          if (drawerOpen("inspect")) { setDrawer("inspect", false); return; }
          if (drawerOpen("controls")) { setDrawer("controls", false); return; }
          return;
        }
        if (e.key === "+" || e.key === "=") {           // '=' is the unshifted '+' key
          e.preventDefault(); zoomAboutCenter(0.5);
        } else if (e.key === "-" || e.key === "_") {
          e.preventDefault(); zoomAboutCenter(2);
        } else if (e.shiftKey && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown")) {
          e.preventDefault();                            // Shift+arrows pan; bare arrows stay the epoch scrub
          ensureCam();
          const sx = cam.w * 0.15, sy = cam.h * 0.15;
          if (e.key === "ArrowLeft") cam.x -= sx;
          else if (e.key === "ArrowRight") cam.x += sx;
          else if (e.key === "ArrowUp") cam.y -= sy;     // user-space up = north (fy flips y)
          else cam.y += sy;
          clampCam(); camRenderNow();
        } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && params.ep > 0) {
          e.preventDefault();
          const sc = $("scrub");
          sc.value = clamp(+sc.value + (e.key === "ArrowRight" ? 1 : -1), 0, params.ep);
          sc.dispatchEvent(new Event("input", { bubbles: true }));
        } else if (e.key === "m") {
          setMode(mapMode === "atlas" ? "data" : "atlas");
        } else if (e.key === "p") {
          const ck = $("showPoiCk");
          ck.checked = !ck.checked;
          ck.dispatchEvent(new Event("change", { bubbles: true }));
        } else if (e.key === "c") {
          setDrawer("controls", !drawerOpen("controls"));
        } else if (e.key === "i") {
          setDrawer("inspect", !drawerOpen("inspect"));
        } else if (e.key === "l" || e.key === "/") {
          e.preventDefault();
          setLensPanel(true);
        } else if (e.key === "?") {
          keyHelp($("keyCard").style.display === "none");
        }
      });
      $("reignTake").addEventListener("click", () => reignTake(!reign.on));
      $("reignRecant").addEventListener("click", reignRecant);
      $("reignAbdicate").addEventListener("click", () => reignTake(false));
      $("cfBtnGrid").addEventListener("click", () => {
        if (cfOn && cfMode === "gt") { cfOn = false; } else { cfOn = true; cfMode = "gt"; }
        updateCf();
        const bx2 = document.getElementById("cfBox");
        if (cfOn && typeof bx2.scrollIntoView === "function") bx2.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      $("cfBtnBoth").addEventListener("click", () => {
        if (cfOn && cfMode === "both") { cfOn = false; } else { cfOn = true; cfMode = "both"; }
        updateCf();
        const bx3 = document.getElementById("cfBox");
        if (cfOn && typeof bx3.scrollIntoView === "function") bx3.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      $("cfBtn").addEventListener("click", () => {
        if (cfOn && cfMode === "db") { cfOn = false; } else { cfOn = true; cfMode = "db"; }
        updateCf();
        const bx = document.getElementById("cfBox");
        if (cfOn && typeof bx.scrollIntoView === "function") bx.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      $("dlChron").addEventListener("click", () => {
        if (!model) return;
        const blob = new Blob([composeChronicle(model, params)], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "hinterland-chronicle.md";
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
      });

      $("dlTables").addEventListener("click", () => {
        if (!model) return;
        // one click, six tables — the same blob+anchor path as every download
        for (const [fname, text] of toCsvTables(model, params)) {
          const blob = new Blob([text], { type: "text/csv" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = fname;
          document.body.appendChild(a); a.click(); a.remove();
          URL.revokeObjectURL(url);
        }
      });

      $("download").addEventListener("click", () => {
        if (!model) return;
        const blob = new Blob([JSON.stringify(toGeoJSON(model, params), null, 2)], { type: "application/geo+json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "hinterland.geojson";
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
      });

      $("share").addEventListener("click", async () => {
        writeHash();
        const link = location.href;
        try { await navigator.clipboard.writeText(link); toast("Share link copied ✓"); }
        catch (_) { toast("Copy failed. The link is in the address bar"); }
      });

      // the hash is the world's address: following #report as a plain link would reset it
      document.querySelector('a[href="#report"]').addEventListener("click", (e) => { e.preventDefault(); document.getElementById("report").scrollIntoView(); });
      window.addEventListener("hashchange", () => { params = readHash(); applyHashView(); syncControls(); regenerateTopology(); });
    }

    // ---- Boot ---------------------------------------------------------------
    function boot() {
      if (typeof d3 === "undefined" || !d3.Delaunay) {
        document.getElementById("stage").innerHTML =
          `<p class="err" style="padding:16px;max-width:60ch">Could not load the Voronoi library (d3-delaunay).
           The vendor script may have failed to load. Check that the file is deployed
           alongside the page and reload.</p>`;
        return;
      }
      renderLensList(); // the name=view radios must exist before the hash applies
      renderKey();
      params = readHash();
      applyHashView();
      syncControls();
      wire();
      // type is measured to be placed, so redraw once the map faces have loaded
      if (document.fonts && document.fonts.load) Promise.all(["700 16px 'Alegreya Sans'", "500 16px 'Alegreya Sans'", "400 16px 'Alegreya Sans'", "italic 500 16px Alegreya", "16px Marcellus"].map(f => document.fonts.load(f)))
        .then(() => { if (model) render(model, params); }, () => {});
      try { regenerateTopology(); }
      catch (e) {
        document.getElementById("stage").innerHTML =
          `<p class="err" style="padding:16px;max-width:60ch">Failed to generate the world.
           ${e.message || "Unknown error"}. Try changing the seed or reloading.</p>`;
      }
    }

    if (typeof document !== "undefined") boot();
