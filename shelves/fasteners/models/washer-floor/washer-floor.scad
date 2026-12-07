// F4-18 washer floor. mm. 2026-10-19. One coupon: a 1 mm land and a 4 mm land, each under an ISO 7089 M5 washer.
// Load is tension along +Z. The #8 head bears on the washer; the washer bears on the land (the well's floor).
// That land is the full thickness: its underside is open, so tightening the screw can dish the thin one.
// No library. The #8 is the page's smooth envelope and the hole is its clearance (shaft + CLR). BOSL2 has
// no wood-screw thread, and a bought screw is an envelope, not a drawn thread.
// From web/model.js (2026-09-22): whole bodies, not the +Y half sections. The two hosts are one print,
// tied across the gap by a bar as wide as the well (chosen; the page leaves them separate). The page's
// receivers and PH2 driver are not part of this coupon: the #8 passes through into whatever you drive it into.
// POSE 0 is tight. Screws back out over the page's .7-1 window; washers stay seated.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Washers drawn DRAW_CLR under on each flat they seat on.
// Torque and pull-out are unknown. Print PETG, underside down, wells up (+z). The 1 mm land is 2.5 lines
// on a 0.4 nozzle: it is the dish specimen. Watch punch-through and a floor broken into a neighbouring hole.
FLOOR_T = 1;         // mm thin land, the dish specimen (page floor_t)
THICK_T = 4;         // mm thick land (page thick_t)
OUTER_R = 14;        // mm host radius
WELL_R = 7;          // mm well radius
WELL_H = 7;          // mm well height above the land
SPACING = 40;        // mm between land centres; thin at -x
SHAFT_R = 2.05;      // mm page #8 envelope radius (ASME B18.6.1 major is 4.17 mm; the page drew 4.1)
SHAFT_L = 14;        // mm #8 envelope below the head
HEAD_R = 4;          // mm page #8 head radius
HEAD_H = 3;          // mm page #8 head height
WASHER_R = 5;        // mm ISO 7089 M5 outer radius (10 mm OD)
WASHER_BORE = 2.65;  // mm ISO 7089 M5 bore radius (5.3 mm ID)
WASHER_T = 1;        // mm ISO 7089 M5 thickness
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelope drawn under nominal on each face it seats on
NOZZLE = 0.4;        // mm nozzle the page counts walls on
TRAVEL = 24;         // mm screw back-out at POSE 1
LIFT_AT = 0.7;       // POSE where back-out starts (page: screws out .7-1)
PART = "all";        // coupon | washer_thin | washer_thick | screw_thin | screw_thick | all | none
POSE = 0;            // 0 tight; screws rise from LIFT_AT to 1; washers stay
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module washer_floor(floor_t=FLOOR_T, thick_t=THICK_T, outer_r=OUTER_R, well_r=WELL_R, well_h=WELL_H,
        spacing=SPACING, shaft_r=SHAFT_R, shaft_l=SHAFT_L, head_r=HEAD_R, head_h=HEAD_H,
        washer_r=WASHER_R, washer_bore=WASHER_BORE, washer_t=WASHER_T, clr=CLR, draw_clr=DRAW_CLR,
        nozzle=NOZZLE, travel=TRAVEL, lift_at=LIFT_AT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    hole_r = shaft_r + c;
    tie_w = 2 * well_r;                         // chosen: the page does not join the hosts
    overlap = 1;                                // mm the tie bites into each host so the union is one solid
    win = function(a, b) max(0, min(1, (POSE - a) / (b - a)));
    lift = travel * win(lift_at, 1);
    thin_x = -spacing / 2;
    thick_x = spacing / 2;
    x0 = thin_x + outer_r - overlap;
    x1 = thick_x - outer_r + overlap;
    rim_h = floor_t + well_h;                   // shorter host; the tie stays under that rim
    assert(POSE >= 0 && POSE <= 1);
    assert(floor_t > 0 && thick_t > 0, "a land has no thickness");
    assert(washer_t > 2 * draw_clr + 0.05, "washer vanishes under DRAW_CLR");
    assert(draw_clr >= 0 && c > 0);
    assert(washer_r + c < well_r, "washer does not sit in the well");
    assert(head_r + c < well_r, "head does not sit in the well");
    assert(shaft_r + c < washer_bore, "shaft binds in the washer bore");
    assert(hole_r < washer_bore, "clearance hole opens past the washer bore");
    assert(outer_r - well_r > overlap + 1, "tie breaks into the well");
    assert(spacing / 2 > outer_r, "the two hosts intersect");
    assert(shaft_l > washer_t + max(floor_t, thick_t), "screw does not pass the land");
    assert(x1 > x0, "no gap for the tie");

    module station(t) difference() {
        cylinder(h=t + well_h, r=outer_r);
        translate([0, 0, t]) cylinder(h=well_h + 0.02, r=well_r);
        translate([0, 0, -0.02]) cylinder(h=t + 0.04, r=hole_r);
    }
    module coupon() {
        translate([thin_x, 0, 0]) station(floor_t);
        translate([thick_x, 0, 0]) station(thick_t);
        translate([x0, -tie_w / 2, 0]) cube([x1 - x0, tie_w, rim_h]);
    }
    module washer_at(x, t) {
        h = washer_t - 2 * draw_clr;
        translate([x, 0, t + draw_clr]) difference() {
            cylinder(h=h, r=washer_r);
            translate([0, 0, -0.02]) cylinder(h=h + 0.04, r=washer_bore);
        }
    }
    module screw_at(x, t) {
        seat = t + washer_t;                    // nominal head underside; washer is DRAW_CLR short of it
        translate([x, 0, lift]) {
            translate([0, 0, seat]) cylinder(h=head_h, r=head_r);
            translate([0, 0, seat - shaft_l]) cylinder(h=shaft_l + 0.01, r=shaft_r);
        }
    }
    if (PART == "coupon" || PART == "all") coupon();
    if (PART == "washer_thin" || PART == "all") washer_at(thin_x, floor_t);
    if (PART == "washer_thick" || PART == "all") washer_at(thick_x, thick_t);
    if (PART == "screw_thin" || PART == "all") screw_at(thin_x, floor_t);
    if (PART == "screw_thick" || PART == "all") screw_at(thick_x, thick_t);

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"coupon\",\"washer_thin\",\"washer_thick\",\"screw_thin\",\"screw_thick\"],",
        "\"bear\":[[\"screw_thin\",\"washer_thin\"],[\"washer_thin\",\"coupon\"],",
        "[\"screw_thick\",\"washer_thick\"],[\"washer_thick\",\"coupon\"]],",
        "\"moves\":[\"screw_thin\",\"screw_thick\"],",
        "\"stays\":[\"coupon\",\"washer_thin\",\"washer_thick\"],",
        "\"print\":{\"coupon\":\"+z\"},",
        "\"bought\":[\"washer_thin\",\"washer_thick\",\"screw_thin\",\"screw_thick\"],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "thin_floor=", floor_t, " thick_floor=", thick_t,
        " thin_walls_0.4=", floor_t / nozzle, " thick_walls_0.4=", thick_t / nozzle,
        " rim_walls_0.4=", (outer_r - well_r) / nozzle,
        " thin_under_3_walls=", floor_t / nozzle < 3 ? 1 : 0,
        " hole_d=", 2 * hole_r, " washer_id=", 2 * washer_bore, " washer_od=", 2 * washer_r,
        " washer_t=", washer_t, " washer_drawn_t=", washer_t - 2 * draw_clr,
        " head_gap=", draw_clr, " washer_gap=", draw_clr, " radial_clr=", c,
        " protrude_thin=", shaft_l - washer_t - floor_t,
        " protrude_thick=", shaft_l - washer_t - thick_t,
        " backout=", travel, " backout_from=", lift_at, " tie_w=", tie_w,
        " fit_verified=0"));
}
washer_floor(EMIT=true, FACETS=$fn);
