// C2-06 captive dovetail face O-ring gland (Parker §2.2.3 reference), screw-down lid; trial coupon. mm. 2026-10-20.
// Load: 4 lid screws pull the lid -Z onto the groove lands; lid -> squeezed ring -> gland floor. Internal pressure
// (WET bore) pushes the ring OUTWARD onto the outer dovetail wall and the lid +Z, carried by the screws' threads.
// Geometry is the page's (web/model.js): 24 bore, 1.8 wall, 5.2 floor x 2.8 mouth x 2.4 deep symmetric dovetail,
// 3 section, 2 lid, 12 lift. Squeeze 20 %, fill 73.6 % and 0 % stretch are the page's TRIAL choices, not a selection.
// CHOSEN here (the page draws no screws; the grade asks for them): flange out to R 27, 4 x ISO 4762 M3x5 on PCD 46,
// self-tapped into 2.5 pilots (UNVERIFIED in PETG), lid holes ISO 273 normal (BOSL2 screw_hole). Screw shanks are
// drawn at the pilot core (thread form not drawn); heads DRAW_CLR above the lid. BOSL2: rotate_sweep, screw_info.
// Ring: bought metric O-ring, 3 section, ID ~29.8 at 0 % stretch, drawn as the page's area-conserving ellipse,
// DRAW_CLR under every face. The mouth (2.8) is narrower than the free section (3): it stays in the groove at lift.
// MEASURED: nothing. CLR is UNVERIFIED and only feeds the gate's bear tolerance (no printed sliding fit).
// Printing (PETG, 0.4): body SEALING FACE DOWN ("-z"): the lands come off the plate flat, the dovetail walls lean
// away from the cavity (no overhang) and the groove floor is a 5.2 mm annular bridge. The page says upright, but
// upright the flange underside hangs 13 mm off the tube. Lid flat, sealing face on the plate ("+z").
// Watch: the bridge's sag at the floor (it sets squeeze), and the mouth width (it sets retention); measure both.
// POSE 0 = closed and screwed down; 0..0.4 screws back out and the ring relaxes; 0.4..1 the lid lifts 12 mm.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
BORE = 12;          // mm bore RADIUS (24 bore)
WALL = 1.8;         // mm tube wall and inner gland wall (4 roads of 0.45)
HEIGHT = 12;        // mm body height to the lands (sealing face)
SKIN = 1.2;         // mm gland floor thickness
WIDTH = 5.2;        // mm dovetail width at the floor
MOUTH = 2.8;        // mm dovetail width at the mouth
DEPTH = 2.4;        // mm groove depth = closed ring height
SECTION = 3;        // mm free O-ring cross-section
LID = 2;            // mm lid thickness
LIFT = 12;          // mm lid travel when open
FLANGE_R = 27;      // mm flange and lid outer radius (chosen)
PCD_R = 23;         // mm screw circle radius (chosen)
SIZE = "M3";        // ISO lid screw thread (BOSL2 tables)
SCREW_L = 5;        // mm ISO 4762 screw length (chosen)
PILOT = 2.5;        // mm self-tapping pilot diameter in the body, UNVERIFIED
CLR = 0.2;          // mm per face, UNVERIFIED; here only the gate's bear tolerance
DRAW_CLR = 0.05;    // mm a bought part is drawn under, on each face it touches
PART = "all";       // body | lid | ring | screw_a | screw_b | screw_c | screw_d | all | none
POSE = 0;           // 0 closed -> 0.4 ring free -> 1 lid lifted
$fn = 128;

module dovetail_gland(bore=BORE, wall=WALL, height=HEIGHT, skin=SKIN, width=WIDTH, mouth=MOUTH, depth=DEPTH,
        section=SECTION, lid=LID, lift=LIFT, flange_r=FLANGE_R, pcd_r=PCD_R, size=SIZE, screw_l=SCREW_L,
        pilot=PILOT, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=128) {
    $fn = FACETS;
    assert(POSE >= 0 && POSE <= 1);
    win = function(x, a, b) max(0, min(1, (x - a)/(b - a)));
    s = 1 - POSE;                                         // the page's Close
    t = win(s, 0.6, 1);                                   // squeeze window
    h = section + (depth - section)*t;                    // ring height
    b = section*section/h;                                // ring width, area conserved
    gi = bore + wall;  go = gi + width;  floor = height - depth;  fb = floor - skin;
    rc = (gi + go)/2;  m0 = rc - mouth/2;  m1 = rc + mouth/2;
    zc = floor + h/2;
    up_ = lift*(1 - win(s, 0, 0.6));
    top = floor + h + up_;                                // lid underside
    rise = top - height;                                  // lid (and screws) above closed
    scr = screw_info(str(size, ",", screw_l), head="socket");
    sd = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    hole_d = sd*1.1;                                      // ISO 273 normal clearance, as BOSL2 draws it at $slop 0
    engage = screw_l - lid;                               // thread in the body
    names = ["screw_a", "screw_b", "screw_c", "screw_d"];
    // inner dovetail wall r(z); the outer is its mirror about rc
    r_in = function(z) gi + (z - floor)*(m0 - gi)/depth;
    // sampled check: the drawn ring clears both dovetail walls at every ring height
    clear_min = min([for (hh = [for (k = [0:10]) section + (depth - section)*k/10])
        let(bb = section*section/hh, ax = bb/2 - draw_clr, az = hh/2 - draw_clr)
        for (k = [-20:20]) let(u = az*k/20, z = floor + hh/2 + u) if (z <= height)
            (rc - ax*sqrt(max(0, 1 - (u/az)*(u/az)))) - r_in(z)]);
    assert(clear_min > 0, "ring overlaps a dovetail wall");
    assert(mouth < section, "mouth wider than the free ring: not captive");
    assert(depth < section, "no squeeze");
    assert(pcd_r - pilot/2 - go >= 4*0.45, "screw pilot too close to the groove");
    assert(flange_r - pcd_r >= head_d/2, "screw head overhangs the flange");
    assert(engage > 0 && engage < height - fb, "screw runs out of the flange");
    squeeze = 100*(1 - depth/section);
    fill = 100*PI*section*section/(2*(width + mouth)*depth);

    module body() difference() {
        rotate_sweep([[bore, 0], [gi, 0], [gi, fb], [flange_r, fb], [flange_r, height], [m1, height],
            [go, floor], [gi, floor], [m0, height], [bore, height]], 360);
        for (i = [0:3]) zrot(45 + 90*i) right(pcd_r) down(0.01) up(fb) cyl(d=pilot, h=height - fb + 0.02, anchor=BOTTOM);
    }
    module lidp() up(top) difference() {
        cyl(h=lid, r=flange_r, anchor=BOTTOM);
        for (i = [0:3]) zrot(45 + 90*i) right(pcd_r) down(0.01) screw_hole(size, l=lid + 0.02, anchor=BOTTOM, $slop=0);
    }
    module ring() up(zc) rotate_sweep(right(rc, ellipse(r=[b/2 - draw_clr, h/2 - draw_clr], $fn=48)), 360);
    module screw(i) zrot(45 + 90*i) right(pcd_r) up(height + lid + rise + draw_clr) {
        cyl(d=head_d, h=head_h, anchor=BOTTOM, $fn=48);
        down(screw_l) cyl(d=pilot - 2*draw_clr, h=screw_l + 0.01, anchor=BOTTOM, $fn=48);
    }
    if (PART == "body" || PART == "all") body();
    if (PART == "lid" || PART == "all") lidp();
    if (PART == "ring" || PART == "all") ring();
    for (i = [0:3]) if (PART == names[i] || PART == "all") screw(i);

    // Analytic volumes at POSE 0 (the gate checks them to 2 %).
    v_lid = PI*lid*(flange_r*flange_r - 4*hole_d*hole_d/4);
    v_ring = 2*PI*rc*PI*(section*section/depth/2 - draw_clr)*(depth/2 - draw_clr);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lid\",\"ring\",\"screw_a\",\"screw_b\",\"screw_c\",\"screw_d\"],",
        "\"bear\":[[\"body\",\"lid\"],[\"ring\",\"body\"],[\"ring\",\"lid\"],",
        "[\"screw_a\",\"lid\"],[\"screw_b\",\"lid\"],[\"screw_c\",\"lid\"],[\"screw_d\",\"lid\"],",
        "[\"screw_a\",\"body\"],[\"screw_b\",\"body\"],[\"screw_c\",\"body\"],[\"screw_d\",\"body\"]],",
        "\"moves\":[\"lid\",\"screw_a\",\"screw_b\",\"screw_c\",\"screw_d\"],\"stays\":[\"body\"],",
        "\"print\":{\"body\":\"-z\",\"lid\":\"+z\"},",
        "\"bought\":[\"ring\",\"screw_a\",\"screw_b\",\"screw_c\",\"screw_d\"],\"clr\":", clr, ",",
        "\"analytic\":{\"lid\":", v_lid, ",\"ring\":", v_ring, "}}"));
    if (EMIT) echo("DERIVED", str("squeeze_pct=", squeeze, " fill_pct=", fill, " retention_mm=", section - mouth,
        " undercut_per_side=", (width - mouth)/2, " wall_from_vertical_deg=", atan((width - mouth)/2/depth),
        " ring_h=", h, " ring_w=", b, " ring_rc=", rc, " ring_id_0stretch=", 2*rc - section,
        " ring_wall_clear_min=", clear_min, " groove_ri=", gi, " groove_ro=", go, " mouth_r=[", m0, ",", m1, "]",
        " floor_z=", floor, " lid_underside=", top, " lid_lift=", up_, " screw=ISO4762 ", size, "x", screw_l,
        " engagement=", engage, " pilot_d=", pilot, " lid_hole_d=", hole_d, " pcd=", 2*pcd_r, " flange_d=", 2*flange_r,
        " stretch_pct=0 squeeze_verified=0 pilot_verified=0 pressure_tested=0"));
}
dovetail_gland(EMIT=true, FACETS=$fn);
