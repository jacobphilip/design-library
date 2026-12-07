// F4-12 boss printed standing vs lying — SOLID-SPEC. mm. 2026-10-19. One boss, printed twice: bore +Z and bore +X.
// Load: T along each bore; the screw head bears on the boss's top (seat) face, the thread it cuts bears on the
// annulus. Standing, the hoop splits along a road; lying, the hoop crosses layers (peel) and the bore bridges its roof.
// Boss, bore, floor and spacing are web/model.js's (Ø16 x 14, Ø4.5 bore, 3 floor, 28 apart). Wraps BOSL2:
// screw_info() for the ISO 4762 head, teardrop2d() for the optional teardrop bore. No threads drawn.
// CHOSEN here, not on the page: the screw, ISO 4762 M5 cutting its own thread in the Ø4.5 bore (0.25 mm radial
// engagement), at the longest stock length that clears the floor (M5x10); and FLAT, the same 2.4 mm flat on both
// bosses, so the lying one sits on a face, not a line (2.34 = r(1-cos45) leaves its underside within 45°).
// The screw is drawn at its bore envelope (Ø bore - 2 CLR) and its head on the seat; the cut thread is not drawn.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Strength, sag and cycle counts are unknown; no torque wrench.
// 5 mm bridge warning is the page's shop coupon threshold, not a published limit. TEARDROP=true removes the roof
// bridge from the lying bore, and with it the readout: leave it false for the comparison.
// Print (PETG, 0.4 preferred for the roof): both +z as modelled, no supports. Standing: floor down, bore up. Lying: on its
// flat, bore along x. Gauge both bores with a Ø4.5 pin before driving; lying roof sag is the readout.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M5";         // ISO thread of the ISO 4762 screw each boss takes (CHOSEN)
BORE_D = 4.5;        // mm bore, and the lying copy's bridge span
BOSS_R = 8;          // mm boss outside radius
BOSS_H = 14;         // mm boss height, floor to seat
FLOOR_T = 3;         // mm solid blind floor
FLAT = 2.4;          // mm cut off one side of both bosses, the lying copy's bed face (CHOSEN)
SPACING = 28;        // mm standing boss's axis, -x of the lying boss's floor
CLR = 0.20;          // mm screw envelope to bore per face, and tip to floor, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
BRIDGE_LIMIT = 5;    // mm the page's shop bridge-span threshold (not a published limit)
TEARDROP = false;    // true: the lying bore is a 45° teardrop, no roof bridge
NOZZLE = 0.4;        // mm nozzle for the wall counts (0.6 also bridges Ø4.5 but sags more)
PART = "all";        // standing | lying | standing_screw | lying_screw | all | none
POSE = 0;            // 0 both screws seated; 1 both withdrawn along their own bores, clear of the boss
$fn = 64;

module boss_standing_vs_lying(size=SIZE, bore_d=BORE_D, boss_r=BOSS_R, boss_h=BOSS_H, floor_t=FLOOR_T, flat=FLAT,
        spacing=SPACING, clr=CLR, draw_clr=DRAW_CLR, bridge_limit=BRIDGE_LIMIT, teardrop=TEARDROP, nozzle=NOZZLE,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    b = bore_d/2;  depth = boss_h - floor_t;  a = boss_r - flat;   // a: axis to the flat
    probe = screw_info(str(size, ",10"), head="socket", drive="hex");
    d = struct_val(probe, "diameter");  head_d = struct_val(probe, "head_size");  head_h = struct_val(probe, "head_height");
    key = struct_val(probe, "drive_size");  key_d = struct_val(probe, "drive_depth");
    screw_l = max([for (l = [6, 8, 10, 12, 16, 20, 25]) if (l <= depth - clr) l]);   // ISO 4762 stock length
    shank_r = b - clr;  travel = screw_l + 2;  out = travel*max(0, min(1, POSE));
    wall = boss_r - b;  flat_wall = a - b;  bridge = teardrop ? 0 : bore_d;
    assert(POSE >= 0 && POSE <= 1);
    assert(d > bore_d, "the screw would not cut a thread in this bore");
    assert(flat_wall >= 2*nozzle, "flat leaves the annulus under two lines");
    assert(head_d/2 <= a, "the screw head overhangs the flat");
    assert(floor_t >= 3*nozzle, "floor under three lines");

    // Each specimen in its own frame: bore on local +Z from the floor, the flat on local -Y.
    module boss(td) difference() {
        intersection() {
            cylinder(r=boss_r, h=boss_h);
            translate([-boss_r, -a, -1]) cube([2*boss_r, boss_r + a, boss_h + 2]);
        }
        translate([0, 0, floor_t]) linear_extrude(depth + 1)
            if (td) teardrop2d(r=b, ang=45); else circle(r=b);   // teardrop tip on local +Y
    }
    module screw() difference() {
        union() {
            translate([0, 0, boss_h]) cylinder(d=head_d - 2*draw_clr, h=head_h);
            translate([0, 0, boss_h - screw_l]) cylinder(r=shank_r, h=screw_l + 0.01);
        }
        translate([0, 0, boss_h + head_h - key_d]) linear_extrude(key_d + 0.01) hexagon(id=key);
    }
    // Lying: local +Z -> +X (bore), local -Y -> -Z (flat on the bed), local +Y -> +Z (teardrop tip up).
    module lie() translate([0, 0, a]) rotate([0, 90, 0]) rotate([0, 0, 90]) children();
    module stand() translate([-spacing, 0, 0]) children();
    if (PART == "standing" || PART == "all") stand() boss(false);
    if (PART == "lying" || PART == "all") lie() boss(teardrop);
    if (PART == "standing_screw" || PART == "all") stand() translate([0, 0, out]) screw();
    if (PART == "lying_screw" || PART == "all") lie() translate([0, 0, out]) screw();

    seg = boss_r^2*acos(a/boss_r)*PI/180 - a*sqrt(boss_r^2 - a^2);   // area the flat removes
    v_boss = (PI*boss_r^2 - seg)*boss_h - PI*b^2*depth;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"standing\",\"lying\",\"standing_screw\",\"lying_screw\"],",
        "\"bear\":[[\"standing_screw\",\"standing\"],[\"lying_screw\",\"lying\"]],",
        "\"moves\":[\"standing_screw\",\"lying_screw\"],\"stays\":[\"standing\",\"lying\"],",
        "\"print\":{\"standing\":\"+z\",\"lying\":\"+z\"},\"bought\":[\"standing_screw\",\"lying_screw\"],",
        "\"print_accept\":{\"lying\":{\"kind\":\"ledge\",\"upto\":11.0,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"the lying bore roof sags: the defect this coupon exists to show\"}},",
        "\"clr\":", clr, ",\"analytic\":{\"standing\":", v_boss,
        teardrop ? "" : str(",\"lying\":", v_boss), "}}"));
    if (EMIT) echo("DERIVED", str("screw=ISO4762_", size, "x", screw_l, " bore_d=", bore_d,
        " thread_engagement_radial=", (d - bore_d)/2, " engagement_l=", screw_l, " tip_to_floor=", depth - screw_l,
        " envelope_clr_per_face=", clr, " head_d=", head_d, " boss_d=", 2*boss_r, " D_over_b=", 2*boss_r/bore_d,
        " wall=", wall, " wall_lines=", wall/nozzle, " flat_wall=", flat_wall, " flat_wall_lines=", flat_wall/nozzle,
        " floor=", floor_t, " floor_lines=", floor_t/nozzle, " standing_bridge=0 lying_bridge=", bridge,
        " bridge_limit=", bridge_limit, " bridge_warn=", bridge > bridge_limit ? 1 : 0, " teardrop=", teardrop ? 1 : 0,
        " withdraw=", out, " travel=", travel, " fit_verified=0 strength_known=0"));
}
boss_standing_vs_lying(EMIT=true, FACETS=$fn);
