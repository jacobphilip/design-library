// A5-16 printed bolt and nut, coarse: a real helical M12x2-sized bolt and nut with a lead-in (2026-10-19). mm.
// Load: tension +Z through the bolt; the hex head's top face and the nut's bottom face clamp what lies between
//   them (GRIP), and the axial force crosses the opposed thread flanks. Torque goes in on both hex flats.
// Wraps BOSL2 (threading.scad): threaded_rod is the ISO 68-1 form; the nut is generic_threaded_nut with the same
//   profile pushed CLR out normal to every edge (both flanks, crest, root), as printed-thread.scad (F1-01) does.
//   The page's full rings are a section only; this is the working helix. Blunt starts and the tip bevel plus the
//   nut's two mouth chamfers are the lead-in.
// From web/model.js: 12 major, 2 pitch, 16 turns of thread (32 mm), nut 4 pitches tall at 4 pitches up, head hex
//   circumradius 10 x 4, nut 18 across flats. Not a standards-matched or rated fastener.
// CHOSEN here: depth is ISO's 0.541P (the page's 1.0 radial is its ring drawing); thread buried 1 mm in the head;
//   POSE runs the nut off over whole turns until it clears the tip by 0.5 mm or more.
// MEASURED: nothing. CLR 0.20 per face (the page's clr), normal to the flank, UNVERIFIED: no fit coupon read yet.
// Phase: the formula printed-thread.scad scan-confirmed for BOSL2 2.0.774 (crest in groove, metric).
// Print: PETG, 0.4 nozzle. Bolt head-down (+z) standing, nut on a hex face (+z); no supports. The thread's lower
//   flanks are 30 deg from flat: the usual printed-thread overhang, fine at M12x2. Trim elephant foot off the first
//   nut turn. Upright bolt layers are weak in tension and PETG creeps under a held clamp: clamp lightly.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
D = 12;             // mm major diameter
PITCH = 2;          // mm pitch, single start
TURNS = 16;         // pitches of thread above the head (length = TURNS * PITCH)
START = 4;          // pitches from the head's top face to the nut's bottom face at POSE 0 (the grip)
ENGAGED = 4;        // pitches of nut height
HEAD_R = 10;        // mm hex head circumradius (across flats 17.32)
HEAD_T = 4;         // mm head thickness
NUT_AF = 18;        // mm nut across flats
BURY = 1;           // mm of thread rod sunk into the head
CLR = 0.20;         // mm clearance per face, normal to every thread edge, UNVERIFIED
PART = "all";       // bolt | nut | all | none
POSE = 0;           // 0 = nut on at the grip, 1 = nut unscrewed clear of the tip
$fn = 96;
eps = 0.01;         // mm overlap for unions
// BOSL2 threaded_rod's ISO profile, in pitches: x in [-1/2,1/2], crest at y = 0.
function metric_profile() = let(d=cos(30)*5/8, c=1/8)
  [[-1/2,-d],[-d/sqrt(3)-c/2,-d],[-c/2,0],[c/2,0],[d/sqrt(3)+c/2,-d],[1/2,-d]];
// Every edge moved k pitches along its normal, corners mitred, ends held at x = +-1/2, dropped k (printed-thread.scad).
function _oline(a,b,k) = let(d=unit(b-a)) [a+k*[-d.y,d.x], d];
function _lx(L1,L2) = let(p=L1[0],d=L1[1],q=L2[0],e=L2[1],den=d.x*e.y-d.y*e.x) abs(den)<1e-12 ? p : p+d*((q.x-p.x)*e.y-(q.y-p.y)*e.x)/den;
function offset_profile(pr,k) = let(n=len(pr), L=[for(i=[0:n-2]) _oline(pr[i],pr[i+1],k)])
  [for(i=[0:n-1]) let(v = i==0 ? _lx(L[0],[[-1/2,0],[0,1]]) : i==n-1 ? _lx(L[n-2],[[1/2,0],[0,1]]) : _lx(L[i-1],L[i])) [v.x, v.y-k]];

module printed_bolt_nut(d=D, pitch=PITCH, turns=TURNS, start=START, engaged=ENGAGED, head_r=HEAD_R, head_t=HEAD_T,
        nut_af=NUT_AF, bury=BURY, clr=CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=96) {
    $fn = FACETS; $slop = 0;
    assert(POSE >= 0 && POSE <= 1 && clr >= 0.05 && clr <= 0.4);
    prof = metric_profile();  profn = offset_profile(prof, clr/pitch);
    assert(profn[1].x > -1/2 + 0.02, "CLR too large: the nut groove eats the root land");
    depth = cos(30)*5/8*pitch;  r_maj = d/2;  r_min = r_maj - depth;
    len = turns*pitch;  grip = start*pitch;  nut_h = engaged*pitch;
    rod_l = len + bury;  rod_z0 = -bury;
    wall = nut_af/2 - (r_maj + clr);  head_af = head_r*sqrt(3);
    assert(wall >= 2, "nut wall under 2 mm");
    assert(head_af/2 > r_maj + 1, "head smaller than the thread");
    // BOSL2 puts the rod's x=0 thread column at its bottom end and the nut's crest at its bottom - 0.005 + p/2:
    // turn the rod so its crest rises dz into the nut's groove at the grip (printed-thread.scad, scan-confirmed).
    dz = posmod(pitch/2 - 0.005 + (grip - rod_z0), pitch);
    phase_fix = -360*dz/pitch;
    off_turns = ceil((len - grip + 0.5)/pitch);       // whole turns until the nut's bottom clears the tip
    rot = 360*off_turns*POSE;  lift = pitch*off_turns*POSE;   // right-hand: CCW from above with +z travel
    module bolt() union() {
        translate([0, 0, -head_t]) cylinder(r=head_r, h=head_t + eps, $fn=6);
        translate([0, 0, rod_z0]) rotate([0, 0, phase_fix])
            threaded_rod(d=d, l=rod_l, pitch=pitch, bevel1=false, bevel2=true, anchor=BOT);
    }
    module nut() translate([0, 0, grip + lift]) rotate([0, 0, rot])
        generic_threaded_nut(nutwidth=nut_af, id=d + 2*clr, h=nut_h, pitch=pitch, profile=profn, shape="hex",
            ibevel=true, anchor=BOT);
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nut();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"bolt\",\"nut\"],\"bear\":[[\"bolt\",\"nut\"]],",
        "\"moves\":[\"nut\"],\"stays\":[\"bolt\"],\"clr\":", clr, ",",
        "\"print\":{\"bolt\":\"+z\",\"nut\":\"+z\"},\"print_accept\":{\"bolt\":{\"kind\":\"overhang\",\"upto\":0.263,\"by\":\"Jacob\",\"date\":\"2026-10-21\",\"why\":\"standing 60 deg ISO thread flanks, 1 point over the line; prints without supports\"}},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("d=", d, " pitch=", pitch, " depth=", depth, " r_min=", r_min, " root_d=", 2*r_min,
        " thread_len=", len, " grip=", grip, " nut_h=", nut_h, " engaged_pitches=", engaged, " nut_id=", d + 2*clr,
        " clr_normal=", clr, " clr_flank_as_radial=", clr/sin(30), " nut_wall=", wall, " wall_lines_0.4=", wall/0.4,
        " head_af=", head_af, " head_t=", head_t, " off_turns=", off_turns, " off_travel=", pitch*off_turns,
        " rot_now=", rot, " lift_now=", lift, " phase_fix=", phase_fix, " fit_verified=0"));
}
printed_bolt_nut(EMIT=true, FACETS=$fn);
