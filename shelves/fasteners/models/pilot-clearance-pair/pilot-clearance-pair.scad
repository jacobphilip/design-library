// F4-11 pilot / clearance pair — SOLID-SPEC. mm. 2026-10-19. An M3 clamps a clearance lid onto a pilot boss.
// Load: tension +Z. The screw head bears down on the lid top (z=LID_T), the lid bottom bears on the boss top (z=0),
// and only the thread formed in the boss pilot carries the screw's pull; the lid's clearance hole takes none.
// Wraps BOSL2: screw_info() for the ISO 7045 head, screw_hole() for both holes at $slop 0: "medium" is the ISO 273
// medium clearance (Ø3.4 for M3, the page's clear_d) and "tap" is M - pitch (Ø2.5, the page's pilot_d).
// Geometry is web/model.js's (lid r14 x 3, boss r8 x 10, through pilot). CHOSEN here: the screw is an ISO 7045
// M3x10 pan head PH1 (the page's PH1 driver; its Ø6 x 2 head is not a stock size), so 7 mm engages the boss; the
// wrong lid parks beside the boss. Dropped from the page: its rear access rib and the driver (not bought).
// WRONG=true sets the wrong lid on the boss and draws the page's false clamp: the screw stopped LID_T high where
// its thread meets the lid pilot. In a print the screw taps the lid instead, and any lid-to-boss gap stays open.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's clr); the clearance hole must clear the Ø3 major
// by at least CLR per face (asserted). The screw is a bought envelope, no thread drawn: Ø3 - 2*DRAW_CLR through the
// lid, the root Ø2.5 - 2*DRAW_CLR (~M3 minor 2.39) in the pilot; the crests cut the pilot wall, not drawn.
// Torque and pull-out are unknown.
// Printing: PETG, 0.4 nozzle. Both lids flat on the bed, the boss standing base down, all holes vertical, no
// supports. Check the small bores for ovality and elephant foot; ream the lid only, never the pilot.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M3";        // ISO thread, from BOSL2's tables
SCREW_L = 10;       // mm ISO 7045 stock length under the head
CLR = 0.20;         // mm per face the lid hole must clear the screw major by, UNVERIFIED
HOLE_SLOP = 0;      // mm $slop given to screw_hole (adds 4x to a clearance diameter)
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
LID_R = 14;         // mm lid radius
LID_T = 3;          // mm lid thickness (7.5 lines on 0.4)
BOSS_R = 8;         // mm boss radius
BOSS_H = 10;        // mm boss height, pilot through
PARK_GAP = 5;       // mm between the boss's lid and the parked lid
LIFT = 2;           // mm screw tip above the lid top at POSE 1
WRONG = false;      // true: the pilot-hole lid on the boss (false clamp), the clearance lid parked
PART = "all";       // lid | wrong_lid | boss | screw | all | none
POSE = 0;           // Service: 0 screw clamped (or false-clamped), 1 backed out clear of the lid
$fn = 64;

module pilot_clearance_pair(size=SIZE, screw_l=SCREW_L, clr=CLR, hole_slop=HOLE_SLOP,
        draw_clr=DRAW_CLR, lid_r=LID_R, lid_t=LID_T, boss_r=BOSS_R, boss_h=BOSS_H, park_gap=PARK_GAP,
        lift=LIFT, wrong=WRONG, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    scr = screw_info(str(size, ",", screw_l), head="pan", drive="phillips");
    d = struct_val(scr, "diameter");  pitch = struct_val(scr, "pitch");
    head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    clear_d = d + lookup(d, [[1.6, 0.2], [2, 0.4], [3.5, 0.4], [4, 0.5]]);   // for the echo: BOSL2's medium table, M1.6-M4
    pilot_d = d - pitch;                                     // BOSL2 "tap": 2.5 for M3
    root_d = pilot_d - 2*draw_clr;  shank_d = d - 2*draw_clr;
    false_lift = wrong ? lid_t : 0;                          // the page's false clamp: head stands LID_T high
    travel = screw_l + lift;
    zs = draw_clr + false_lift + travel*POSE;                // head underside above the lid top
    park_x = 2*lid_r + park_gap;
    engage = screw_l - lid_t;
    assert(POSE >= 0 && POSE <= 1);
    assert(d <= 4, "clear_d's table copy stops at M4");
    assert((clear_d - d)/2 >= clr - 1e-6, "the lid hole clears the screw major by less than CLR per face");
    assert(engage <= boss_h, "the screw runs out of the boss");
    assert(boss_r - pilot_d/2 >= 1.2 && lid_r - clear_d/2 >= 1.2, "wall under three 0.4 mm lines");
    assert(lid_r >= boss_r);

    module disc(hole_tol) difference() {
        cyl(r=lid_r, h=lid_t, anchor=BOTTOM);
        down(0.01) screw_hole(size, l=lid_t + 0.02, anchor=BOTTOM, tolerance=hole_tol, $slop=hole_slop);
    }
    module boss() down(boss_h) difference() {
        cyl(r=boss_r, h=boss_h, anchor=BOTTOM);
        down(0.01) screw_hole(size, l=boss_h + 0.02, anchor=BOTTOM, tolerance="tap", $slop=0);
    }
    module screw_env() up(lid_t + zs) {
        cyl(d=head_d, h=head_h, anchor=BOTTOM);
        down(lid_t) cyl(d=shank_d, h=lid_t + 0.01, anchor=BOTTOM);
        down(screw_l) cyl(d=root_d, h=engage + 0.01, anchor=BOTTOM);
    }
    if (PART == "lid" || PART == "all") right(wrong ? park_x : 0) disc("medium");
    if (PART == "wrong_lid" || PART == "all") right(wrong ? 0 : park_x) disc("tap");
    if (PART == "boss" || PART == "all") boss();
    if (PART == "screw" || PART == "all") screw_env();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lid\",\"wrong_lid\",\"boss\",\"screw\"],",
        "\"bear\":[[\"screw\",\"", wrong ? "wrong_lid" : "lid", "\"],[\"", wrong ? "wrong_lid" : "lid", "\",\"boss\"],",
        "[\"screw\",\"boss\"]],\"moves\":[\"screw\"],\"stays\":[\"lid\",\"wrong_lid\",\"boss\"],",
        "\"print\":{\"lid\":\"+z\",\"wrong_lid\":\"+z\",\"boss\":\"+z\"},\"bought\":[\"screw\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("size=", size, " screw=ISO7045_", size, "x", screw_l, " head_d=", head_d,
        " head_h=", head_h, " clear_d=", clear_d, " clear_per_face=", (clear_d - d)/2, " pilot_d=", pilot_d,
        " pilot_bite_per_face=", (d - pilot_d)/2, " engagement=", engage, " engagement_xd=", engage/d,
        " lid_rim_lines_0.4=", (lid_r - clear_d/2)/0.4, " boss_wall_lines_0.4=", (boss_r - pilot_d/2)/0.4,
        " wrong=", wrong ? 1 : 0, " head_gap=", zs - draw_clr, " false_clamp_gap=", lid_t,
        " backout=", travel, " fit_verified=0"));
}
pilot_clearance_pair(EMIT=true, FACETS=$fn);
