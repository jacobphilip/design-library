// A10-11 ribbon (1x4 ledger) let into the inner faces of three balloon studs, an upper joist on it, pinned. mm. 2026-10-20.
// Frame (web/model.js): x along the wall, y across it (stud inner faces y=0, outside -y), z up. Sizes are the page's,
// in inches times SCALE: studs 1 5/8 x 3 5/8 at 10 in centres, 26 in tall; ribbon 13/16 x 3 5/8, 25 long, seat 8 in up;
// joist 1 5/8 x 7 1/2, beside the middle stud, its end flush with the ribbon's back, 20 in to its far end.
// Load -z: the joist's underside on the ribbon's top edge, the ribbon's underside on the three trench floors (z=SEAT).
// The two pins through joist and middle stud hold the joist against the stud and stop it tipping off the ribbon.
// No library: cube() and cylinder() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; every fitted face
// sits CLR apart at POSE 0. CHOSEN: pins are 1.0 mm steel wire (ASTM A228 music wire, or an 18 ga brad), cut to 2 x
// stud thickness and flush with the joist; the page's 0.18 in square nail at 4 mm/in is 0.72 mm, finer than stock wire.
// CNC "1": each stud lies on its outer face; one setup cuts the trench from the inner face with a flat bit. The
// trench runs out at both stud edges, so it has no inside vertical corner and DOGBONE has nothing to relieve. Ribbon
// and joist are plain boards. The pin bores are printed here; in wood the spikes are nailed or the pins drilled.
// Print (PETG): studs on a broad side face (+x), the trench a through-notch, pin bores vertical; ribbon on
// its broad face (+y); joist on its stud-side face (+x), bores vertical. Watch the 0.9 mm between each joist bore
// and the joist's end; drill it out with a 1.0 mm bit if the wire binds. POSE stages: pins out, joist up, ribbon out.
SCALE = 4;           // mm per inch, the page's 4 mm/in (-D SCALE=25.4 is full size)
STUD_T = 1.625;      // in, 2x4 thickness, along the wall
STUD_D = 3.625;      // in, 2x4 depth, across the wall
STUD_H = 26;         // in, stud height drawn (the studs run on, uncut, in the house)
SPACING = 10;        // in, stud centres
RIBBON_T = 0.8125;   // in, ribbon thickness (1x, 13/16), also the trench depth less 2*CLR
RIBBON_H = 3.625;    // in, ribbon height: 3.625 a 1x4, 5.625 a 1x6
RIBBON_L = 25;       // in, ribbon length
SEAT = 8;            // in, trench floor above the stud's foot
JOIST_H = 7.5;       // in, 2x8 depth
JOIST_TO = 20;       // in, joist's far end from the stud inner face
PIN_Z = [2, 5];      // in, pin heights above the ribbon top (page nailZ)
PIN_D = 1.0;         // mm steel wire pin diameter; bought, does not scale
CLR = 0.20;          // mm per fitted face and per bore side, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in); does not scale
DOGBONE = true;      // true: dogbone every inside vertical corner (the trench has none); false: square hand-cut
PART = "all";        // stud_a | stud_b | stud_c | ribbon | joist | spike_a | spike_b | all | none
POSE = 0;            // 0 = assembled and pinned; 1 = exploded: pins +x, then joist +z, then ribbon +y
FACETS = 24;         // pin and bore facets
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local.
module ribbon_let_in(scale=SCALE, stud_t=STUD_T, stud_d=STUD_D, stud_h=STUD_H, spacing=SPACING, ribbon_t=RIBBON_T,
        ribbon_h=RIBBON_H, ribbon_l=RIBBON_L, seat=SEAT, joist_h=JOIST_H, joist_to=JOIST_TO, pin_z=PIN_Z,
        pin_d=PIN_D, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    k = scale;  c = clr;
    t = stud_t*k;  w = stud_d*k;  H = stud_h*k;  sp = spacing*k;
    rt = ribbon_t*k;  rh = ribbon_h*k;  L = ribbon_l*k;  h = joist_h*k;  J = joist_to*k;
    a = seat*k;  b = a + rh + 2*c;                    // trench floor and ceiling
    ry = -rt - c;  tf = ry - c;                       // ribbon back face; trench back face
    jx = t/2 + c;                                     // joist's stud-side face
    ny = ry + rt/2;  br = pin_d/2 + c;                // pin line across the wall; bore radius
    pzs = [for (v = pin_z) b + v*k];                  // pin heights
    x0 = -t/2 + c;  pl = jx + t - x0;                 // pin start (inside the middle stud) and length, flush with the joist
    s = function(i) min(1, max(0, 3*POSE - i));       // stage i of three
    out = 3*t;  lift = H;  pull = 5*rt;               // explode travels (page)
    edge_j = ny - br - ry;  edge_s = -(ny + br);      // wood from a bore to the joist end, and to the stud's inner face
    assert(POSE >= 0 && POSE <= 1);
    assert(w + tf >= 2, "stud behind the trench under 2 mm");
    assert(min(edge_j, edge_s) >= 0.8, "a pin bore is under two 0.4 mm lines from a face");
    assert(max(pzs) + br < b + h - 1 && min(pzs) - br > b + 1, "a pin leaves the joist");
    assert(out > pl, "pins do not clear the joist before it lifts");
    assert(L/2 > sp + t/2, "ribbon ends inside an outer stud");
    assert(jx + t < sp - t/2, "joist runs into the next stud");
    assert(max(H, L, J - ry) <= 256, "a part is longer than the plate");

    module stud(x, bores=false) difference() {
        translate([x - t/2, -w, 0]) cube([t, w, H]);
        translate([x - t/2 - EPS, tf, a]) cube([t + 2*EPS, -tf + EPS, b - a]);   // the let-in trench, through x
        if (bores) for (z = pzs) translate([x - t/2 - EPS, ny, z]) rotate([0, 90, 0])
            cylinder(r=br, h=t + 2*EPS, $fn=FACETS);
    }
    module ribbon() translate([-L/2, ry, a + c]) cube([L, rt, rh]);
    module joist() difference() {
        translate([jx, ry, b]) cube([t, J - ry, h]);
        for (z = pzs) translate([jx - EPS, ny, z]) rotate([0, 90, 0]) cylinder(r=br, h=t + 2*EPS, $fn=FACETS);
    }
    module spike(z) translate([x0, ny, z]) rotate([0, 90, 0]) cylinder(d=pin_d, h=pl, $fn=FACETS);

    if (PART == "stud_a" || PART == "all") stud(-sp);
    if (PART == "stud_b" || PART == "all") stud(0, true);
    if (PART == "stud_c" || PART == "all") stud(sp);
    if (PART == "ribbon" || PART == "all") translate([0, pull*s(2), 0]) ribbon();
    if (PART == "joist" || PART == "all") translate([0, 0, lift*s(1)]) joist();
    if (PART == "spike_a" || PART == "all") translate([out*s(0), 0, 0]) spike(pzs[0]);
    if (PART == "spike_b" || PART == "all") translate([out*s(0), 0, 0]) spike(pzs[1]);

    bore_a = FACETS/2*br*br*sin(360/FACETS);          // polygon area of one bore
    v_stud = t*w*H - t*(-tf)*(b - a);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"stud_a\",\"stud_b\",\"stud_c\",\"ribbon\",\"joist\",\"spike_a\",\"spike_b\"],",
        "\"bear\":[[\"stud_a\",\"ribbon\"],[\"stud_b\",\"ribbon\"],[\"stud_c\",\"ribbon\"],[\"ribbon\",\"joist\"],[\"stud_b\",\"joist\"],",
        "[\"spike_a\",\"joist\"],[\"spike_b\",\"joist\"],[\"spike_a\",\"stud_b\"],[\"spike_b\",\"stud_b\"]],",
        "\"moves\":[\"ribbon\",\"joist\",\"spike_a\",\"spike_b\"],\"stays\":[\"stud_a\",\"stud_b\",\"stud_c\"],",
        "\"print\":{\"stud_a\":\"+x\",\"stud_b\":\"+x\",\"stud_c\":\"+x\",\"ribbon\":\"+y\",\"joist\":\"+x\"},",
        "\"bought\":[\"spike_a\",\"spike_b\"],\"clr\":", c, ",",
        "\"analytic\":{\"stud_a\":", v_stud, ",\"stud_b\":", v_stud - 2*bore_a*t, ",\"stud_c\":", v_stud,
        ",\"ribbon\":", L*rt*rh, ",\"joist\":", t*(J - ry)*h - 2*bore_a*t, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " stud=", t, "x", w, "x", H, " spacing=", sp, " ribbon=", rt, "x", rh, "x", L,
        " trench=", -tf, "x", b - a, " fit_per_face=", c, " stud_behind_trench=", w + tf, " ribbon_bearing=", rt,
        " trench_floor_z=", a, " ribbon_top_z=", b - c, " joist=", t, "x", h, "x", J - ry, " joist_seat_z=", b,
        " pins=", pin_d, "x", pl, " bore=", 2*br, " pin_z=", pzs, " pin_y=", ny, " bore_to_joist_end=", edge_j,
        " bore_to_stud_face=", edge_s, " explode=", out, "/", lift, "/", pull, " dogbones=0 dogbone=", dogbone ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
ribbon_let_in(EMIT=true);
