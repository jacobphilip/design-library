// L2-01 straight cantilever, the latches shelf's control. mm. 2026-10-18.
// Two mouldings: housing (side walls, floor, end wall with a through-window, keeper sill) and door (door,
// cantilever tab and hook). Load: the door pulls -X; the hook's beta face, outside the window, bears on
// the sill's outer (+X) face. The tab only springs the hook; it carries no load at rest.
// Geometry and defaults are web/model.js's derive() and pieces(), 2026-10-18. No library: cube() and
// polygon() only, so it evaluates in milliseconds. The tab turns about its root edge as a CHORD, not a
// curved beam, exactly as the page draws it: POSE 0-LIFT_END lifts it to THETA_MAX, then the door
// withdraws -X by TRAVEL with the hook clear. Open (the page's view-only Y offset) is not modelled.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (window, sill gap, floor gap, head running gap).
// Switch CLR to slop_measured("PETG", 0.4, "flat") once the slop coupon is read (coupons/slop/).
// Snap force, strain at the root and the click are not modelled; the page says so too.
// Print (PETG): housing on its window wall, open end up (-x): every face is a wall; floor-down left the
// window head a 2.8 mm ledge (Gate 7). Door upside down (-z): its top and the tab's are one plane, so the
// beam lies in the bed plane and the hook's ramp faces up. Watch root peel and elephant foot on the hook.
L = 24;              // mm beam length, root to the head
T = 2.2;             // mm beam thickness
W = 8;               // mm beam width (y)
OV = 1.2;            // mm hook overlap past the sill
ALPHA = 30;          // deg lead-in ramp, from the insertion axis
BETA = 90;           // deg retention (beta) face, from the withdrawal axis; 90 is a square stop
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DOOR_L = 16;         // mm door length (x)
DOOR_W = 14;         // mm door width (y)
DOOR_H = 5;          // mm door depth below the tab's underside
WALL = 3;            // mm housing wall, floor and sill thickness
HOUSE_W = 22;        // mm housing outside width (y)
TRAVEL = 14;         // mm door withdrawal at POSE 1
HOUSE_TOP = 10;      // mm housing top, above the tab's underside
RELEASE_MARGIN = 1;  // mm hook lift beyond the overlap at full stroke
HEADROOM = 2.5;      // mm window height above the lifted head
MIN_OVERLAP = 0.3;   // mm seated overlap below which the catch is a false click
LIFT_END = 0.68;     // POSE where the lift ends and the withdrawal starts
PART = "all";        // housing | door | all | none
POSE = 0;            // 0 engaged, LIFT_END hook clear, 1 door withdrawn TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cantilever_snap(l=L, t=T, w=W, ov=OV, alpha=ALPHA, beta=BETA, clr=CLR, door_l=DOOR_L, door_w=DOOR_W,
        door_h=DOOR_H, wall=WALL, house_w=HOUSE_W, travel=TRAVEL, house_top=HOUSE_TOP,
        release_margin=RELEASE_MARGIN, headroom=HEADROOM, min_overlap=MIN_OVERLAP, lift_end=LIFT_END,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    back = beta >= 89.4 ? 0 : ov / tan(max(40.1, beta));          // the page's 1.56 rad and 0.7 rad
    lead = max(0.8, ov / tan(max(14.3, alpha)), back + 0.8);       // and its 0.25 rad
    x_wall = l + c + 1;                                            // window wall's inner face
    x_head = x_wall + wall + c;                                    // beta face, at rest
    theta_max = min(0.22, (ov + release_margin) / max(12, x_head)) * 180 / PI;   // deg
    clamp = function(x) max(0, min(1, x));
    theta = theta_max * clamp(POSE / lift_end);
    pull = travel * clamp((POSE - lift_end) / (1 - lift_end));
    tip_x = x_head + back;
    z_bot = tip_x * sin(theta) - ov * cos(theta);
    remain = -c - z_bot;
    radius = sqrt(tip_x * tip_x + ov * ov);
    overlap_at = lift_end * max(0, atan2(ov, tip_x) - asin(c / radius)) / theta_max;
    click_at = 0;
    false_click = click_at > overlap_at || ov - c < min_overlap;
    win_y = w / 2 + c;
    win_h = t + (x_head + lead) * sin(theta_max) + headroom;
    z0 = -door_h - c - wall;                                       // housing underside
    h = house_top - z0;
    x0 = -door_l - wall;                                           // housing's open -X end
    lh = x_wall + wall - x0;
    assert(POSE >= 0 && POSE <= 1);
    assert(win_h < house_top, "window runs out of the housing top");
    assert(house_w / 2 - wall - win_y >= 1.2, "a window jamb is under three 0.4 mm lines");
    assert(door_w / 2 + c <= house_w / 2 - wall, "door wider than the housing");

    module housing() union() {
        for (y = [-house_w / 2, house_w / 2 - wall]) translate([x0, y, z0]) cube([lh, wall, h]);
        translate([x0, -house_w / 2, z0]) cube([lh, house_w, wall]);                       // floor
        for (y = [-house_w / 2 + wall, win_y]) translate([x_wall, y, z0])                  // window jambs
            cube([wall, house_w / 2 - wall - win_y, h]);
        translate([x_wall, -win_y, win_h]) cube([wall, 2 * win_y, z0 + h - win_h]);        // window head
        translate([x_wall, -win_y, z0 + wall]) cube([wall, 2 * win_y, -c - (z0 + wall)]);  // keeper sill
    }
    // Both door solids are XZ sections extruded in y. A polygon passes through single precision and a cube
    // does not, so a cube door under a polygon tab left their shared top 3e-9 mm apart: not watertight.
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    module door() translate([-pull, 0, 0]) union() {
        xz(door_w) polygon([[-door_l, -door_h], [0, -door_h], [0, t], [-door_l, t]]);
        // Tab, head and hook as one section, so the ramp ends on the head's end face, not in a knife edge.
        rotate([0, -theta, 0]) xz(w)
            polygon([[0, 0], [x_head, 0], [x_head + back, -ov], [x_head + lead, 0], [x_head + lead, t], [0, t]]);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "door" || PART == "all") door();

    // Analytic volumes at rest, by hand: the housing's boxes without their overlaps, the door's three solids.
    v_housing = 2 * lh * wall * h + lh * (house_w - 2 * wall) * wall
        + 2 * wall * (house_w / 2 - wall - win_y) * (h - wall)
        + wall * 2 * win_y * (z0 + h - win_h) + wall * 2 * win_y * (-c - (z0 + wall));
    v_door = door_l * door_w * (door_h + t) + (x_head + lead) * w * t + 0.5 * lead * ov * w;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"door\"],\"bear\":[[\"housing\",\"door\"]],",
        "\"moves\":[\"door\"],\"stays\":[\"housing\"],\"print\":{\"housing\":\"-x\",\"door\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"housing\":", v_housing, ",\"door\":", v_door, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " door_floor_gap=", -door_h - z0 - wall,
        " lead=", lead, " back=", back, " x_wall=", x_wall, " x_head=", x_head, " theta_max_deg=", theta_max,
        " theta_deg=", theta, " pull=", pull, " remain=", remain, " seated_overlap=", ov - c,
        " overlap_at=", overlap_at, " click_at=", click_at, " false_click=", false_click ? 1 : 0,
        " window=", 2 * win_y, "x", win_h + c, " fit_verified=0 force_modelled=0"));
}
cantilever_snap(EMIT=true);
