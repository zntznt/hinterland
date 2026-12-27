// Hinterland: the railways. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// The model has none: they are drawn along its busiest roads (`ways`, see roads.mjs) and
// feed nothing back to it or to the exports.

    // ---- Rails body ---------------------------------------------------------
    // the lines, worked out once per terrain: [{ a, b, pts }]
    const raLines = (R) => R.rails = R.rails || [];
    function raDraw(R, o) { return ""; }
    function* raPaint(B, R, F, sites) {}
    const raClear = (R, x, y) => 9;

// ---- Rails API -------------------------------------------------------------
export { raLines, raDraw, raPaint, raClear };
