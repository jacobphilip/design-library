// A5-14 screw boss comparison — printed thread / tapped. SOLID-SPEC. mm. 2026-10-19. One plate, two bosses, real M6.
// Load: screw tension +Z, low. Each ISO 4762 head bears down on its boss top; the left boss's printed ISO M6x1 flanks
// (the upper flank of each groove) carry it into the wall; the right boss's Ø5 pilot carries it once a bought M6 tap cuts it.
// Wraps BOSL2 threading.scad: threaded_rod(internal=true) is the left thread mask, its $slop = CLR/2 (BOSL2 adds 4*$slop
// to the diameter, so CLR per face). No other library; the screws are envelopes, no thread drawn on them.
// From web/model.js: plate 60 x 24 x 4, boss Ø14, bosses 28 apart, 12 of thread, Ø5 pilot, CLR 0.2.
// CHOSEN here: real ISO M6x1 coarse pitch (the page's 2 mm pitch rings were an analogue that could not screw in); both
// bores run through the plate (the page stops them on it) so the tap's chamfer and chips leave below and the full
// 16 mm is thread; ISO 4762 M6x12 screws (12 = 2D engaged, 4 spare below the tip); the tap is drawn lying on the bench.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. Tap envelope approximate (hand tap, not from a datasheet).
// The screws are drawn at each bore's minor radius less CLR: the real M6 crest cuts or meets the plastic beyond that.
// Print (PETG, 0.4): plate on the bed, bosses up (+z), no supports, nothing bridges; the bores are open both ends.
// The thread's flanks overhang 60 deg off vertical but only 0.54 deep: watch the first layers and a clean nozzle.
// Wall 3.8 from the thread major = 9 lines. Tap the pilot by hand straight down, plate raised; strip torque UNKNOWN.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
MAJOR_D = 6;         // mm ISO M6 major Ø
PITCH = 1;           // mm ISO M6 coarse pitch
PILOT_D = 5;         // mm untapped pilot Ø (ISO tap drill for M6x1)
BOSS_D = 14;         // mm boss outside Ø
BOSS_H = 12;         // mm boss above the plate (the page's 6 turns x 2)
SPACING = 28;        // mm boss centre to centre
PLATE_L = 60;        // mm plate along x
PLATE_W = 24;        // mm plate along y
PLATE_T = 4;         // mm plate thickness
SCREW_L = 12;        // mm ISO 4762 M6 length under the head (CHOSEN)
HEAD_D = 10;         // mm ISO 4762 M6 head Ø
HEAD_H = 6;          // mm ISO 4762 M6 head height
HEX = 5;             // mm ISO 4762 M6 socket across flats
SOCKET_D = 3;        // mm socket depth
TAP_THR = 20;        // mm tap thread length (approximate)
TAP_L = 64;          // mm tap overall length (approximate)
TAP_SQ = 4.9;        // mm tap drive square (approximate)
TAP_SQ_L = 8;        // mm drive square length (approximate)
TAP_Y = 20;          // mm tap axis from the plate centre line, lying on the bench (CHOSEN)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
NOZZLE = 0.4;        // mm, for the line counts only
PART = "all";        // plate | screw_thread | screw_pilot | tap | all | none
POSE = 0;            // 0 both screws seated; 0-1 both back out along +z and lift clear
$fn = 64;

// Composition API: explicit arguments; every derived value is local.
module screw_boss(major_d=MAJOR_D, pitch=PITCH, pilot_d=PILOT_D, boss_d=BOSS_D, boss_h=BOSS_H, spacing=SPACING,
        plate_l=PLATE_L, plate_w=PLATE_W, plate_t=PLATE_T, screw_l=SCREW_L, head_d=HEAD_D, head_h=HEAD_H, hex=HEX,
        socket_d=SOCKET_D, tap_thr=TAP_THR, tap_l=TAP_L, tap_sq=TAP_SQ, tap_sq_l=TAP_SQ_L, tap_y=TAP_Y, clr=CLR,
        draw_clr=DRAW_CLR, nozzle=NOZZLE, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.02;
    c = max(0.05, clr);
    depth = cos(30)*5/8*pitch;                  // ISO 68-1 internal thread depth, as BOSL2 draws it
    rmin_t = major_d/2 - depth + c;             // printed thread's minor radius with CLR
    rp = pilot_d/2;  boss_r = boss_d/2;
    xt = -spacing/2;  xp = spacing/2;           // printed thread on -x, pilot on +x
    top = plate_t + boss_h;                     // boss top; z = 0 is the plate's underside on the bed
    bore_l = top;                               // both bores run through
    env_t = rmin_t - c;  env_p = rp - c;        // screw envelopes, CLR inside each bore's minor
    head_z = top + c;                           // heads held CLR off the boss tops at rest
    travel = screw_l + c + 2;                   // tips 2 mm above the boss tops at POSE 1
    up_z = travel*POSE;
    wall = boss_r - (major_d/2 + c);
    spare = bore_l - screw_l;
    tap_r = major_d/2 - draw_clr;
    assert(POSE >= 0 && POSE <= 1);
    assert(pilot_d < major_d, "pilot must be under the major");
    assert(wall >= 3*nozzle, "boss wall under three lines");
    assert(spare >= 0, "screw longer than the bore");
    assert(head_d/2 < boss_r, "head overhangs the boss");
    assert(spacing - boss_d >= 2 && spacing/2 + boss_r <= plate_l/2 && boss_r <= plate_w/2, "bosses off the plate");
    assert(tap_y - major_d/2 > plate_w/2, "tap lies on the plate");

    module plate() difference() {
        union() {
            translate([-plate_l/2, -plate_w/2, 0]) cube([plate_l, plate_w, plate_t]);
            for (x = [xt, xp]) translate([x, 0, plate_t - eps]) cylinder(r=boss_r, h=boss_h + eps);
        }
        translate([xt, 0, -1]) threaded_rod(d=major_d, l=bore_l + 2, pitch=pitch, internal=true,
            bevel=false, anchor=BOTTOM, $slop=c/2);
        translate([xp, 0, -1]) cylinder(r=rp, h=bore_l + 2);
    }
    module screw(x, r) translate([x, 0, head_z + up_z]) difference() {
        union() {
            translate([0, 0, -screw_l]) cylinder(r=r, h=screw_l + eps);
            cylinder(d=head_d, h=head_h);
        }
        translate([0, 0, head_h - socket_d]) cylinder(r=(hex + 2*draw_clr)/sqrt(3), h=socket_d + eps, $fn=6);
    }
    // Lying on the bench (z = 0) beside the plate, point toward -x; thread at the major, square at the shank end.
    module tap() translate([-tap_l/2, -tap_y, tap_r]) rotate([0, 90, 0]) {
        cylinder(r1=rp - 0.3, r2=tap_r, h=4*pitch);
        translate([0, 0, 4*pitch - eps]) cylinder(r=tap_r, h=tap_thr - 4*pitch + eps);
        translate([0, 0, tap_thr - eps]) cylinder(r=tap_r, h=tap_l - tap_thr - tap_sq_l + eps);
        translate([-tap_sq/2, -tap_sq/2, tap_l - tap_sq_l - eps]) cube([tap_sq, tap_sq, tap_sq_l + eps]);
    }
    if (PART == "plate" || PART == "all") plate();
    if (PART == "screw_thread" || PART == "all") screw(xt, env_t);
    if (PART == "screw_pilot" || PART == "all") screw(xp, env_p);
    if (PART == "tap" || PART == "all") tap();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"screw_thread\",\"screw_pilot\",\"tap\"],",
        "\"bear\":[[\"screw_thread\",\"plate\"],[\"screw_pilot\",\"plate\"]],",
        "\"moves\":[\"screw_thread\",\"screw_pilot\"],\"stays\":[\"plate\",\"tap\"],",
        "\"print\":{\"plate\":\"+z\"},\"bought\":[\"screw_thread\",\"screw_pilot\",\"tap\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("thread=M", major_d, "x", pitch, " thread_depth=", depth, " thread_minor_r=", rmin_t,
        " pilot_d=", pilot_d, " boss_d=", boss_d, " wall_from_major=", wall, " wall_lines_0.4=", wall/0.4,
        " bore_l=", bore_l, " engagement=", screw_l, " eng_xD=", screw_l/major_d, " spare_below_tip=", spare,
        " screw_env_r_thread=", env_t, " screw_env_r_pilot=", env_p, " head_gap=", c, " bore_gap=", c,
        " backout=", travel, " turns_out=", travel/pitch, " fit_verified=0"));
}
screw_boss(EMIT=true, FACETS=$fn);
