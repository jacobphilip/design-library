// C2-01 internal-pressure face O-ring gland (PRESSURE="external" gives C2-02); trial coupon. mm. 2026-10-18.
// Load: closing load -Z, lid -> squeezed ring -> gland floor; the lid lands on both groove walls' tops.
// Internal pressure (WET bore) pushes the ring OUTWARD onto the outer groove wall and the lid +Z; external
// pressure (WET outside) pushes it INWARD onto the inner groove wall. That wall is the face that carries it.
// Geometry is the page's (web/model.js): 24 bore, 1.8 walls, 4.2 x 2.4 groove, 3 section, 2 lid, 12 lift.
// Parker Table 2.3 is the page's reference; its 20 % squeeze and 70.1 % fill are TRIAL choices, not a selection.
// BOSL2: rotate_sweep() of one body section, and of ellipse() for the ring. No screws: the page draws none, and
// a 6 mm flange has no room for them; the coupon is clamped from outside (a departure from the backlog's guess).
// The ring is a BOUGHT elastomer, drawn as its area-conserving elliptical section (page derive()): width
// section^2/h at height h, centred so the closed ring meets the pressure-side wall. Drawn DRAW_CLR under on
// every face it touches, so it never overlaps the body or lid; the lid's landing on the wall tops is coincident.
// MEASURED: nothing. Squeeze, fill and 0 % stretch are unverified; CLR is UNVERIFIED and only feeds the gate's
// bear tolerance here (no printed fit); switch to slop_measured("PETG", 0.4, "round") once the coupon is read.
// Printing (PETG, W04 on 0.4): body FLANGE FACE DOWN (-z), the groove floor a bridge (Gate 7: 2.8 mm); the page says
// upright, but upright the 1.2 mm floor hangs 6 mm off the tube. Lid flat, sealing face down (-z).
// POSE 0 = closed (page Close=1); 0..0.4 the ring relaxes as the lid rises; 0.4..1 the lid lifts 12 mm.
include <BOSL2/std.scad>
BORE = 12;          // mm bore RADIUS (24 bore)
WALL = 1.8;         // mm groove side walls and tube wall (4 roads of 0.45)
HEIGHT = 12;        // mm body height to the wall tops
SKIN = 1.2;         // mm gland floor thickness
WIDTH = 4.2;        // mm groove width
DEPTH = 2.4;        // mm groove depth = closed ring height
SECTION = 3;        // mm free O-ring cross-section
LID = 2;            // mm lid thickness
LIFT = 12;          // mm lid travel when open
PRESSURE = "internal"; // internal (C2-01, ring on the outer wall) | external (C2-02, ring on the inner wall)
CLR = 0.2;          // mm per face, UNVERIFIED; here only the gate's bear tolerance
DRAW_CLR = 0.05;    // mm the bought ring is drawn under, on each face it touches
PART = "all";       // body | lid | ring | all | none
POSE = 0;           // 0 closed -> 0.4 ring free -> 1 lid lifted
$fn = 128;

module face_oring_gland(bore=BORE, wall=WALL, height=HEIGHT, skin=SKIN, width=WIDTH, depth=DEPTH,
        section=SECTION, lid=LID, lift=LIFT, pressure=PRESSURE, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=128) {
    $fn = FACETS;
    assert(POSE >= 0 && POSE <= 1);
    assert(pressure == "internal" || pressure == "external", "PRESSURE is internal or external");
    s = 1 - POSE;                                         // the page's Close
    t = max(0, min(1, (s - 0.6)/0.4));                    // squeeze window
    h = section + (depth - section)*t;                    // ring height
    b = section*section/h;                                // ring width, area conserved
    gi = bore + wall;  go = gi + width;  outer = go + wall;  floor = height - depth;
    rc = pressure == "internal" ? go - section*section/(2*depth) : gi + section*section/(2*depth);
    zc = floor + h/2;
    up_ = lift*(1 - max(0, min(1, s/0.6)));
    top = floor + h + up_;                                // lid underside
    assert(section*section/depth <= width, "closed ring wider than the groove");
    assert(depth < section, "no squeeze");
    squeeze = 100*(1 - depth/section);
    fill = 100*PI*section*section/(4*width*depth);

    module body() rotate_sweep([[bore, 0], [gi, 0], [gi, floor - skin], [outer, floor - skin], [outer, height],
        [go, height], [go, floor], [gi, floor], [gi, height], [bore, height]], 360);   // one section, one solid
    module lidp() up(top) cyl(h=lid, r=outer, anchor=BOTTOM);
    module ring() rotate_sweep(right(rc, ellipse(r=[b/2 - draw_clr, h/2 - draw_clr], $fn=48)), 360);
    // The ring's section sits in XZ with its centre at (rc, zc); rotate_sweep revolves the XY path about Z.
    if (PART == "body" || PART == "all") body();
    if (PART == "lid" || PART == "all") lidp();
    if (PART == "ring" || PART == "all") up(zc) ring();

    // Analytic volumes at POSE 0 (the gate checks them to 2 %).
    v_body = PI*((gi*gi - bore*bore)*(floor - skin) + (outer*outer - bore*bore)*skin
                 + (gi*gi - bore*bore)*depth + (outer*outer - go*go)*depth);
    v_lid = PI*outer*outer*lid;
    v_ring = 2*PI*rc*PI*(section*section/depth/2 - draw_clr)*(depth/2 - draw_clr);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lid\",\"ring\"],",
        "\"bear\":[[\"body\",\"lid\"],[\"ring\",\"body\"],[\"ring\",\"lid\"]],",
        "\"moves\":[\"lid\"],\"stays\":[\"body\"],",
        "\"print\":{\"body\":\"-z\",\"lid\":\"-z\"},\"bought\":[\"ring\"],\"clr\":", clr, ",",
        "\"analytic\":{\"body\":", v_body, ",\"lid\":", v_lid, ",\"ring\":", v_ring, "}}"));
    if (EMIT) echo("DERIVED", str("pressure=", pressure, " squeeze_pct=", squeeze, " fill_pct=", fill,
        " ring_h=", h, " ring_w=", b, " ring_rc=", rc, " groove_ri=", gi, " groove_ro=", go, " outer_r=", outer,
        " floor_z=", floor, " lid_underside=", top, " lid_lift=", up_, " wall_roads_0.4=", wall/0.45,
        " stretch_pct=0 squeeze_verified=0 fit_verified=0 pressure_tested=0"));
}
face_oring_gland(EMIT=true, FACETS=$fn);
