// Hinterland: open country. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// What covers the ground close up where there is no tree, crop, town, rock, sand or water.

    // ---- Country body -------------------------------------------------------
    // The ground at a point, `px` world units to a pixel: [red, green, blue to add, light to add],
    // or null. `c0` is its cell in R and the fine fields of F, `e` its height, 0 to 1.
    const cnGround = (R, F, sites, x, y, px, c0, e) => null;

// ---- Country API -----------------------------------------------------------
export { cnGround };
