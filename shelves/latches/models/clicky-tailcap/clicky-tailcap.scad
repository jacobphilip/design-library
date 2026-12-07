// L1-15 clicky tailcap, Surefire / Olight / McClicky class. mm. 2026-10-20. THE CLICK IS BOUGHT: nothing printed snaps.
// Three printed parts on one axis (+z out of the light): a tube end, a cap that slips over it, a push stem. The bought
// switch goes in from the mouth: its flange rests on the tube's top lip; the cap's shelf sits CLR above it.
// Load: the finger pushes the stem -z onto the switch nub; the switch's reaction goes down through the flange onto the
// tube lip's top face (z=TUBE_H). The cap's shelf only keeps the switch from lifting; the stem's collar keeps the stem in.
// No library: rotate_extrude() of polygons, cylinder() and cube() only. Sizes are web/model.js's (2026-09-24).
// CHOSEN, not on the page: the tube's lip (the page's shelf, moved so the switch drops in from the mouth), the shelf
// hole SHELF_HOLE_R, the stem's collar and button, the 50 deg cones (CONE_K), LIP_T, OVER and PROUD.
// The mouth is a plain slip fit, as the page omits the thread: nothing holds the cap on the tube but your hand.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Switch and spring are envelopes (the page's 14 mm square flange,
// D14 x 8 body, D5 nub); no standard is named because the page names none. The snap point SNAP is illustrative.
// Switch force and rating are unknown. Pre-travel PRE is free play: the stem is captive but loose at rest.
// Print (PETG, no supports): all three upside down (-z). Cap on its top face, the shelf's underside a 50 deg cone;
// stem on its button face, the collar's top a 50 deg cone; tube on its lipped end. Watch the D5.2 stem tip for wobble,
// and elephant foot on the stem button and the cap's hole, which are the guide fit.
TUBE_RO = 14.6;       // mm tube outside radius
TUBE_RI = 12;         // mm tube bore radius
TUBE_H = 16;          // mm tube end length; its top face carries the switch
LIP_T = 2;            // mm lip under the switch flange, chosen
RO = 18;              // mm cap outside radius
MOUTH_H = 10;         // mm cap mouth length over the tube
WELL_RI = 13.2;       // mm cap well radius around the switch flange
TOP_T = 3.2;          // mm cap top wall
HOLE_R = 6.4;         // mm cap top hole radius, the button's guide
SHELF_T = 2.6;        // mm cap shelf over the flange
SHELF_HOLE_R = 4;     // mm shelf hole radius, clears nub and stem tip, chosen
SW_R = 7;             // mm switch body radius (bought envelope)
SW_H = 8;             // mm switch body height below the flange
FL = 14;              // mm switch flange, square
FL_T = 1.8;           // mm switch flange thickness
NUB_R = 2.5;          // mm switch nub radius
NUB_H = 2.4;          // mm switch nub height above the flange
BORE_D = 2.4;         // mm nub bore depth below the flange top
SPRING_R = 2.4;       // mm battery spring envelope radius
SPRING_Z0 = 2;        // mm battery spring's free end
STEM_R = 2.6;         // mm stem tip radius
COLLAR_R = 8;         // mm stem collar radius, chosen
COLLAR_T = 1.5;       // mm stem collar's straight side, chosen
CONE_K = 1.2;         // rise per mm of run on the printed cones (50 deg from the bed), chosen
PRE = 1.2;            // mm stem pre-travel above the nub
TRAVEL = 2.8;         // mm stem stroke at POSE 1
SNAP = 0.55;          // fraction of nub travel where the bought switch clicks, illustrative
OVER = 0.2;           // mm left before the collar lands on the shelf cone at full stroke, chosen
PROUD = 3.0;          // mm button above the cap top at rest, chosen (TRAVEL + 0.2)
CLR = 0.20;           // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal on a face it seats on
PART = "all";         // cap | stem | tube | switch | switch_nub | spring | all | none
POSE = 0;             // 0 at rest, button out; 1 pressed TRAVEL, the switch clicked at click_at
$fn = 64;

function vsum(v, i=0) = i >= len(v) ? 0 : v[i] + vsum(v, i + 1);
// Pappus: volume of a closed (r, z) profile turned about z.
function turned(p) = PI / 3 * abs(vsum([for (i = [0:len(p) - 1]) let(a = p[i], b = p[(i + 1) % len(p)])
    (a[0] + b[0]) * (a[0] * b[1] - b[0] * a[1])]));

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module clicky_tailcap(tube_ro=TUBE_RO, tube_ri=TUBE_RI, tube_h=TUBE_H, lip_t=LIP_T, ro=RO, mouth_h=MOUTH_H,
        well_ri=WELL_RI, top_t=TOP_T, hole_r=HOLE_R, shelf_t=SHELF_T, shelf_hole_r=SHELF_HOLE_R, sw_r=SW_R,
        sw_h=SW_H, fl=FL, fl_t=FL_T, nub_r=NUB_R, nub_h=NUB_H, bore_d=BORE_D, spring_r=SPRING_R,
        spring_z0=SPRING_Z0, stem_r=STEM_R, collar_r=COLLAR_R, collar_t=COLLAR_T, cone_k=CONE_K, pre=PRE,
        travel=TRAVEL, snap=SNAP, over=OVER, proud=PROUD, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE,
        EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    s = sqrt(1 + cone_k * cone_k);
    x = travel * POSE;                                  // stem stroke
    nub_down = max(0, x - pre);
    lip_r = sw_r + c;                                   // tube lip hole around the switch body
    fl_bot = tube_h + draw_clr;                         // flange drawn DRAW_CLR above the lip it rests on
    fl_top = tube_h + fl_t;
    bore_bot = fl_top - bore_d;
    body_bot = fl_bot - sw_h;
    nub_top = fl_top + nub_h;
    mouth_top = tube_h + c;                             // cap step, CLR above the tube's top face
    cap_bot = mouth_top - mouth_h;
    mouth_ri = tube_ro + c;
    shelf_bot = fl_top + c;
    shelf_top = shelf_bot + shelf_t;
    chamber_r = collar_r + c;
    z_a = shelf_top + cone_k * (chamber_r - shelf_hole_r);          // shelf cone meets the chamber wall
    collar_bot = z_a - cone_k * c + over + travel;                 // at rest
    collar_top = collar_bot + collar_t;                            // top of the collar's straight side
    button_r = hole_r - c;
    collar_cone = collar_top + cone_k * (collar_r - button_r);     // collar cone meets the button
    z_t = collar_top + cone_k * (collar_r - hole_r) + c * s;       // cap cone at the hole, CLR normal to the collar's
    z_cc = collar_top - cone_k * c + c * s;                        // cap cone at the chamber wall
    cap_top = z_t + top_t;
    button_top = cap_top + proud;
    tip_bot = nub_top + pre;
    contact_at = pre / travel;
    click_at = (pre + snap * (travel - pre)) / travel;
    assert(POSE >= 0 && POSE <= 1);
    assert(travel - pre <= bore_d, "nub runs out of its bore");
    assert(shelf_hole_r < fl / 2 && shelf_hole_r > max(nub_r, stem_r) + c, "shelf hole misses the flange or the tip");
    assert(fl / sqrt(2) + c <= well_ri, "switch flange hits the well wall");
    assert(fl / sqrt(2) - lip_r >= 1 && lip_r < tube_ri, "tube lip does not carry the flange's corners");
    assert(hole_r < collar_r, "collar does not keep the stem in");
    assert(z_cc < z_t && z_cc > z_a, "chamber wall has no straight run");
    assert(proud > travel, "button goes below the cap top");
    assert(ro - well_ri >= 1.2 && ro - mouth_ri >= 1.2, "cap wall under three 0.4 mm lines");

    tube_p = [[lip_r, tube_h - lip_t], [tube_ri, tube_h - lip_t], [tube_ri, 0], [tube_ro, 0],
              [tube_ro, tube_h], [lip_r, tube_h]];
    cap_p = [[ro, cap_bot], [ro, cap_top], [hole_r, cap_top], [hole_r, z_t], [chamber_r, z_cc],
             [chamber_r, z_a], [shelf_hole_r, shelf_top], [shelf_hole_r, shelf_bot], [well_ri, shelf_bot],
             [well_ri, mouth_top], [mouth_ri, mouth_top], [mouth_ri, cap_bot]];
    stem_p = [[0, tip_bot], [stem_r, tip_bot], [stem_r, collar_bot], [collar_r, collar_bot],
              [collar_r, collar_top], [button_r, collar_cone], [button_r, button_top], [0, button_top]];

    module tube() rotate_extrude() polygon(tube_p);
    module cap() rotate_extrude() polygon(cap_p);
    module stem() translate([0, 0, -x])
        intersection() { rotate_extrude() polygon(stem_p); cube(1e4, center=true); }
    module switch() difference() {                     // bought envelope, its nub bore open
        union() {
            translate([0, 0, body_bot]) cylinder(r=sw_r, h=sw_h);
            translate([-fl / 2, -fl / 2, fl_bot]) cube([fl, fl, fl_top - fl_bot]);
        }
        translate([0, 0, bore_bot]) cylinder(r=nub_r + c, h=fl_top - bore_bot + 1);
    }
    module switch_nub() translate([0, 0, fl_top - nub_down]) cylinder(r=nub_r, h=nub_h);
    module spring() translate([0, 0, spring_z0]) cylinder(r=spring_r, h=body_bot - draw_clr - spring_z0);

    if (PART == "tube" || PART == "all") tube();
    if (PART == "cap" || PART == "all") cap();
    if (PART == "stem" || PART == "all") stem();
    if (PART == "switch" || PART == "all") switch();
    if (PART == "switch_nub" || PART == "all") switch_nub();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cap\",\"stem\",\"tube\",\"switch\",\"switch_nub\",\"spring\"],",
        "\"bear\":[[\"cap\",\"tube\"],[\"cap\",\"stem\"],[\"tube\",\"switch\"],[\"cap\",\"switch\"],",
        "[\"switch\",\"spring\"]],\"moves\":[\"stem\",\"switch_nub\"],",
        "\"stays\":[\"cap\",\"tube\",\"switch\",\"spring\"],\"clr\":", c,
        ",\"print\":{\"cap\":\"-z\",\"stem\":\"-z\",\"tube\":\"-z\"},",
        "\"bought\":[\"switch\",\"switch_nub\",\"spring\"],",
        "\"analytic\":{\"cap\":", turned(cap_p), ",\"stem\":", turned(stem_p), ",\"tube\":", turned(tube_p), "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " stroke=", x, " nub_down=", nub_down,
        " contact_at=", contact_at, " click_at=", click_at, " overlap_at=none",
        " bore_left=", bore_d - nub_down, " collar_to_shelf_at_press=", over,
        " button_proud=", proud - x, " mouth_engagement=", tube_h - cap_bot,
        " flange_float=", shelf_bot - fl_bot, " flange_corner_bite=", fl / sqrt(2) - lip_r, " cap_height=", cap_top - cap_bot,
        " overall=", button_top, " fit_verified=0 force_modelled=0 thread=none"));
}
clicky_tailcap(EMIT=true, FACETS=$fn);
