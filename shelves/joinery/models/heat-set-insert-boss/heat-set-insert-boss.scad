// A5-15 heat-set insert boss — SOLID-SPEC. mm. 2026-10-19. A real M3 brass insert in a printed square boss, M3 screw.
// Load: the screw pulls +Z through the insert's thread; the insert carries it into the plastic re-solidified in its
// knurl, the boss rim around the hole; the screw head bears -Z on the boss top (z=BOSS_H). The floor only closes the relief.
// Wraps fasteners F2-01's heat-set-insert.scad (`use`): its insert table (M3: 5.7 long, OD 4.6, hole Ø4.0, research
// table, not a supplier spec) and its hole cutter (depth = length + RELIEF). BOSL2 screw_info() for the ISO 4762 head.
// Boss 20 square x 12 is web/model.js's; the page's Ø8 enlarged insert is replaced by the real M3 insert's hole.
// CHOSEN here: the screw, ISO 4762 M3, the longest stock length that stops CLR above the hole floor (M3x6), clamping
// nothing (a pull-out / service coupon, one printed part per the grade); the hole blind, not the page's through bore.
// Envelopes (no threads, no knurl): insert a tube at hole Ø - 2 DRAW_CLR, bore 0.84·M (F2-01's); screw shank at that
// bore - 2 DRAW_CLR, head DRAW_CLR above the boss top. The knurl melt is not drawn (F2-01 DERIVED has its model).
// MEASURED: nothing. Hole Ø and RELIEF are the research table's; CLR 0.20 is UNVERIFIED. No insert set here yet:
// no heat gun (INDEX A5-15 GAP). Pull-out and torque-out are unknown.
// POSE 0 = screw tight on a seated insert; POSE 1 = screw backed out and lifted clear. The insert stays (melted in).
// Printing (PETG): boss +z as modelled, hole up, no supports, nothing bridges. Set the insert with an iron tip square to
// the mouth, stop flush; watch for a raised lip of displaced plastic and a tilted insert. Rim 7.7 past the insert OD, floor 4.8.
use <../../../fasteners/models/heat-set-insert/heat-set-insert.scad>
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M3";        // insert and screw thread, a row of F2-01's table
BOSS_W = 20;        // mm square boss side (page width)
BOSS_H = 12;        // mm boss height, bed to top (page height)
RELIEF = 1.5;       // mm hole depth below the seated insert, for displaced plastic (F2-01's default)
CLR = 0.20;         // mm per face: least gap from the screw tip to the hole floor, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
LIFT = 2;           // mm screw tip above the boss top at POSE 1
PART = "all";       // boss | insert | screw | all | none
POSE = 0;           // 0 screw tight; 1 screw backed out and lifted clear
$fn = 64;

module heat_set_insert_boss_joint(size=SIZE, boss_w=BOSS_W, boss_h=BOSS_H, relief=RELIEF, clr=CLR,
        draw_clr=DRAW_CLR, lift=LIFT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    m = hsi_row(size)[1];  L = hsi_length(size);  od = hsi_od(size);  hole = hsi_hole(size);
    depth = L + relief;  floor_t = boss_h - depth;
    ins_od = hole - 2*draw_clr;  ins_id = 0.84*m;  shank_d = ins_id - 2*draw_clr;
    scr0 = screw_info(str(size, ",6"), head="socket", drive="hex");
    head_d = struct_val(scr0, "head_size");  head_h = struct_val(scr0, "head_height");
    key = struct_val(scr0, "drive_size");  sock = struct_val(scr0, "drive_depth");
    reach = depth - clr;   // longest shank that stops CLR above the hole floor
    scr_l = [for (l = [20, 16, 12, 10, 8, 6, 5, 4]) if (l <= reach) l][0];   // ISO 4762 stock lengths
    travel = scr_l + draw_clr + lift;  zs = boss_h + draw_clr + travel*POSE;   // screw head underside
    rim = (boss_w - od)/2;
    assert(POSE >= 0 && POSE <= 1);
    assert(floor_t >= 1.2, "floor under two 0.6 mm lines; raise BOSS_H");
    assert(rim >= 2.4, "rim outside the insert OD under 2.4");
    assert(scr_l >= L, "the stock screw does not reach through the insert");
    assert(head_d < boss_w, "screw head overhangs the boss");

    module boss() difference() {
        translate([-boss_w/2, -boss_w/2, 0]) cube([boss_w, boss_w, boss_h]);
        translate([0, 0, boss_h]) heat_set_insert_hole(size, relief);
    }
    module insert() translate([0, 0, boss_h - L]) difference() {
        cylinder(d=ins_od, h=L);
        translate([0, 0, -0.01]) cylinder(d=ins_id, h=L + 0.02);
    }
    module screw() translate([0, 0, zs]) difference() {
        union() {
            cylinder(d=head_d, h=head_h);
            translate([0, 0, -scr_l]) cylinder(d=shank_d, h=scr_l + 0.01);
        }
        translate([0, 0, head_h - sock]) linear_extrude(sock + 0.01) hexagon(id=key);
    }
    if (PART == "boss" || PART == "all") boss();
    if (PART == "insert" || PART == "all") insert();
    if (PART == "screw" || PART == "all") screw();

    A = function(r) FACETS/2*r*r*sin(360/FACETS);   // area of the regular FACETS-gon of radius r
    v_boss = boss_w*boss_w*boss_h - A(hole/2)*depth;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"boss\",\"insert\",\"screw\"],",
        "\"bear\":[[\"boss\",\"insert\"],[\"screw\",\"insert\"],[\"screw\",\"boss\"]],",
        "\"moves\":[\"screw\"],\"stays\":[\"boss\",\"insert\"],\"clr\":", clr, ",",
        "\"print\":{\"boss\":\"+z\"},\"bought\":[\"insert\",\"screw\"],\"analytic\":{\"boss\":", v_boss, "}}"));
    if (EMIT) echo("DERIVED", str("size=", size, " insert_length=", L, " insert_od=", od, " hole_d=", hole,
        " hole_depth=", depth, " relief=", relief, " floor=", floor_t, " rim=", rim, " rim_lines_04=", rim/0.4,
        " screw=ISO4762 ", size, "x", scr_l, " engagement=", L, " tip_above_floor=", depth - scr_l,
        " tip_below_insert=", scr_l - L, " head_d=", head_d, " backout_travel=", travel,
        " insert_envelope_d=", ins_od, " shank_envelope_d=", shank_d, " fit_verified=0"));
}
heat_set_insert_boss_joint(EMIT=true, FACETS=$fn);
