// L3-06 quarter-turn stud (Dzus / Camloc) on a formed-wire receptacle spring, bent to drawing. mm. 2026-10-20.
// Two prints: frame (floor, side and back walls, panel with the stud bore, two knee keepers) and stud (slotted
// head, collar, two legs, two spiral cam lobes); the wire spring is bent, not printed. Load: the stud pulls +Z.
// Head -> collar -> legs -> lobe tops -> wire centre span -> wire knees -> keeper undersides -> side walls; the
// head's underside bears on the panel top the other way. Every link CLR apart. From web/model.js's P, derive(),
// wirePts() (2026-10-20); no library. The wire bends (rigid chords, as the page): export it --deform wire keyframes.
// CHOSEN here, not on the page: knee keepers hold the wire down (the page's feet only sit on the floor, so the
// wire would lift off it); knees stay put and only the centre span rises; the stud is one body (shaft r=CAM_OUTER,
// two quadrant legs, lobes inset 0.1 mm), so the collar locates in the bore at CLR; HEAD_R 11.9 (page 13), a
// 1.9 mm print ledge; front left open so the wire slides in. Wire is held in y only by friction: UNVERIFIED.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. The wire is a CUSTOM form, bent to this drawing from 2.4 mm
// spring steel (music wire, ASTM A228); no catalogue Dzus or Camloc receptacle spring is sized to it.
// Assembly: slide the wire in from the open front under the keepers; drop the stud through the bore turned 90 deg
// (POSE 1), lobes either side of the wire; press, turn back over the crest until it clicks into the pocket.
// Print (PETG): frame on its back wall (-y), the bore a teardrop that runs out the front; stud cam end down (+z),
// its slot roofs are 46 deg tents to their ridge. Force and spring rate are not modelled: check the wire's first.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm the bought wire is drawn under nominal radius
PANEL_W = 46;        // mm frame width (x)
PANEL_D = 28;        // mm frame depth (y)
PANEL_Z = 20;        // mm panel underside above the frame bottom
PANEL_T = 3;         // mm panel thickness
WALL = 3;            // mm side and back wall thickness
BASE = 3;            // mm floor thickness
HEAD_R = 11.9;       // mm head radius, CHOSEN (page 13)
HEAD_T = 4;          // mm head thickness
SLOT_W = 2;          // mm screwdriver slot width
SLOT_D = 2;          // mm screwdriver slot depth
CAM_INNER = 6;       // mm lobe inner radius
CAM_OUTER = 10;      // mm lobe and collar outer radius
CAM_BASE = 5;        // mm lobe bottom (stud bottom) above the frame bottom
CAM_LOW = 8;         // mm lobe top at the start and in the pocket
CAM_PEAK = 11;       // mm lobe top at the crest
CAM_START = -70;     // deg lobe start (stud frame)
CAM_END = 20;        // deg lobe end, buried in the leg
CREST = -25;         // deg crest angle
POCKET = -10;        // deg pocket start
CAM_STEP = 2.5;      // deg lobe facet step (divides every breakpoint)
TENT = 46;           // deg slot roof slope from horizontal, self-supporting
WIRE_R = 1.2;        // mm wire radius (2.4 mm wire), page value
WIRE_HALF = 11;      // mm half-length of the wire's straight centre span
WIRE_KNEE = 15;      // mm knee x
WIRE_FOOT_Z = 5.6;   // mm foot bend height
WIRE_RISE = 4;       // mm knee above the resting centre span
KEEP_IN = 13;        // mm keeper inner edge x, CHOSEN
TURN = 90;           // deg quarter turn
LIFT = 9;            // mm stud lift after release
LIFT_AT = 0.98;      // POSE where the lift starts
PART = "all";        // frame | stud | wire | all | none
POSE = 0;            // 0 locked (wire in the pocket), 1 turned 90 deg and lifted clear
$fn = 144;

function dz_clamp(x) = max(0, min(1, x));

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dzus_quarter_turn(clr=CLR, draw_clr=DRAW_CLR, panel_w=PANEL_W, panel_d=PANEL_D, panel_z=PANEL_Z,
        panel_t=PANEL_T, wall=WALL, base=BASE, head_r=HEAD_R, head_t=HEAD_T, slot_w=SLOT_W, slot_d=SLOT_D,
        cam_inner=CAM_INNER, cam_outer=CAM_OUTER, cam_base=CAM_BASE, cam_low=CAM_LOW, cam_peak=CAM_PEAK,
        cam_start=CAM_START, cam_end=CAM_END, crest=CREST, pocket=POCKET, cam_step=CAM_STEP, tent=TENT,
        wire_r=WIRE_R, wire_half=WIRE_HALF, wire_knee=WIRE_KNEE, wire_foot_z=WIRE_FOOT_Z, wire_rise=WIRE_RISE,
        keep_in=KEEP_IN, turn=TURN, lift=LIFT, lift_at=LIFT_AT, PART=PART, POSE=POSE, EMIT=false, FACETS=144) {
    $fn = FACETS;
    c = max(0.05, clr);
    k = tan(tent);
    g = wire_r + c;                                    // leg faces stand this far off any wire line
    function cam_h(q) = q < crest
        ? cam_low + (cam_peak - cam_low) * dz_clamp((q - cam_start) / (crest - cam_start))
        : cam_low + (cam_peak - cam_low) * dz_clamp((pocket - q) / (pocket - crest));
    free_z = cam_low + wire_r + c;                     // wire centre span, unloaded and in the pocket
    // Wire centre height with the wire at stud angle phi: CLR over the highest lobe point under it.
    // The inner radius gives the widest footprint and the highest wire underside, so it bounds every radius.
    function wire_z(phi) = max(concat([free_z], [for (q = [cam_start : 0.25 : cam_end])
        let(d = cam_inner * sin(q - phi)) if (abs(d) < wire_r) cam_h(q) + sqrt(wire_r * wire_r - d * d) + c]));
    th = turn * POSE;                                  // deg the stud has turned
    rise = lift * dz_clamp((POSE - lift_at) / (1 - lift_at));
    wz = wire_z(-th);
    z_top = panel_z + panel_t;                         // panel top
    z_head = z_top + c;                                // head underside
    z_w = cam_peak + 2 * wire_r + 2 * c;               // slot roof springs from here: CLR over the wire's top
    x_foot = panel_w / 2 - wall - wire_r - c;
    z_end = base + c + wire_r;
    z_knee = free_z + wire_rise;
    z_keep = z_knee + wire_r + c;                      // keeper underside
    r_bore = cam_outer + c;
    half = asin(wire_r / cam_inner);
    overlap_at = (-cam_start + half) / turn;
    crest_at = -crest / turn;
    grid = [for (i = [0 : 100]) i / 100];
    zs = [for (s = grid) wire_z(-turn * s)];
    risen = [for (i = [0 : 100]) if (zs[i] > free_z + 1e-6) grid[i]];
    rise_from = risen[0] - 0.01;
    rise_to = risen[len(risen) - 1] + 0.01;
    pocket_at = max([for (i = [0 : 100]) if (grid[i] < crest_at && zs[i] <= free_z + 1e-6) grid[i]]);
    assert(POSE >= 0 && POSE <= 1);
    assert(z_keep < panel_z, "keeper underside above the panel");
    assert(z_w + k * ((cam_outer + 0.5) / sqrt(2) + g) < z_head, "slot roof runs into the head");
    assert(head_r - cam_outer <= 2, "head ledge over 2 mm");
    assert(keep_in > cam_outer + 1 && keep_in < wire_knee - wire_r, "keeper misses the knee or the stud");
    assert(cam_base > base + 1, "stud bottom near the floor");

    module frame() difference() {
        union() {
            translate([-panel_w / 2, -panel_d / 2, 0]) cube([panel_w, panel_d, base]);
            translate([-panel_w / 2, -panel_d / 2, panel_z]) cube([panel_w, panel_d, panel_t]);
            translate([-panel_w / 2, panel_d / 2 - wall, 0]) cube([panel_w, wall, z_top]);
            for (sx = [-1, 1]) translate([sx > 0 ? panel_w / 2 - wall : -panel_w / 2, -panel_d / 2, 0])
                cube([wall, panel_d, z_top]);
            for (sx = [-1, 1]) scale([sx, 1, 1])
                translate([keep_in, -panel_d / 2, z_keep]) cube([panel_w / 2 - wall + 1 - keep_in, panel_d - wall + 1, panel_z + 1 - z_keep]);
        }
        // Teardrop bore, its point toward -y (up as printed), run out through the front face.
        translate([0, 0, panel_z - 1]) linear_extrude(panel_t + 2)
            hull() { circle(r=r_bore); translate([0, -panel_d / 2 - 1]) square([0.02, 0.02], center=true); }
    }
    pts = [for (i = [0 : round((cam_end - cam_start) / cam_step)]) let(a = cam_start + i * cam_step, h = cam_h(a),
        ro = cam_outer - 0.1) each [[cam_inner * cos(a), cam_inner * sin(a), cam_base], [ro * cos(a), ro * sin(a), cam_base],
        [ro * cos(a), ro * sin(a), h], [cam_inner * cos(a), cam_inner * sin(a), h]]];
    n = len(pts) / 4;
    module lobe() polyhedron(pts, concat(
        [for (i = [0 : n - 2], j = [0 : 3]) [4 * i + (j + 1) % 4, 4 * (i + 1) + (j + 1) % 4, 4 * (i + 1) + j, 4 * i + j]],
        [[3, 2, 1, 0], [4 * (n - 1), 4 * (n - 1) + 1, 4 * (n - 1) + 2, 4 * (n - 1) + 3]]));   // clockwise seen from outside
    // The wire's slot through the stud, one quadrant: a tent roof rising at TENT from the two leg faces.
    L = 12;
    module slot_void() intersection() {
        hull() {
            for (p = [[-g, g], [L - g, g], [-g, g - L], [L - g, g - L]]) translate([p[0], p[1], cam_base - 1]) cube(0.01);
            for (p = [[-g, g, z_w], [L - g, g, z_w], [-g, g - L, z_w], [L - g, g - L, z_w + k * L]])
                translate(p) cube(0.01);
        }
        translate([0, 0, cam_base - 2]) cylinder(r=cam_outer + 0.5, h=z_head - 0.05 - (cam_base - 2));   // above the ridge: no flat cap
    }
    module stud() translate([0, 0, rise]) rotate([0, 0, th]) difference() {
        union() {
            difference() {
                translate([0, 0, cam_base]) cylinder(r=cam_outer, h=z_head - cam_base + 0.01);
                for (a = [0, 180]) rotate([0, 0, a]) slot_void();
            }
            for (a = [0, 180]) rotate([0, 0, a]) lobe();
            translate([0, 0, z_head]) cylinder(r=head_r, h=head_t);
        }
        translate([-head_r - 1, -slot_w / 2, z_head + head_t - slot_d]) cube([2 * head_r + 2, slot_w, slot_d + 1]);
    }
    rw = wire_r - draw_clr;
    wpts = [[-x_foot, z_end], [-x_foot, wire_foot_z], [-wire_knee, z_knee], [-wire_half, wz],
            [wire_half, wz], [wire_knee, z_knee], [x_foot, wire_foot_z], [x_foot, z_end]];
    module wire() for (i = [1 : len(wpts) - 1]) hull() for (p = [wpts[i - 1], wpts[i]])
        translate([p[0], 0, p[1]]) sphere(r=rw, $fn=24);
    if (PART == "frame" || PART == "all") frame();
    if (PART == "stud" || PART == "all") stud();
    if (PART == "wire" || PART == "all") wire();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"frame\",\"stud\",\"wire\"],",
        "\"bear\":[[\"frame\",\"stud\"],[\"stud\",\"wire\"],[\"wire\",\"frame\"]],",
        "\"moves\":[\"stud\",\"wire\"],\"stays\":[\"frame\",\"wire\"],",
        "\"motion_windows\":{\"wire_moves\":[", rise_from, ",", rise_to, "],\"wire_stays\":[[0,", rise_from,
        "],[", rise_to, ",1]]},",
        "\"print\":{\"frame\":\"-y\",\"stud\":\"+z\"},\"bought\":[\"wire\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " turn_deg=", th, " lift=", rise, " wire_centre_z=", wz,
        " wire_rise=", wz - free_z, " max_wire_rise=", cam_peak - cam_low, " overlap_at=", overlap_at,
        " click_at=", crest_at, " pocket_at=", pocket_at, " false_click=", crest_at >= overlap_at ? 1 : 0,
        " bore=", 2 * r_bore, " collar=", 2 * cam_outer, " head_land=", head_r - r_bore, " slot_gap=", 2 * g,
        " roof_spring_z=", z_w, " keeper_z=", z_keep, " knee_z=", z_knee, " wire_d_drawn=", 2 * rw,
        " wire_moves=", rise_from, "-", rise_to, " fit_verified=0 force_modelled=0"));
}
dzus_quarter_turn(EMIT=true, FACETS=$fn);
