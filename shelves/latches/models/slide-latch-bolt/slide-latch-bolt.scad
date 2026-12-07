// L4-05 slide latch bolt (barrel bolt), a working coupon. mm. 2026-10-20.
// Three mouldings: housing (a closed guide bore, a port in its +X wall, a nub lane with the park bump, a roof slot),
// bolt (bolt, nub under its tail, thumb on top) and keeper staple. Load: the door opening, ±Y either way; the
// staple's hole side faces bear on the bolt, which bears on the bore and port side walls. POSE 0 is locked.
// Dimensions are web/model.js's P and derive(), 2026-09-24. Unlike the page, both walls are closed, so the bolt
// goes in through the OPEN -X END, lifted DETENT_H over the lane stop; the stop and the thumb in the closed end of
// the roof slot are the travel stops. CHOSEN, not on the page: THUMB_W, the slot and bore end chamfers, keeper
// standing to z=0, housing width = D. Stroke slides -X out of the staple; the nub climbs the bump (a rigid ride
// in the bore's headroom) and drops into the valley, parked. No library: cube() and polygon() only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bore, port, lane, roof slot, staple). Force unknown.
// Print (PETG): housing on its open -X end (+x): every face is a wall or a <40 deg chamfer, so no bridges;
// 52 mm tall on a 14 x 14 foot, add a brim. Bolt on its +Y side (-y): nub and thumb are flush with it.
// Keeper flat on its -X face (+x), hole vertical. Mounting holes are not drawn (the grade buys nothing).
CLR = 0.20;          // mm clearance per face, UNVERIFIED
W = 52;              // mm housing length (x)
D = 14;              // mm housing outside width (y)
WALL = 2.4;          // mm port wall and roof thickness
BOLT_W = 6;          // mm bolt section, y
BOLT_H = 6;          // mm bolt section, z
TRAVEL = 20;         // mm slide from locked to parked
ENG0 = 8;            // mm bolt in the staple at rest
TAIL = 1;            // mm extra lane stop length, beyond WALL (page: the tail's gap to the left wall)
NUB = 2.2;           // mm nub square (x, y) under the bolt's tail
DET_RUN = 6;         // mm bump base length (x)
DETENT_H = 2.2;      // mm bump height
LEDGE = 0.8;         // mm lane floor thickness
THUMB = 6;           // mm thumb length (x)
THUMB_W = 3;         // mm thumb width (y), CHOSEN: half the bolt, so the roof holds the other half down
THUMB_UP = 2.5;      // mm thumb standing above the housing at rest
KEEPER_T = 3.2;      // mm staple thickness (x)
KEEPER_W = 14;       // mm staple width (y)
SLOPE = 1.2;         // run/rise of every chamfer that faces the bed in print: 39.8 deg from vertical
PART = "all";        // housing | bolt | keeper | all | none
POSE = 0;            // 0 locked, ENG0/TRAVEL leaves the staple, 1 parked open in the valley

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module slide_latch_bolt(clr=CLR, w=W, d=D, wall=WALL, bolt_w=BOLT_W, bolt_h=BOLT_H, travel=TRAVEL, eng0=ENG0,
        tail=TAIL, nub=NUB, det_run=DET_RUN, detent_h=DETENT_H, ledge=LEDGE, thumb=THUMB, thumb_w=THUMB_W,
        thumb_up=THUMB_UP, keeper_t=KEEPER_T, keeper_w=KEEPER_W, slope=SLOPE, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    fl = ledge + detent_h + c;                    // floor top: the bump apex stays under the bolt
    bz = fl + c;                                  // bolt underside
    roof = bz + bolt_h + detent_h + c;            // bore ceiling: headroom for the ride over the bump
    h = roof + wall;                              // housing height
    bw = bolt_w / 2 + c;                          // bore and port half width
    ls = wall + tail;                             // lane stop face (x)
    x0 = ls + c + travel;                         // bolt tail at rest
    bolt_l = w + eng0 - ls - travel;              // tip protrudes eng0 past the keeper face
    keep_x = w + c;                               // keeper's near face
    nub_d = fl - ledge;                           // nub depth below the bolt
    gy = nub + 2 * c;                             // lane width
    yl0 = bolt_w / 2 - nub - c;                   // lane's -y side; its +y side is the bore wall
    ys0 = bolt_w / 2 - thumb_w - c;               // roof slot's -y side
    bx0 = ls + c + nub + c;                       // bump base, just past the parked nub
    bx1 = bx0 + det_run;
    peak = (bx0 + bx1) / 2;
    tx0 = x0 + 4;                                 // thumb's -x face at rest (the page's x0 + 4)
    win_x1 = tx0 + thumb + c;                     // roof slot's closed end, the +X stop
    thumb_h = h + thumb_up - (bz + bolt_h);
    port_top = bz + bolt_h + c;
    clamp = function(v) max(0, min(1, v));
    slide = travel * clamp(POSE);
    nx = x0 - slide; nr = nx + nub;               // nub's faces
    f = nr <= bx0 || nx >= bx1 ? 0 : nx <= peak && nr >= peak ? 1
        : nr < peak ? (nr - bx0) / (peak - bx0) : (bx1 - nx) / (bx1 - peak);
    lift = f * detent_h;
    eng = x0 + bolt_l - slide - keep_x;
    overlap_at = eng0 / travel;                   // POSE where the tip leaves the staple
    click_at = (x0 + nub / 2 - peak) / travel;    // POSE where the nub drops over the apex
    lift_at = (x0 - bx1) / travel;                // POSE where the nub meets the bump
    bore_at = (x0 + bolt_l - (w - wall)) / travel;   // POSE where the tip is back inside the bore
    assert(POSE >= 0 && POSE <= 1);
    assert(click_at > overlap_at, "FALSE CLICK: the park click fires while the bolt is in the staple");
    assert(lift_at * travel > bore_at * travel + c, "the nub meets the bump before the tip leaves the port");
    assert(detent_h / (det_run / 2) < 1 / slope, "the bolt tip lifts faster than the headroom chamfer recedes");
    assert(win_x1 + slope * wall < w - wall - slope * detent_h, "roof slot runs into the port wall chamfer");
    assert(ys0 > -bw + 1.2, "the roof holds under three 0.4 mm lines of the bolt");
    assert(d / 2 - bw >= 1.2 && thumb_w >= 2, "a side wall or the thumb is under three lines");

    // XZ sections extruded over y in [y0, y1]; every face meant to meet another is drawn from the same number.
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module housing() union() {
        difference() {
            translate([0, -d / 2, 0]) cube([w, d, h]);
            xz(-bw, bw) polygon([[-1, fl], [w + 1, fl], [w + 1, port_top], [w - wall, port_top],
                [w - wall - slope * detent_h, roof], [-1, roof]]);                        // bore and port
            xz(yl0, bw) polygon([[ls, ledge], [w - wall - slope * (fl - ledge), ledge], [w - wall, fl],
                [w - wall, fl + 0.5], [ls, fl + 0.5]]);                                   // nub lane
            xz(ys0, bw) polygon([[-1, roof - 0.5], [win_x1, roof - 0.5], [win_x1, roof],
                [win_x1 + slope * wall, h], [win_x1 + slope * wall, h + 1], [-1, h + 1]]);  // roof slot
        }
        xz(yl0 - 0.5, bw + 0.5) polygon([[bx0, ledge - 0.5], [bx1, ledge - 0.5], [bx1, ledge],
            [peak, ledge + detent_h], [bx0, ledge]]);                                     // park bump
    }
    // Nub and thumb share the bolt's +y face (the print bed), so all three hang from one mirrored plane.
    module bolt() translate([-slide, bolt_w / 2, lift]) mirror([0, 1, 0]) union() {
        translate([x0, 0, bz]) cube([bolt_l, bolt_w, bolt_h]);
        translate([x0, 0, bz - nub_d]) cube([nub, nub, nub_d + 0.2]);
        translate([tx0, 0, bz + bolt_h - 0.2]) cube([thumb, thumb_w, thumb_h + 0.2]);
    }
    kh = bz + bolt_h + wall;                      // keeper top: the page's bar above the hole
    module keeper() difference() {
        translate([keep_x, -keeper_w / 2, 0]) cube([keeper_t, keeper_w, kh]);
        translate([keep_x - 1, -bw, fl]) cube([keeper_t + 2, 2 * bw, port_top - fl]);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "keeper" || PART == "all") keeper();

    // Analytic volumes at rest, by hand: box less bore, port, lane and slot, plus the chamfers and the bump.
    v_housing = w * d * h - (w - wall) * 2 * bw * (roof - fl) + 0.5 * slope * detent_h * detent_h * 2 * bw
        - wall * 2 * bw * (port_top - fl) - (w - wall - ls) * gy * (fl - ledge)
        + 0.5 * slope * (fl - ledge) * (fl - ledge) * gy + 0.5 * det_run * detent_h * gy
        - (bw - ys0) * (win_x1 * wall + 0.5 * slope * wall * wall);
    v_bolt = bolt_l * bolt_w * bolt_h + nub * nub * nub_d + thumb * thumb_w * thumb_h;
    v_keeper = keeper_t * (keeper_w * kh - 2 * bw * (port_top - fl));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"bolt\",\"keeper\"],",
        "\"bear\":[[\"housing\",\"bolt\"],[\"bolt\",\"keeper\"]],\"moves\":[\"bolt\"],",
        "\"stays\":[\"housing\",\"keeper\"],\"print\":{\"housing\":\"+x\",\"bolt\":\"-y\",\"keeper\":\"+x\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"housing\":", v_housing, ",\"bolt\":", v_bolt,
        ",\"keeper\":", v_keeper, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bolt_l=", bolt_l, " seated_engagement=", eng0,
        " engagement=", eng, " slide=", slide, " lift=", lift, " overlap_at=", overlap_at, " click_at=", click_at,
        " lift_at=", lift_at, " tip_in_bore_at=", bore_at, " park_gap_to_stop=", nx - ls,
        " bump=", bx0, "..", bx1, " apex_gap_under_nub=", c, " housing=", w, "x", d, "x", h,
        " keeper=", keeper_t, "x", keeper_w, "x", kh, " two_way_ok=", eng0 >= 2 ? 1 : 0,
        " fit_verified=0 force_modelled=0"));
}
slide_latch_bolt(EMIT=true);
