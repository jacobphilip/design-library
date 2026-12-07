// L2-02 tapered cantilever (the RJ45 plug clip), as a working coupon. mm. 2026-10-20.
// Two mouldings: housing (side walls, floor, end wall with a through-window, keeper sill) and plug (body,
// tapered tab and hook). Load: the plug pulls -X; the hook's beta face, outside the window, bears on the
// sill's outer (+X) face. The tab only springs the hook; it carries no load at rest.
// Defaults are web/model.js's (L 28, t 3.0, taper 0.55, ov 1.2, alpha 30, beta 90, travel 16). No library.
// CHOSEN, not the page: the tab's TOP is flat and level with the plug body's top and its underside rises
// to the tip (the page tapers the top), so the plug prints top down with no overhang; the sill rises with
// it. The tab turns about its root's lower edge as a CHORD (a real beam curves): POSE 0-LIFT_END lifts it
// to THETA_MAX, then the plug withdraws -X by TRAVEL with the hook clear. Open (view-only) is not modelled.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (window, sill gap, floor gap, head running gap).
// Snap force, root strain, fatigue and the click are not modelled. Tip under 0.8 mm is refused (knife edge).
// Print (PETG): housing on its window wall, open end up (-x), as L2-01. Plug top down (-z): body and tab
// share one plane on the bed, so the arm's length lies in the bed plane and the taper and hook ramp face
// up. Watch the thin tip (1.65 mm) for first-layer squish and root peel; inspect it is not a blade.
L = 28;              // mm beam length, root to the head
T = 3.0;             // mm beam thickness at the root
TAPER = 0.55;        // tip / root thickness ratio (linear taper)
W = 8;               // mm beam width (y)
OV = 1.2;            // mm hook overlap past the sill
ALPHA = 30;          // deg lead-in ramp, from the insertion axis
BETA = 90;           // deg retention (beta) face, from the withdrawal axis; 90 is a square stop
CLR = 0.20;          // mm clearance per face, UNVERIFIED
HEAD_GAP = 1;        // mm run from the tab's end of taper to the window wall
DOOR_L = 16;         // mm plug body length (x)
DOOR_W = 14;         // mm plug body width (y)
DOOR_H = 5;          // mm plug body depth below the tab's root underside
WALL = 3;            // mm housing wall, floor and sill thickness
HOUSE_W = 22;        // mm housing outside width (y)
TRAVEL = 16;         // mm plug withdrawal at POSE 1
HOUSE_TOP = 10;      // mm housing top, above the tab's root underside
RELEASE_MARGIN = 1;  // mm hook lift beyond the overlap at full stroke
HEADROOM = 2.5;      // mm window height above the lifted head
MIN_OVERLAP = 0.3;   // mm seated overlap below which the catch is a false click
MIN_TIP = 0.8;       // mm thinnest tip allowed (two 0.4 mm lines; the page warns below it)
LIFT_END = 0.68;     // POSE where the lift ends and the withdrawal starts
PART = "all";        // housing | plug | all | none
POSE = 0;            // 0 engaged, LIFT_END hook clear, 1 plug withdrawn TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tapered_cantilever(l=L, t=T, taper=TAPER, w=W, ov=OV, alpha=ALPHA, beta=BETA, clr=CLR,
        head_gap=HEAD_GAP, door_l=DOOR_L, door_w=DOOR_W, door_h=DOOR_H, wall=WALL, house_w=HOUSE_W,
        travel=TRAVEL, house_top=HOUSE_TOP, release_margin=RELEASE_MARGIN, headroom=HEADROOM,
        min_overlap=MIN_OVERLAP, min_tip=MIN_TIP, lift_end=LIFT_END, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    t1 = t * taper;                                                // tip thickness
    hz = t - t1;                                                   // head underside (tab top stays at t)
    back = beta >= 89.4 ? 0 : ov / tan(max(40.1, beta));          // the page's 1.56 rad and 0.7 rad
    lead = max(0.8, ov / tan(max(14.3, alpha)), back + 0.8);       // and its 0.25 rad
    x_wall = l + c + head_gap;                                     // window wall's inner face
    x_head = x_wall + wall + c;                                    // beta face, at rest
    theta_max = min(0.22, (ov + release_margin) / max(12, x_head)) * 180 / PI;   // deg
    clamp = function(x) max(0, min(1, x));
    theta = theta_max * clamp(POSE / lift_end);
    pull = travel * clamp((POSE - lift_end) / (1 - lift_end));
    tip_x = x_head + back;
    tip_z = hz - ov;                                               // hook's lowest edge, at rest
    z_bot = tip_x * sin(theta) + tip_z * cos(theta);
    remain = (hz - c) - z_bot;                                     // hook below the sill top
    radius = sqrt(tip_x * tip_x + tip_z * tip_z);
    overlap_at = lift_end * max(0, asin((hz - c) / radius) - atan2(tip_z, tip_x)) / theta_max;
    // The pivot sits below the hook, so the lift swings the beta face back toward the sill: its gap at THETA_MAX.
    beta_gap = c - x_head * (1 - cos(theta_max)) - max(0, tip_z) * sin(theta_max);
    click_at = 0;
    false_click = click_at > overlap_at || ov - c < min_overlap;
    win_y = w / 2 + c;
    win_h = t + (x_head + lead) * sin(theta_max) + headroom;
    z0 = -door_h - c - wall;                                       // housing underside
    h = house_top - z0;
    x0 = -door_l - wall;                                           // housing's open -X end
    lh = x_wall + wall - x0;
    sill_top = hz - c;
    assert(POSE >= 0 && POSE <= 1);
    assert(t1 >= min_tip, "knife-edge tip: raise TAPER or T");
    assert(taper <= 1, "TAPER above 1 thickens the tip");
    assert(win_h < house_top, "window runs out of the housing top");
    assert(house_w / 2 - wall - win_y >= 1.2, "a window jamb is under three 0.4 mm lines");
    assert(door_w / 2 + c <= house_w / 2 - wall, "plug wider than the housing");
    assert(sill_top > z0 + wall, "sill has no height");

    module housing() union() {
        for (y = [-house_w / 2, house_w / 2 - wall]) translate([x0, y, z0]) cube([lh, wall, h]);
        translate([x0, -house_w / 2, z0]) cube([lh, house_w, wall]);                       // floor
        for (y = [-house_w / 2 + wall, win_y]) translate([x_wall, y, z0])                  // window jambs
            cube([wall, house_w / 2 - wall - win_y, h]);
        translate([x_wall, -win_y, win_h]) cube([wall, 2 * win_y, z0 + h - win_h]);        // window head
        translate([x_wall, -win_y, z0 + wall]) cube([wall, 2 * win_y, sill_top - (z0 + wall)]);  // keeper sill
    }
    // Both plug solids are XZ sections extruded in y, so the body's and tab's shared top is one float.
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    module plug() translate([-pull, 0, 0]) union() {
        xz(door_w) polygon([[-door_l, -door_h], [0, -door_h], [0, t], [-door_l, t]]);
        // Tab, head and hook as one section: the underside rises root to tip, the top stays flat, and the
        // ramp ends on the head's end face (t1 tall), not in a knife edge.
        rotate([0, -theta, 0]) xz(w)
            polygon([[0, 0], [l, hz], [x_head, hz], [x_head + back, tip_z], [x_head + lead, hz],
                [x_head + lead, t], [0, t]]);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "plug" || PART == "all") plug();

    // Analytic volumes at rest, by hand: the housing's boxes without their overlaps, the plug's sections.
    v_housing = 2 * lh * wall * h + lh * (house_w - 2 * wall) * wall
        + 2 * wall * (house_w / 2 - wall - win_y) * (h - wall)
        + wall * 2 * win_y * (z0 + h - win_h) + wall * 2 * win_y * (sill_top - (z0 + wall));
    v_plug = door_l * door_w * (door_h + t)
        + w * (l * (t + t1) / 2 + (x_head + lead - l) * t1 + 0.5 * lead * ov);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"plug\"],\"bear\":[[\"housing\",\"plug\"]],",
        "\"moves\":[\"plug\"],\"stays\":[\"housing\"],\"print\":{\"housing\":\"-x\",\"plug\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"housing\":", v_housing, ",\"plug\":", v_plug, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " root_t=", t, " tip_t=", t1, " plug_floor_gap=",
        -door_h - z0 - wall, " sill_top=", sill_top, " lead=", lead, " back=", back, " x_wall=", x_wall,
        " x_head=", x_head, " theta_max_deg=", theta_max, " theta_deg=", theta, " pull=", pull,
        " remain=", remain, " seated_overlap=", ov - c, " overlap_at=", overlap_at,
        " min_beta_gap_in_lift=", beta_gap, " click_at=", click_at, " false_click=", false_click ? 1 : 0,
        " window=", 2 * win_y, "x", win_h - sill_top, " fit_verified=0 force_modelled=0"));
}
tapered_cantilever(EMIT=true);
