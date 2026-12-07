// F4-13 horizontal bridged insert bore (M06 gripper finger) — SOLID-SPEC. mm. 2026-10-19.
// A standing finger with a blind Ø4 × 6 sideways bore for an M3 brass heat-set insert, the ISO 4762 M3x5 in it.
// Load: the screw pulls the insert -X toward the mouth; the insert's melted knurl carries it into the bore wall
// and the 4 mm flat roof; the head bears +X on the finger's mouth face (x=0). M3 straight into PETG is refused.
// Wraps BOSL2 screw_info() for the ISO 4762 M3 head (Ø5.5 × 3). The bore is plain polygon(): round floor, flat
// roof bridging its own 4 mm span (the page's section, not a teardrop). Finger 20 × 20 × 38, axis 20 up, bore
// Ø4 × 6, insert Ø3.9 × 5 recessed 1: web/model.js and the INDEX row. CHOSEN here: M3x5 screw (page screw_l 5).
// MEASURED: nothing. The insert SKU is TBD (INDEX): it is a bought ENVELOPE, a tube at bore Ø − 2·DRAW_CLR with
// the screw's major + 2·DRAW_CLR through it, DRAW_CLR short at the floor. A real M3 knurl (~Ø4.6) is larger than the bore and melts in.
// Ø4 is the gripper number, not a datasheet: confirm against the bought insert. No relief below the insert (page).
// POSE 0 = installed and screwed; to .5 the screw backs out; .5-1 the insert stands clear of the mouth, i.e. the
// install read backwards. It is not a claim an insert comes out cold and is reused.
// Print (PETG, 0.4): finger standing on its foot (+z), bore horizontal: the roof is a 4 mm bridge over 6 mm,
// under the 5 mm shop rule (not a datasheet). No supports. Gauge the bore with a pin; watch roof sag nipping
// the insert. Install with the YIHUA 8786D + insert tip straight down the bore, never hot air (F4-13).
// Only the one bore of the page; the gripper's second M3 on 16 mm pitch is not drawn.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
BORE = 4;            // mm bore width = the bridged roof span (INDEX: Ø4)
DEPTH = 6;           // mm blind bore depth (INDEX: 6)
AXIS_H = 20;         // mm bore axis above the foot
FINGER_X = 20;       // mm finger thickness along the bore
FINGER_Y = 20;       // mm finger width across the bore (page finger_half 10)
FINGER_H = 38;       // mm finger height
INSERT_L = 5;        // mm insert envelope length (page)
RECESS = 1;          // mm insert front face below the mouth
SCREW = "M3";        // ISO 4762 thread
SCREW_L = 5;         // mm ISO 4762 stock length, CHOSEN (page screw_l 5)
BRIDGE_RULE = 5;     // mm flat-bridge shop rule on 0.4 (not a datasheet)
NOZZLE = 0.4;        // mm
CLR = 0.20;          // mm design clearance per face, UNVERIFIED (no printed-to-printed fit here)
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
SCREW_OUT = 18;      // mm screw back-out at POSE .5 (page)
LIFT = 1;            // mm insert clear of the mouth at POSE 1
PART = "all";        // finger | insert | screw | all | none
POSE = 0;            // 0 installed; .5 screw out; 1 insert clear of the mouth
EPS = 0.01;          // mm cut overshoot
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module bridged_insert_bore(bore=BORE, depth=DEPTH, axis_h=AXIS_H, finger_x=FINGER_X, finger_y=FINGER_Y,
        finger_h=FINGER_H, insert_l=INSERT_L, recess=RECESS, screw=SCREW, screw_l=SCREW_L,
        bridge_rule=BRIDGE_RULE, nozzle=NOZZLE, clr=CLR, draw_clr=DRAW_CLR, screw_out=SCREW_OUT, lift=LIFT,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    scr = screw_info(str(screw, ",", screw_l), head="socket", drive="hex");
    d = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    r = bore/2;  n = ceil(FACETS/2);                       // segments on the round half of the bore
    ins_od = bore - 2*draw_clr;  ins_id = d + 2*draw_clr;  ins_l = insert_l - draw_clr;   // seats on the floor
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    ins_back = (recess + insert_l + lift)*win(0.5, 1);     // insert front face from x=recess to x=-insert_l-lift
    scr_back = screw_out*win(0, 0.5) + ins_back;           // the screw stays ahead of the insert
    roof = finger_h - axis_h - r;  side = finger_y/2 - r;  floor_t = axis_h - r;  back = finger_x - depth;
    engage = screw_l - recess;                             // shank length inside the insert
    assert(POSE >= 0 && POSE <= 1);
    assert(recess + insert_l <= depth, "insert longer than the blind bore");
    assert(screw_l < depth, "screw bottoms on the bore floor");
    assert(engage > 0, "screw does not reach the insert");
    assert(head_d/2 < min(axis_h, finger_h - axis_h, finger_y/2), "head overhangs the finger face");
    assert(screw_out >= screw_l + head_h, "screw not clear of the finger at POSE .5");
    assert(roof >= 2*nozzle && side >= 2*nozzle && back >= 2*nozzle, "wall under two lines");

    // Bore section in (y, z): flat roof at axis+r, straight sides, round lower half.
    prof = concat([[r, axis_h], [r, axis_h + r], [-r, axis_h + r]],
        [for (i = [0:n - 1]) [r*cos(180 + 180*i/n), axis_h + r*sin(180 + 180*i/n)]]);
    along_x = [[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0]];   // (y, z, extrude) -> world (x, y, z)

    if (PART == "finger" || PART == "all") difference() {
        translate([0, -finger_y/2, 0]) cube([finger_x, finger_y, finger_h]);
        translate([-EPS, 0, 0]) multmatrix(along_x) linear_extrude(depth + EPS) polygon(prof);
    }
    if (PART == "insert" || PART == "all") translate([recess - ins_back, 0, axis_h]) rotate([0, 90, 0])
        difference() {
            cylinder(d=ins_od, h=ins_l);
            translate([0, 0, -EPS]) cylinder(d=ins_id, h=ins_l + 2*EPS);
        }
    if (PART == "screw" || PART == "all") translate([-scr_back, 0, axis_h]) rotate([0, 90, 0]) {
        translate([0, 0, -draw_clr - head_h]) cylinder(d=head_d, h=head_h);
        translate([0, 0, -draw_clr - EPS]) cylinder(d=d, h=screw_l + EPS);
    }

    // Analytic volumes, faceted exactly as drawn: a regular n-gon of radius q has area m/2·q²·sin(360/m).
    A = function(q) FACETS/2*q*q*sin(360/FACETS);
    a_bore = 2*r*r + n/2*r*r*sin(180/n);
    v_finger = finger_x*finger_y*finger_h - a_bore*depth;
    v_ins = (A(ins_od/2) - A(ins_id/2))*ins_l;
    v_scr = A(head_d/2)*head_h + A(d/2)*screw_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"finger\",\"insert\",\"screw\"],",
        "\"bear\":[[\"finger\",\"insert\"],[\"insert\",\"screw\"],[\"screw\",\"finger\"]],",
        "\"moves\":[\"insert\",\"screw\"],\"stays\":[\"finger\"],\"clr\":", clr, ",",
        "\"print\":{\"finger\":\"+z\"},\"bought\":[\"insert\",\"screw\"],",
        "\"analytic\":{\"finger\":", v_finger, ",\"insert\":", v_ins, ",\"screw\":", v_scr, "}}"));
    if (EMIT) echo("DERIVED", str("bore_d=", bore, " bore_depth=", depth, " bridge_span=", bore,
        " bridge_rule=", bridge_rule, " bridge_ok=", bore <= bridge_rule ? 1 : 0, " bridge_length=", depth,
        " roof_above=", roof, " roof_lines=", roof/nozzle, " side_wall=", side, " side_lines=", side/nozzle,
        " floor_below=", floor_t, " wall_behind=", back, " insert_envelope_d=", ins_od, " insert_l=", insert_l, " insert_drawn_l=", ins_l,
        " insert_recess=", recess, " insert_gap_radial=", r - ins_od/2, " thread_gap_radial=", (ins_id - d)/2,
        " screw=ISO4762-", screw, "x", screw_l, " head_d=", head_d, " head_gap=", draw_clr,
        " engagement=", engage, " screw_tip_to_floor=", depth - screw_l + draw_clr, " screw_back=", scr_back,
        " insert_back=", ins_back, " fit_verified=0"));
}
bridged_insert_bore(EMIT=true, FACETS=$fn);
