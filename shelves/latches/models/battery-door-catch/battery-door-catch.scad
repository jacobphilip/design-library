// L1-11 battery-door catch (TV remote / controller pack door), coupon interpretation. mm. 2026-10-18.
// Two printed parts, nothing bought: TRAY (cavity, side rails, end lip, keeper rib, open +X mouth) and DOOR
// (cover with a U-slot, the integral cantilever tab and its hook). Geometry and defaults are web/model.js's.
// Load: the door pulled +X puts the hook's vertical +X shoulder on the rib's -X face; the rails and lip hold
// it down. POSE is the page's Stroke: 0..LIFT_END lifts the tab to ANGLE (a chord about the root's lower
// edge, not a curved beam), then the door slides +X by TRAVEL out of the open mouth.
// No library: cube() and polygon() only, so it evaluates in milliseconds.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's default); switch it to
// slop_measured("PETG", 0.4, "flat") once the slop coupon is read (coupons/slop/README.md). Snap force unknown.
// DEPARTURES from the page, both for printing: (1) LIP is 2, not 4 — printed cavity-up, the lip is a ceiling
// held only at the end wall and the print gate allows 2 mm of that; (2) the thumb ramp stands on the door's
// outer face, which is the face on the bed, so it is off by default (RAMP=true draws it, and needs support).
// Lift the tab with a fingernail in the 5 mm of slot past its tip.
// Printing (PETG): tray cavity-up (+z); the 1.5 mm rails are ledges inside the 2 mm limit, so no support and
// no chamfer (a chamfer under a rail would cut into the door). Door outer face on the bed (-z): the hook then
// points up, the beam lies in the bed plane with its layers along its length. Watch peel at the tab root.
CLR = 0.20;        // mm clearance per face: rails, lip, slot, door underside datum (UNVERIFIED)
L = 16;            // mm cantilever beam length, root to hook face
T = 2.4;           // mm door and beam thickness
W_TAB = 8;         // mm beam width
OV = 1.6;          // mm hook overlap below the door underside
ALPHA = 32;        // deg hook lead-in, from the door plane
ANGLE = 18;        // deg tab lift at the end of the lift phase (chord at the root)
DOOR_L = 24;       // mm door from the lip to the tab root (page 22 with LIP 4: the tab stays where the page has it)
DOOR_W = 22;       // mm door width
WALL = 2.4;        // mm tray walls and the door's end bar
FLOOR = 2;         // mm tray floor
CAVITY = 4;        // mm battery cavity under the door, less CLR
TRAY_L = 52;       // mm tray length; the +X end is the open mouth
LIP = 2;           // mm end lip reach over the door (the page draws 4; see DEPARTURES)
RAIL = 1.5;        // mm rail reach over each door edge
RIB_T = 1.8;       // mm keeper rib thickness along x
RIB_H = 3.2;       // mm keeper rib height above the floor
RAMP = false;      // true: the page's thumb ramp on the tab's outer face (not printable outer-face-down)
RAMP_H = 3.2;      // mm thumb ramp height
RAMP_L = 4;        // mm thumb ramp length
TRAVEL = 54;       // mm door slide at POSE=1
LIFT_END = 0.55;   // the fraction of the stroke spent lifting the tab
MIN_OV = 0.3;      // mm seated overlap below which the catch is a false click
PART = "all";      // tray | door | all | none
POSE = 0;          // 0 seated -> LIFT_END tab lifted -> 1 door slid out TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module battery_door_catch(clr=CLR, l=L, t=T, w_tab=W_TAB, ov=OV, alpha=ALPHA, angle=ANGLE, door_l=DOOR_L,
        door_w=DOOR_W, wall=WALL, floor_t=FLOOR, cavity=CAVITY, tray_l=TRAY_L, lip=LIP, rail=RAIL,
        rib_t=RIB_T, rib_h=RIB_H, ramp=RAMP, ramp_h=RAMP_H, ramp_l=RAMP_L, travel=TRAVEL,
        lift_end=LIFT_END, min_ov=MIN_OV, PART=PART, POSE=POSE, EMIT=false) {
    // derive(), as the page has it
    x_start = wall + clr;  x_root = wall + lip + door_l;  x_head = x_root + l;
    radius = sqrt(l*l + ov*ov);  x_gap = clr + radius - l;  x_rib = x_head + x_gap;   // tip sweeps forward first
    z_door = floor_t + cavity + clr;  rib_top = floor_t + rib_h;
    lead = ov / tan(alpha);
    theta = angle * min(1, max(0, POSE / lift_end));
    tip_z = z_door + l*sin(theta) - ov*cos(theta);
    clear_z = tip_z - rib_top;  seated_ov = rib_top - (z_door - ov);
    at_ov = function(o) lift_end * (atan2(ov, l) + asin(min(1, max(-1, (rib_top - z_door - o) / radius)))) / angle;
    overlap_at = at_ov(0);  adequate_at = at_ov(min_ov);  click_at = 0;
    can_slide = z_door + l*sin(angle) - ov*cos(angle) >= rib_top + clr;
    pull = can_slide ? travel * min(1, max(0, (POSE - lift_end) / (1 - lift_end))) : 0;
    W = door_w + 2*(wall + clr);  rail_z = z_door + t + clr;  slot_y = w_tab/2 + clr;  door_end = tray_l - clr;
    H = rail_z + wall;
    assert(POSE >= 0 && POSE <= 1);
    assert(seated_ov >= min_ov, "seated overlap under MIN_OV: a false click");
    assert(can_slide, "at full lift the hook does not clear the rib");
    assert(0.5*tan(angle) < 0.2 && t > 0.6, "the root wedge would show below the door at full lift");
    assert(x_rib + rib_t + clr <= door_end - wall, "the rib does not fit inside the door's end bar");
    assert(lip > clr && lip <= 2, "LIP over 2 mm is a ledge the print gate fails (cavity-up)");
    assert(rail > clr && rail <= 2, "RAIL over 2 mm is a ledge the print gate fails (cavity-up)");

    module xz(pts, y0, w) translate([0, y0 + w, 0]) rotate([90, 0, 0]) linear_extrude(w) polygon(pts);
    module tray() union() {
        cube([tray_l, W, floor_t]);                                          // floor, y from 0
        for (y = [0, W - wall]) translate([0, y, 0]) cube([tray_l, wall, H]);  // side walls
        cube([wall, W, H]);                                                  // closed -X end
        translate([wall, wall, rail_z]) cube([lip, W - 2*wall, wall]);       // end lip
        for (y = [wall, W - wall - rail]) translate([wall, y, rail_z]) cube([tray_l - wall, rail, wall]);
        translate([x_rib, W/2 - w_tab/2, floor_t]) cube([rib_t, w_tab, rib_h]);  // keeper rib
    }
    module door() translate([pull, 0, 0]) union() {
        // The cover, its end bar and (seated) the beam as one plan outline with the U-slot's gaps cut out.
        // Seated, the hook and ramp are prisms sunk half a thickness into the beam: a beam laid on the cover's
        // own top and bottom planes as a separate solid exports non-manifold (TUF, 2026-10-18), one outline doesn't.
        translate([0, 0, z_door]) linear_extrude(t) difference() {
            translate([x_start, -door_w/2]) square([door_end - x_start, door_w]);
            difference() {
                translate([x_root, -slot_y]) square([door_end - wall - x_root, 2*slot_y]);
                if (theta == 0) translate([x_root - 0.1, -w_tab/2]) square([l + 0.1, w_tab]);
            }
        }
        if (theta == 0) {
            xz([[x_head - lead, z_door], [x_head, z_door - ov], [x_head, z_door + t/2], [x_head - lead, z_door + t/2]],
               -w_tab/2, w_tab);
            if (ramp) xz([[x_head - ramp_l, z_door + t/2], [x_head, z_door + t/2], [x_head, z_door + t],
                          [x_head - ramp_l, z_door + t + ramp_h]], -w_tab/2, w_tab);
        } else {
            // Lifted: beam, hook (and ramp) as one side profile turned about the root's lower edge. The profile
            // runs 0.5 mm back into the cover as a wedge whose low corner (0.2 up) stays inside it at every lift.
            prof = concat([[x_root, z_door], [x_head - lead, z_door], [x_head, z_door - ov], [x_head, z_door + t]],
                          ramp ? [[x_head - ramp_l, z_door + t + ramp_h], [x_head - ramp_l, z_door + t]] : [],
                          [[x_root, z_door + t], [x_root - 0.5, z_door + t - 0.2], [x_root - 0.5, z_door + 0.2]]);
            translate([x_root, 0, z_door]) rotate([0, -theta, 0]) translate([-x_root, 0, -z_door]) xz(prof, -w_tab/2, w_tab);
        }
    }
    // the tray is built from y=0; centre it on the door's y=0
    if (PART == "tray" || PART == "all") translate([0, -W/2, 0]) tray();
    if (PART == "door" || PART == "all") door();

    // Analytic volumes at rest, by hand: boxes, less the rail/lip overlap; the hook is a triangle prism.
    v_tray = tray_l*W*floor_t + 2*tray_l*wall*(H - floor_t) + wall*(W - 2*wall)*(H - floor_t)
           + 2*(tray_l - wall)*rail*wall + lip*(W - 2*wall - 2*rail)*wall + rib_t*w_tab*rib_h;
    v_door = (door_end - x_start)*door_w*t - (door_end - wall - x_root)*2*slot_y*t
           + l*w_tab*t + 0.5*lead*ov*w_tab + (ramp ? 0.5*ramp_l*ramp_h*w_tab : 0);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tray\",\"door\"],\"bear\":[[\"tray\",\"door\"]],",
        "\"moves\":[\"door\"],\"stays\":[\"tray\"],\"print\":{\"tray\":\"+z\",\"door\":\"-z\"},\"bought\":[],",
        "\"clr\":", clr, ",\"analytic\":{\"tray\":", v_tray, ",\"door\":", v_door, "}}"));
    if (EMIT) echo("DERIVED", str("clr=", clr, " seated_overlap=", seated_ov, " overlap_at=", overlap_at,
        " adequate_at=", adequate_at, " click_at=", click_at, " false_click=", (seated_ov < min_ov || click_at > adequate_at) ? 1 : 0,
        " shoulder_gap=", x_gap, " lead=", lead, " theta=", theta, " clear_z=", clear_z, " can_slide=", can_slide ? 1 : 0,
        " pull=", pull, " tip_gap_to_end_bar=", door_end - wall - x_head, " lip=", lip, " ramp=", ramp ? 1 : 0,
        " fit_verified=0 force_measured=0"));
}
battery_door_catch(EMIT=true);
