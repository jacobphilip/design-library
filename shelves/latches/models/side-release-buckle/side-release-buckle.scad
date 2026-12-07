// L2-04 / L2-11 / L4-01 side-release buckle (ITW Nexus / Duraflex type): two U-arms snap out through side windows. mm.
// Load: the male strap pulls -X; each shoulder's square rear face bears on its window's mouth-side land (+X face).
// Geometry and defaults are web/model.js (2026-10). Arms turn about their roots as a CHORD, as the page draws them.
// Departures, all chosen: the roof is closed (the page's cutaways are explanatory); guide and shoulders run the full
// height H (the page's 0.5-1 mm lips would start in mid-air); the window's far end is splayed 1.15:1 in plan and the
// female strap slot ends in a 90-degree V (both carry no load; a flat one is a ceiling with open ends on this build).
// Female strap tab is the male's width and REAR_V longer than the page. Webbing 25 mm (slot 27.6) is my reading.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (arm vs side wall, shoulder vs land, floor and roof gaps).
// Squeeze force, root strain and the click are not modelled; the page says force is unknown too.
// Print (PETG): male flat on its broad face (+z), a pure extrusion. Female mouth down (+x): every wall is vertical,
// the end wall is an 8.4 mm bridge. Floor-down would hang the roof 21 mm off the open mouth (Gate 7 ledge).
// Watch: on the female the strap tension crosses the layer lines; print hot and slow, and test it to failure.
// Watch the male's arm roots for elephant foot and the shoulder corners for stringing.
// POSE 0..SQUEEZE_END squeezes both arms ANGLE inward; SQUEEZE_END..1 withdraws the male -X by TRAVEL.
ARM_L = 24;          // mm U-arm reach, root to tip
ARM_T = 2.4;         // mm U-arm beam thickness
H = 8;               // mm male thickness (z)
U_OUT = 7;           // mm U-arm width, inner beam to outer face
Y_ROOT = 14;         // mm arm root from the centre line
OUTER_L = 16;        // mm outer (shoulder) beam length
SH_L = 8;            // mm shoulder length along x
SH_OUT = 4.2;        // mm shoulder projection past the arm
NOSE = 4;            // mm lead-in ramp run along x
TIP_LAND = 2;        // mm arm tip past the ramp
WALL = 2.6;          // mm shell wall, floor, roof and strap bars
ANGLE = 22;          // deg full squeeze, the chord of the arm's bend
TRAVEL = 38;         // mm male withdrawal at POSE 1
PRONG_W = 3.5;       // mm centre guide width
PRONG_EXTRA = 6;     // mm guide past the arm tip
BASE = 12;           // mm strap frame length (x)
MOUTH = 8;           // mm female mouth from the male frame face
REAR_V = 4.5;        // mm depth of the female strap slot's V end (90 deg needs >= H/2)
SPLAY = 1.15;        // window far-end splay, x per y (>= 1 keeps it within 45 deg)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
RELEASE_MARGIN = 0.6; // mm shoulder clearance needed at full squeeze before withdrawal
HOLD_MIN = 0.3;      // mm seated overlap below which the catch is a false click
SQUEEZE_END = 0.65;  // POSE where the squeeze ends and the withdrawal starts
PART = "all";        // female | male | all | none
POSE = 0;            // 0 latched, SQUEEZE_END arms clear, 1 male withdrawn TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module side_release_buckle(arm_l=ARM_L, arm_t=ARM_T, h=H, u_out=U_OUT, y_root=Y_ROOT, outer_l=OUTER_L, sh_l=SH_L,
        sh_out=SH_OUT, nose=NOSE, tip_land=TIP_LAND, wall=WALL, angle=ANGLE, travel=TRAVEL, prong_w=PRONG_W,
        prong_extra=PRONG_EXTRA, base=BASE, mouth=MOUTH, rear_v=REAR_V, splay=SPLAY, clr=CLR,
        release_margin=RELEASE_MARGIN, hold_min=HOLD_MIN, squeeze_end=SQUEEZE_END,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    sh_x = arm_l - tip_land - sh_l;                    // shoulder's square rear face, arm frame
    b = u_out + sh_out;                                 // shoulder's outer face, arm frame
    y_inner = y_root + u_out + c;                       // side wall inner face
    y_outer = y_inner + wall;
    x_win0 = sh_x - c;                                  // the bearing land
    x_win1 = arm_l + u_out + c;                         // window far end, inner face
    x_end = max(x_win1 + wall, arm_l + prong_extra + c);   // end wall inner face
    base_y = y_root + arm_t;                            // strap frame half-width, both halves
    x_s = x_end + base;                                 // female strap slot's far end at z 0 and h
    // Overlap of the shoulder's rear outer corner, which clears last, at arm angle t (deg).
    overlap = function(t) y_root + b * cos(t) - sh_x * sin(t) - y_inner;
    threshold = function(amount) acos(max(-1, min(1, (u_out + c + amount) / norm([sh_x, b])))) - atan2(sh_x, b);
    overlap_at = squeeze_end * threshold(0) / angle;
    hold_at = squeeze_end * threshold(hold_min) / angle;
    click_at = 0;
    margin = -overlap(angle);
    can_release = margin >= release_margin;
    theta = angle * clamp(POSE / squeeze_end);
    pull = can_release ? travel * clamp((POSE - squeeze_end) / (1 - squeeze_end)) : 0;
    remain = overlap(theta);
    centre_gap = y_root - arm_l * sin(angle) - prong_w / 2;
    proud = sh_out - c - wall;
    assert(POSE >= 0 && POSE <= 1);
    assert(can_release, "full squeeze does not clear the shoulders by RELEASE_MARGIN");
    assert(overlap(0) >= hold_min, "seated overlap under HOLD_MIN: a false click");
    assert(centre_gap >= c, "squeezed arm tips reach the centre guide");
    assert(rear_v >= h / 2 && splay >= 1, "a strap slot or window end would be a ceiling on the +x build");

    module female() difference() {
        union() {
            translate([mouth, -y_outer, -c - wall]) cube([x_end + wall - mouth, 2 * y_outer, h + 2 * c + 2 * wall]);
            translate([x_end, -base_y, 0]) cube([x_s + rear_v + wall - x_end, 2 * base_y, h]);   // strap tab
        }
        translate([mouth - 1, -y_inner, -c]) cube([x_end - mouth + 1, 2 * y_inner, h + 2 * c]);   // cavity
        // Side windows: square on the bearing land, splayed at the far end so nothing faces down on the build.
        for (m = [0, 1]) mirror([0, m, 0]) translate([0, 0, -c]) linear_extrude(h + 2 * c)
            polygon([[x_win0, y_inner - 1], [x_win1 + splay, y_inner - 1],
                [x_win1 - splay * (wall + 1), y_outer + 1], [x_win0, y_outer + 1]]);
        // Strap slot through z, its far end a V in XZ (a teardrop on the +x build). Its near end starts EPS inside
        // the end wall, so the cutter's face never lies on the wall's outer face (that left the part not watertight).
        k = rear_v / (h / 2);
        translate([0, base_y - wall, 0]) rotate([90, 0, 0]) linear_extrude(2 * (base_y - wall))
            polygon([[x_end + wall - 0.01, -1], [x_s - k, -1], [x_s + rear_v, h / 2], [x_s - k, h + 1],
                [x_end + wall - 0.01, h + 1]]);
    }
    // Arm frame: x along the arm from its root, y outward from the root line; the page's profiles().
    module arm2d() union() {
        polygon([[-arm_t, 0], [arm_l, 0], [arm_l, u_out], [arm_l - outer_l, u_out], [arm_l - outer_l, u_out - arm_t],
            [arm_l - arm_t, u_out - arm_t], [arm_l - arm_t, arm_t], [-arm_t, arm_t]]);
        polygon([[sh_x, u_out - 0.5], [sh_x + sh_l, u_out - 0.5], [sh_x + sh_l, u_out],
            [sh_x + sh_l - nose, u_out + sh_out], [sh_x, u_out + sh_out]]);
    }
    module male() translate([-pull, 0, 0]) linear_extrude(h) union() {
        difference() {
            translate([-base, -base_y]) square([base, 2 * base_y]);
            translate([-base + wall, -base_y + wall]) square([base - 2 * wall, 2 * (base_y - wall)]);
        }
        translate([-wall, -prong_w / 2]) square([arm_l + prong_extra + wall, prong_w]);   // centre guide
        for (m = [0, 1]) mirror([0, m]) translate([0, y_root]) rotate(-theta) arm2d();
    }
    if (PART == "female" || PART == "all") female();
    if (PART == "male" || PART == "all") male();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"female\",\"male\"],\"bear\":[[\"female\",\"male\"]],",
        "\"moves\":[\"male\"],\"stays\":[\"female\"],\"print\":{\"female\":\"+x\",\"male\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " seated_overlap=", overlap(0), " remain=", remain,
        " theta_deg=", theta, " pull=", pull, " full_squeeze_clear=", margin, " can_release=", can_release ? 1 : 0,
        " overlap_at=", overlap_at, " hold_at=", hold_at, " click_at=", click_at,
        " false_click=", click_at >= hold_at ? 1 : 0, " centre_gap=", centre_gap, " proud=", proud,
        " land_x=", x_win0, " window=", x_win1 - x_win0, "x", h + 2 * c, " end_wall_x=", x_end,
        " strap_slot=", x_s - x_end - wall, "x", 2 * (base_y - wall), " female_len=", x_s + rear_v + wall - mouth,
        " width=", 2 * y_outer, " fit_verified=0 force_modelled=0"));
}
side_release_buckle(EMIT=true);
