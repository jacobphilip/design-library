// F2-09 / F2-10 / F2-11 self-tapping inserts — SOLID-SPEC. mm. 2026-10-19. A test coupon: one plate, three bosses.
// F2-09 expansion (Spred-Lok-type) in a Ø4.7 slip hole; F2-10 cutting (Ensat-type) in Ø4.0 over a 4.5 chip well;
// F2-11 forming (SPIROL 10-type) in Ø4.0. Insert M3 Ø4.6 × 5.8, bore Ø3.1, boss Ø8 × 12, relief 1.5: web/model.js.
// Load: bolt tension +Z; the head bears on the boss top, the insert carries it into the boss wall by spread legs,
// a cut thread or a formed thread. Pull-out, torque, split and burst thresholds: UNKNOWN; this coupon finds them.
// Wraps BOSL2 screw_info() for the ISO 4762 M3 head; no thread drawn. Inserts are bought ENVELOPES: Ø4.6 in the
// slip hole, hole Ø − 2·DRAW_CLR in the two Ø4.0 holes (the real insert is 0.6 over and cuts or forms the gap).
// MEASURED: nothing. Hole sizes are heat-set numbers (the page: each maker's hole table did not scrape), UNVERIFIED.
// No printed-to-printed fit here, so no CLR: the page fixes each hole; the gate's clr is DRAW_CLR.
// CHOSEN here, not on the page: boss pitch 16, plate 48 × 16 × 3, the bolt ISO 4762 M3x6 (page draws 5.5), the
// cut corner that marks the F2-09 end, LIFT. Legs drawn closed, slots as the page (16° gaps; one 12° × 2 foot slot).
// POSE 0 = installed and bolted; 0–.5 bolts back out; .5–1 inserts lift clear (an install replay, not reuse).
// Printing: PETG, plate on the bed, holes up (+z); no supports, no bridges. Boss wall 1.65 on the slip hole
// (4.1 lines on 0.4), 2.0 on the others (5 / 3.3 lines on 0.4 / 0.6). Watch for a split boss (F2-11) and for a full
// chip well jamming the bolt tip (F2-10). Print in the material the inserts are meant for.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
INS_OD = 4.6;       // mm insert outside diameter (page insert_r 2.3)
INS_ID = 3.1;       // mm insert bore drawn (page insert_id 1.55 radius)
INS_L = 5.8;        // mm insert length
COLLAR_H = 1.5;     // mm F2-09 collar above its legs
SLOT_DEG = 16;      // deg F2-09 gap between legs (page slot_half 8)
FOOT_DEG = 12;      // deg F2-10 cutting slot width (page 84°…96°)
FOOT_H = 2;         // mm F2-10 cutting slot height at the foot
HOLE_EXP = 4.7;     // mm F2-09 hole: slip
HOLE_CUT = 4.0;     // mm F2-10 hole
HOLE_FORM = 4.0;    // mm F2-11 hole
RELIEF_EXP = 1.5;   // mm hole below the F2-09 insert
RELIEF_CUT = 4.5;   // mm F2-10 chip well below the insert
RELIEF_FORM = 1.5;  // mm hole below the F2-11 insert
FLUFF = 2;          // chips' bulk over their solid volume (the page's model)
BITE = 0.35;        // mm F2-09 leg-tip bite into the wall when spread (the page's)
BOSS_D = 8;         // mm boss diameter (page boss_r 4)
BOSS_H = 12;        // mm boss height above the plate
PITCH = 16;         // mm boss to boss along x (chosen)
PLATE_L = 48;       // mm plate along x (chosen)
PLATE_W = 16;       // mm plate along y (chosen)
PLATE_T = 3;        // mm plate thickness (page plate_t)
MARK = 4;           // mm cut corner at the F2-09 end (chosen)
BOLT = "M3,6";      // ISO 4762 socket head, stock length (chosen)
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under a face it seats on
LIFT = 2;           // mm insert foot above the boss top at POSE 1
PART = "all";       // coupon | insert_expand | insert_cut | insert_form | bolt_expand | bolt_cut | bolt_form | all | none
POSE = 0;           // 0 installed and bolted; .5 bolts out; 1 inserts clear of the mouths
EPS = 0.01;         // mm cut overshoot
$fn = 64;

module self_tapping_insert(ins_od=INS_OD, ins_id=INS_ID, ins_l=INS_L, collar_h=COLLAR_H, slot_deg=SLOT_DEG,
        foot_deg=FOOT_DEG, foot_h=FOOT_H, holes=[HOLE_EXP, HOLE_CUT, HOLE_FORM],
        reliefs=[RELIEF_EXP, RELIEF_CUT, RELIEF_FORM], fluff=FLUFF, bite=BITE, boss_d=BOSS_D, boss_h=BOSS_H,
        pitch=PITCH, plate_l=PLATE_L, plate_w=PLATE_W, plate_t=PLATE_T, mark=MARK, bolt=BOLT, draw_clr=DRAW_CLR,
        lift=LIFT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    names = ["expand", "cut", "form"];
    scr = screw_info(bolt, head="socket", drive="hex");
    d = struct_val(scr, "diameter");  bolt_l = struct_val(scr, "length");
    head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    key = struct_val(scr, "drive_size");  socket_d = struct_val(scr, "drive_depth");
    xs = [for (i = [0:2]) (i - 1)*pitch];
    env = [for (h = holes) min(ins_od, h - 2*draw_clr)];          // envelope OD drawn in each hole
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    ins_up = (ins_l + lift)*win(0.5, 1);
    bolt_up = (bolt_l + 2)*win(0, 0.5) + ins_up;
    seat = boss_h + draw_clr;                                    // head underside on the boss top
    assert(POSE >= 0 && POSE <= 1);
    assert(holes[0] - 2*draw_clr >= ins_od, "F2-09 hole is not a slip fit: it is a press fit, not an expansion insert");
    assert(holes[1] < ins_od && holes[2] < ins_od, "F2-10 / F2-11 hole not under the insert: nothing to cut or form");
    assert(min([for (h = holes) (boss_d - h)/2]) >= 1.2, "boss wall under three 0.4 mm lines");
    assert(min([for (r = reliefs) boss_h - ins_l - r]) + plate_t >= 1.2, "floor under the well too thin");
    assert(head_d < boss_d && pitch > boss_d, "head overhangs the boss, or bosses merge");
    assert(abs(xs[0]) + boss_d/2 <= plate_l/2 && boss_d <= plate_w, "boss overhangs the plate");
    assert(seat - bolt_l >= boss_h - ins_l - min(reliefs) + EPS, "bolt tip reaches the hole floor");

    module coupon() difference() {
        union() {
            translate([-plate_l/2, -plate_w/2, -plate_t]) cube([plate_l, plate_w, plate_t + EPS]);
            for (x = xs) translate([x, 0, 0]) cylinder(d=boss_d, h=boss_h);
        }
        for (i = [0:2]) translate([xs[i], 0, boss_h - ins_l - reliefs[i]])
            cylinder(d=holes[i], h=ins_l + reliefs[i] + EPS);
        translate([-plate_l/2, -plate_w/2, -plate_t - EPS]) rotate(45)       // the F2-09 end's mark
            cube([mark*sqrt(2), mark*sqrt(2), plate_t + 2*EPS], center=true);
    }
    module tube(od, h) difference() {
        cylinder(d=od, h=h);
        translate([0, 0, -EPS]) cylinder(d=ins_id, h=h + 2*EPS);
    }
    module wedge(a, w, h) rotate(a - w/2)                                    // a slot cutter, a° wide w
        translate([0, 0, -EPS]) rotate_extrude(angle=w) square([ins_od, h + EPS]);
    module insert(i) translate([xs[i], 0, boss_h - ins_l + ins_up]) difference() {
        tube(env[i], ins_l);
        if (i == 0) for (a = [0:90:270]) wedge(a, slot_deg, ins_l - collar_h);   // four legs below the collar
        if (i == 1) wedge(90, foot_deg, foot_h);                                // the cutting slot at the foot
    }
    module boltp(i) translate([xs[i], 0, seat + bolt_up]) difference() {
        union() {
            cylinder(d=head_d, h=head_h);
            translate([0, 0, -bolt_l]) cylinder(d=d, h=bolt_l + EPS);
        }
        translate([0, 0, head_h - socket_d]) linear_sweep(hexagon(id=key), height=socket_d + EPS);
    }
    if (PART == "coupon" || PART == "all") coupon();
    for (i = [0:2]) {
        if (PART == str("insert_", names[i]) || PART == "all") insert(i);
        if (PART == str("bolt_", names[i]) || PART == "all") boltp(i);
    }

    // The page's models (web/model.js derive()), not measurements: chips at FLUFF × the cut annulus piled in the
    // well; the forming hoop grown volume-conserving; the spread legs' tips at hole + BITE.
    hr = holes[1]/2;  ann = PI*((ins_od/2)^2 - hr^2);
    chip_h = ann*ins_l*fluff/(PI*hr*hr);
    chip_room = min(boss_h - ins_l, seat - bolt_l) - (boss_h - ins_l - reliefs[1] + chip_h);
    fr = holes[2]/2;  grow = sqrt((boss_d/2)^2 + (ins_od/2)^2 - fr^2) - boss_d/2;
    walls = [for (h = holes) (boss_d - h)/2];
    // 2026-11-01: clr_why, for Gate 0 (a clr under 0.10 mm says why). No printed-to-printed fit; the gate's clr is DRAW_CLR (header).
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"coupon\",\"insert_expand\",\"insert_cut\",\"insert_form\",",
        "\"bolt_expand\",\"bolt_cut\",\"bolt_form\"],",
        "\"bear\":[[\"coupon\",\"insert_expand\"],[\"coupon\",\"insert_cut\"],[\"coupon\",\"insert_form\"],",
        "[\"bolt_expand\",\"coupon\"],[\"bolt_cut\",\"coupon\"],[\"bolt_form\",\"coupon\"],",
        "[\"bolt_expand\",\"insert_expand\"],[\"bolt_cut\",\"insert_cut\"],[\"bolt_form\",\"insert_form\"]],",
        "\"moves\":[\"insert_expand\",\"insert_cut\",\"insert_form\",\"bolt_expand\",\"bolt_cut\",\"bolt_form\"],",
        "\"stays\":[\"coupon\"],\"clr\":", draw_clr, ",\"print\":{\"coupon\":\"+z\"},",
        "\"clr_why\":\"There is no printed-to-printed fit: clr is DRAW_CLR, the bought insert and bolt envelopes drawn under the faces they seat on, and the real inserts are 0.6 mm over the two 4.0 holes and cut or form the gap.\",",
        "\"bought\":[\"insert_expand\",\"insert_cut\",\"insert_form\",\"bolt_expand\",\"bolt_cut\",\"bolt_form\"]}"));
    if (EMIT) echo("DERIVED", str("insert_od=", ins_od, " insert_l=", ins_l, " hole_expand=", holes[0],
        " hole_cut=", holes[1], " hole_form=", holes[2], " slip_expand=", holes[0] - ins_od,
        " interference_cut=", ins_od - holes[1], " interference_form=", ins_od - holes[2],
        " hole_depths=", [for (r = reliefs) ins_l + r], " floors=", [for (r = reliefs) boss_h - ins_l - r + plate_t],
        " walls=", walls, " wall_lines_04=", [for (w = walls) w/0.4], " wall_lines_06=", [for (w = walls) w/0.6],
        " leg_tip_d=", holes[0] + 2*bite, " chip_h=", chip_h, " chip_room=", chip_room,
        " hoop_growth=", grow, " bolt=", bolt, " bolt_l=", bolt_l, " bolt_tip_below_insert=", (boss_h - ins_l) - (seat - bolt_l),
        " envelopes=", env, " pitch=", pitch, " plate=", [plate_l, plate_w, plate_t], " fit_verified=0"));
}
self_tapping_insert(EMIT=true, FACETS=$fn);
