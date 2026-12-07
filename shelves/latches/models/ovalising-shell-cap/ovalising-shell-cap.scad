// L2-18 (alternative) ovalising pill-vial cap: squeeze the shell oval at ±Y and its ±X lugs step off the neck bead. mm.
// Two mouldings: vial (body, neck, integral bead) and cap (thin shell, top, two internal lugs, two squeeze pads).
// Load: pulling the cap +Z puts each lug's flat top on the bead's flat underside, into the neck. The hoop is the spring.
// Geometry and defaults are web/model.js, 2026-10-20. The oval is DRAWN, not simulated, as the page draws it: inner
// axes a = R + ov, b = R - ov (inextensible hoop, first order), top included. No stiffness, stress or force.
// Departures, all CHOSEN for printing: vial floor FLOOR; bead's top a cone (it cams the lugs on push-on); a cone at the
// body-to-neck step; lug undersides a ramp down to the skirt rim; pads run down to the rim; the cap's ceiling corner
// a cone so the flat ceiling is a 23 mm bridge, not 32. Every cone and ramp is 42 deg from vertical.
// POSE 0..SQ_END squeezes (lift waits until the lug faces clear the bead); SQ_END..1 lifts the cap LIFT.
// No library: cylinder, circle and polygon only, so it evaluates fast.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (lug top to bead, lug face to neck). Whether a 2.2 mm PETG hoop
// with a closed top ovalises 3.2 mm per side, and the squeeze force, are unknown: print it and find out.
// Print (PETG): vial upside down (-z) on its neck rim, so the bead's retention face points up and its cone down; the
// floor is a 13 mm bridge. Cap open end down (+z) on the skirt rim; the lug tops face up, the ramps self-support.
// Watch elephant foot on both rims and the lug ramps' first layers. Assembly: push the cap on; the bead cams the lugs.
RI = 16;          // mm shell inner radius, round
T = 2.2;          // mm shell wall
TOP = 2.4;        // mm cap top thickness
RIN = 6.6;        // mm vial bore radius
RN = 10.2;        // mm vial body radius
RB = 11.6;        // mm neck bead radius
ZB0 = 16;         // mm bead underside (the retention face)
ZB1 = 18.8;       // mm bead top
ZN = 24;          // mm neck top
Z_SKIRT = 10;     // mm cap skirt rim, and the vial body's top
Z_TOP = 26;       // mm cap ceiling
FLOOR = 1.6;      // mm vial floor, CHOSEN (the page draws no floor)
STEP_H = 1.2;     // mm height of the body-to-neck cone, CHOSEN
CEIL_R = 11.5;    // mm flat ceiling radius, CHOSEN: a 23 mm bridge
CEIL_H = 5;       // mm height of the ceiling cone, CHOSEN
RAMP = 0.9;       // radial run per mm of rise on every printed cone and ramp (42 deg), CHOSEN
LUG_D = 6.6;      // mm lug radial depth from the round bore
LUG_T = 3.2;      // mm lug height of its vertical face
LUG_W = 6.4;      // mm lug width (y)
PAD_W = 11;       // mm squeeze pad width (x)
PAD_H = 2.2;      // mm squeeze pad proud of the shell
PAD_Z1 = 20;      // mm squeeze pad top
PAD_SINK = 1.5;   // mm pad sunk into the wall so it merges with the curve, CHOSEN
SQ = 3.2;         // mm squeeze per side at full stroke
SQ_END = 0.55;    // POSE where the squeeze ends and the lift starts
LIFT = 10;        // mm cap lift at POSE 1
CLR = 0.20;       // mm clearance per face, UNVERIFIED
FN = 96;          // facets per circle
PART = "all";     // vial | cap | all | none
POSE = 0;         // 0 held and round; SQ_END squeezed, lugs clear; 1 squeezed and lifted LIFT
EPS = 0.01;       // mm cut overshoot
function vsum(v, i=0) = i < len(v) ? v[i] + vsum(v, i + 1) : 0;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module ovalising_shell_cap(ri=RI, t=T, top=TOP, rin=RIN, rn=RN, rb=RB, zb0=ZB0, zb1=ZB1, zn=ZN, z_skirt=Z_SKIRT,
        z_top=Z_TOP, floor_t=FLOOR, step_h=STEP_H, ceil_r=CEIL_R, ceil_h=CEIL_H, ramp=RAMP, lug_d=LUG_D,
        lug_t=LUG_T, lug_w=LUG_W, pad_w=PAD_W, pad_h=PAD_H, pad_z1=PAD_Z1, pad_sink=PAD_SINK, sq=SQ,
        sq_end=SQ_END, lift=LIFT, clr=CLR, PART=PART, POSE=POSE, EMIT=false, FN=FN) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    track = min(rn, ri - lug_d - c);                        // neck radius: the lug face runs c off it
    bead_r = min(rb, ri - c);
    overlap = bead_r - (ri - lug_d);                        // radial engagement, round
    ov = sq * clamp(POSE / sq_end);                         // drawn squeeze per side
    face = ri - lug_d + ov;                                 // lug face x
    radial = bead_r - face;                                 // > 0: the lug is under the bead
    clears = sq >= overlap + c;
    L = radial > 0 ? 0 : lift * clamp((POSE - sq_end) / (1 - sq_end));
    zl1 = zb0 - c;  zl0 = zl1 - lug_t;                      // lug top, foot of its vertical face
    x_toe = ri - lug_d + ramp * (zl0 - z_skirt);            // where the lug ramp meets the rim plane, round
    z_ch = z_top - ceil_h;                                  // ceiling cone's foot
    z_out = z_top + top;
    overlap_at = sq_end * overlap / sq;
    r_ceil = function(z) z <= z_ch ? ri : ri - (ri - ceil_r) * (z - z_ch) / ceil_h;
    neck_gap = ri - sq - track;                             // ±Y wall to neck, full squeeze
    bead_gap = ri - sq - bead_r;                            // ±Y bore to bead, full squeeze
    corner_gap = r_ceil(zn) - sq - track;                   // ±Y ceiling cone to the neck's top corner, full squeeze
    assert(POSE >= 0 && POSE <= 1);
    assert(clears, "this squeeze never takes the lugs off the bead: the cap stays down");
    assert(neck_gap >= c && bead_gap >= c && corner_gap >= c, "the squeezed shell meets the vial at ±Y");
    assert(ri - sq - t > 0 && ceil_r - sq > 0, "squeeze collapses the drawn oval");
    assert(z_ch >= zb1 + c && zn + c <= z_top, "ceiling cone reaches the bead or the neck top");
    assert(x_toe > rn + c, "lug ramp toe meets the vial body");
    assert(2 * ceil_r <= 24, "flat ceiling over a 24 mm bridge");

    // Vial: one turned profile; it touches the axis (the floor), so it is wrapped as the brief says.
    pts = [[0, 0], [rn, 0], [rn, z_skirt], [track, z_skirt + step_h], [track, zb0], [bead_r, zb0],
        [track, zb1], [track, zn], [rin, zn], [rin, floor_t], [0, floor_t]];
    module vial() intersection() {
        rotate_extrude($fn=FN) polygon(pts);
        cube(1e4, center=true);
    }
    module ell(r) scale([r + ov, r - ov]) circle(1, $fn=FN);    // the drawn oval of a round radius r
    module slab(r, z) translate([0, 0, z - EPS]) linear_extrude(EPS) ell(r);
    // An XZ section extruded symmetrically in y.
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    module cap() translate([0, 0, L]) union() {
        difference() {
            translate([0, 0, z_skirt]) linear_extrude(z_out - z_skirt) ell(ri + t);
            translate([0, 0, z_skirt - EPS]) linear_extrude(z_ch - z_skirt + EPS) ell(ri);
            hull() { slab(ri, z_ch); slab(ceil_r, z_top); }
        }
        // Lugs ride the ±X wall: x shifts by ov, as the page draws them. Each ends inside the wall.
        for (m = [0, 1]) mirror([m, 0, 0]) translate([ov, 0, 0]) xz(lug_w) polygon([[ri - lug_d, zl1],
            [ri + t / 2, zl1], [ri + t / 2, z_skirt], [x_toe, z_skirt], [ri - lug_d, zl0]]);
        for (m = [0, 1]) mirror([0, m, 0]) translate([-pad_w / 2, ri + t - ov - pad_sink, z_skirt])
            cube([pad_w, pad_h + pad_sink, pad_z1 - z_skirt]);
    }
    if (PART == "vial" || PART == "all") vial();
    if (PART == "cap" || PART == "all") cap();

    // Analytic volumes at rest, by hand (true circles; 96 facets lose 0.07 %). The lug inside the round bore and the
    // pad outside the round shell are summed at 400 midpoints across their width.
    frustum = function(r1, r2, h) PI * h * (r1 * r1 + r1 * r2 + r2 * r2) / 3;
    v_vial = PI * rn * rn * z_skirt + frustum(rn, track, step_h) + PI * track * track * (zb0 - z_skirt - step_h)
        + frustum(bead_r, track, zb1 - zb0) + PI * track * track * (zn - zb1) - PI * rin * rin * (zn - floor_t);
    x0 = ri - lug_d;
    lug_a = function(X) (zl1 - zl0) * (x_toe - x0) + (x_toe - x0) * (zl0 - z_skirt) / 2 + (zl1 - z_skirt) * (X - x_toe);
    dy = lug_w / 400;  dx = pad_w / 400;
    v_lug = dy * vsum([for (i = [0:399]) let(y = -lug_w / 2 + (i + 0.5) * dy) lug_a(sqrt(ri * ri - y * y))]);
    v_pad = (pad_z1 - z_skirt) * dx * vsum([for (i = [0:399]) let(x = -pad_w / 2 + (i + 0.5) * dx)
        ri + t + pad_h - sqrt((ri + t) ^ 2 - x * x)]);
    v_cap = PI * (ri + t) ^ 2 * (z_out - z_skirt) - PI * ri * ri * (z_ch - z_skirt) - frustum(ri, ceil_r, ceil_h)
        + 2 * v_lug + 2 * v_pad;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"vial\",\"cap\"],\"bear\":[[\"vial\",\"cap\"]],",
        "\"moves\":[\"cap\"],\"stays\":[\"vial\"],\"print\":{\"vial\":\"-z\",\"cap\":\"+z\"},\"bought\":[],",
        "\"clr\":", c, ",\"analytic\":{\"vial\":", v_vial, ",\"cap\":", v_cap, "}}"));
    if (EMIT) echo("DERIVED", str("clr=", c, " neck_r=", track, " bead_r=", bead_r, " engagement_radial=", overlap,
        " engagement_seated=", overlap, "x", lug_w, " squeeze=", ov, " lug_face_x=", face, " radial_now=", radial,
        " clear_at_full=", -(bead_r - (ri - lug_d + sq)), " overlap_at=", overlap_at, " click_at=0",
        " false_click=", clears ? 0 : 1, " lift=", L, " lug_above_bead=", zl0 + L - zb1,
        " neck_gap_y=", neck_gap, " bead_gap_y=", bead_gap, " ceiling_corner_gap_y=", corner_gap,
        " neck_to_ceiling=", z_top - zn, " ceiling_bridge=", 2 * ceil_r, " vial_floor_bridge=", 2 * rin,
        " oval_drawn=1 fit_verified=0 force=unknown"));
}
ovalising_shell_cap(EMIT=true);
