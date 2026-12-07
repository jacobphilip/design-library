// T1-24 sliding-bearing-engage — a lantern thrown out of mesh by sliding its shaft's bearing block. mm/deg, 2026-10-17 (round 2).
// Source: Betz's Mill, HAER PA-64 sheet 6 details A/B: "the bearing block adjustment lever would be pushed forward. The bearing block
//   would then slide forward and engage the wallower to the master cog-wheel ... pulling the lever backward would disengage them";
//   the block slides in a trench in the spur block, the lever pivots on a fulcrum pin on a bracket at its foot, and a wedge-shaped
//   LOCKING BLOCK with a knob is dropped in behind it ("prevents slippage due to vibration"); only with the wheel stopped.
// Frame as in the mill: the wheel on edge, its axis +Y (face at y=0, cogs toward +Y); the lantern's axis +X at z=0. The block
//   SLIDES along +Y, the wheel's axis, so the rounds withdraw axially out of the cog field (round 1 lifted it: wrong — corrected).
// POSE 0 = ENGAGED AND LOCKED (running: the bear check measures the mesh's 0.197 mm); 0..0.3 the wedge is lifted out (+Z);
//   0.3..1 the lever slides block, shaft, lantern and cap SLIDE = 7.5 mm away from the face: rounds CLEAR = 3.0 mm past the cog tips.
//   The coupon's shaft is carried whole by the block; in the mill it pivots on its far bearing (the record's 3¾ in throw).
// Load, running: the mesh's separating force on the lantern -> shaft -> block -> wedge -> the stop's inclined face (1:10).
// Lever: a second-class lever, pin at its foot, peg at lev_a into a slot in the block, handle at lev_h: ratio = lev_h / lev_a.
// Wraps BOSL2 cuboid()/cyl() and T1-15's modules (turned on edge). UNVERIFIED: the wedge holding under vibration; every fit.
// Print: guide, block and wedge on their bottoms (+z); lever on its outer face (-x), peg up; wheel on its back (+y); lantern, cap as T1-15.
// Bought: the 5 mm shaft (a purchase) and an M3 screw for the fulcrum pin (stock), each drawn 0.05 mm under nominal.
use <../face-wheel-lantern/face-wheel-lantern.scad>
include <BOSL2/std.scad>
eps = 0.01;            // mm cut overshoot / union overlap
clr = 0.20;            // mm running / sliding clearance
N = 30; n = 12; p = 10; hd = 4.5;   // T1-15's defaults, restated for the derived numbers (its modules use their own)
cog_h = 7; round_d = 4;             // T1-15's cog projection and round diameter
REST = 8.0; PHASE = 14.5;           // T1-15's rest pose: the wheel stopped where its mesh is tightest
lr = 14; disc_t = 3;                // T1-15's lantern clear length and disc thickness
CLEAR = 3.0;           // mm the rounds stand past the cog tips when thrown out — the declared margin
shaft_d = 5;           // mm the counter shaft through the lantern's bore — BOUGHT (a 5 mm rod; not stock)
shaft_in = 3;          // mm of it lying in the block's bearing notch
DRAW_CLR = 0.05;       // mm radial: a bought envelope seated face-on-face is drawn this much under nominal (SOLID-SPEC)
blk_x0 = 12;           // mm block's -X face past the lantern's centre (its outer disc ends at 10)
blk_t = 10;            // mm block along X
blk_w = 16;            // mm block along Y (the slide)
blk_z0 = -10;          // mm block bottom ...
blk_z1 = 6;            // mm ... and top (the shaft's axis at z = 0)
beam_d = 8;            // mm spur block depth under the trench floor
rail_h = 4;            // mm trench walls (rails) over its floor
wd_t0 = 8;             // mm wedge thickness along Y at its foot ...
wd_tap = 0.1;          // ... growing this much per mm up (1:10)
stop_t = 6;            // mm the stop behind the wedge
lev_a = 12;            // mm fulcrum pin to peg
lev_h = 45;            // mm fulcrum pin to handle end
lev_t = 3.2;           // mm lever thickness along X
lev_w = 4;             // mm lever bar width
peg_d = 3;             // mm the lever's peg into the block's slot
pin_d = 3;             // mm fulcrum pin: an M3 screw's shank (stock), BOUGHT
b0 = -17;              // deg lever from vertical, engaged (top forward, toward the wheel)
W1 = 0.3;              // POSE where the wedge is out and the slide begins
PART = "all";          // wheel | lantern | cap | shaft | block | guide | wedge | lever | pin | all | none | section (2D)
POSE = 0;              // 0 engaged and locked .. 1 thrown out
$fn = 64;

R = N * p / (2 * PI); r = n * p / (2 * PI); zL = hd + r;   // zL: the lantern's axis, in front of the face (y)
SLIDE = cog_h - (hd - round_d / 2) + CLEAR;                  // the rounds' near edge from hd - d/2 to past the cog tips
b1 = asin(SLIDE / lev_a + sin(b0));
bx0 = R + blk_x0; bx1 = bx0 + blk_t;
by0 = zL - blk_w / 2; by1 = zL + blk_w / 2;                 // block, engaged
ft = blk_z0 - clr;                                           // trench floor
gx0 = R + 10.5; gx1 = bx1 + clr + 1.8;                       // spur block, X
wy0 = by1 + clr;                                             // wedge front face
wf = function(z) wy0 + wd_t0 + wd_tap * (z - blk_z0);        // wedge back face (inclined)
ys1 = wf(blk_z1 + 2) + clr + stop_t;                         // spur block's far end
lx0 = gx1 + clr;                                             // lever's inner face
yp = zL - lev_a * sin(b0); zp = ft - beam_d / 2;             // fulcrum pin: the peg at the block's mid-length, engaged
WUP = blk_z1 - blk_z0 + 3;                                   // wedge lift
lf = POSE <= W1 ? 0 : (POSE - W1) / (1 - W1);
b = b0 + (b1 - b0) * lf;
slide = lev_a * (sin(b) - sin(b0));
wup = POSE <= W1 ? WUP * POSE / W1 : WUP;
ldeg = PHASE + (N / n) * REST;
pz = [zp + lev_a * min(cos(b0), cos(b1)), zp + lev_a];       // the peg's height range over the stroke
assert(pz[0] - peg_d / 2 > ft + rail_h + 1, "the peg would foul the rail");
assert(bx0 + shaft_in + clr + 3 < bx1 - 2.7, "the slot would meet the bearing notch");

module on_edge() rotate([-90, 0, 0]) children();              // T1-15's frame (wheel axis +Z) turned so the wheel stands on edge
module sbe_wheel() on_edge() fwl_wheel(deg=REST);
module sbe_lantern(which) back(slide) on_edge() fwl_lantern(deg=ldeg, which=which);
module sbe_shaft() back(slide) translate([R - lr / 2 - disc_t - 3, zL, 0]) xcyl(d=shaft_d - 2 * DRAW_CLR, h=lr / 2 + disc_t + 3 + blk_x0 + shaft_in, anchor=LEFT, $fn=32);
module sbe_block() back(slide) difference() {
    translate([bx0, by0, blk_z0]) cube([blk_t, blk_w, blk_z1 - blk_z0]);
    // the counter shaft's bearing: a notch open on top, round at the bottom (the record's "counter shaft bearing (wood)")
    translate([bx0 - eps, zL, 0]) xcyl(d=shaft_d + 2 * clr, h=shaft_in + clr + eps, anchor=LEFT, $fn=32);
    translate([bx0 - eps, zL - shaft_d / 2 - clr, 0]) cube([shaft_in + clr + eps, shaft_d + 2 * clr, blk_z1 + eps]);
    // the lever's peg slot in the +X face: the peg's diameter + 2 clr along Y, its height range + 2 clr along Z
    translate([bx1 - 2.7, zL - peg_d / 2 - clr, pz[0] - peg_d / 2 - clr]) cube([2.7 + eps, peg_d + 2 * clr, pz[1] - pz[0] + peg_d + 2 * clr]);
}
module sbe_wedge() up(wup) {
    hull() for (x = [bx0, bx1 - eps]) translate([x, 0, 0]) rotate([90, 0, 90]) linear_extrude(height=eps)
        polygon([[wy0, blk_z0], [wf(blk_z0), blk_z0], [wf(blk_z1), blk_z1], [wy0, blk_z1]]);
    translate([(bx0 + bx1) / 2, wy0 + wd_t0 / 2 + 0.4, blk_z1 - eps]) cyl(d=4, h=3 + eps, anchor=BOT, $fn=24);   // the knob
}
module sbe_guide() difference() {
    union() {
        translate([gx0, by0 - 6, ft - beam_d]) cube([gx1 - gx0, ys1 - (by0 - 6), beam_d]);                          // spur block
        // rails and stop stand eps inside the spur block's outline, so no face of theirs lies in one of its faces (the manifold rule)
        for (x = [[gx0 + eps, bx0 - clr], [bx1 + clr, gx1 - eps]]) translate([x[0], by0 - 6 + eps, ft - eps]) cube([x[1] - x[0], ys1 - (by0 - 6) - 4 * eps, rail_h + eps]);  // rails, their far ends inside the stop
        hull() for (x = [gx0 + 2 * eps, gx1 - 3 * eps]) translate([x, 0, 0]) rotate([90, 0, 90]) linear_extrude(height=eps)   // the stop
            polygon([[wf(ft) + clr, ft - eps], [ys1 - eps, ft - eps], [ys1 - eps, blk_z1 + 2], [wf(blk_z1 + 2) + clr, blk_z1 + 2]]);
    }
    // the pin's hole, a teardrop (45° to a point on top) so its blind roof prints without a ledge (gate 7, 2026-10-17)
    translate([gx1 - 6, yp, zp]) rotate([90, 0, 90]) linear_extrude(height=6 + 1)
        hull() { circle(d=pin_d + 2 * clr, $fn=32); back((pin_d / 2 + clr) * sqrt(2)) square(0.02, center=true); }
}
module sbe_lever() translate([lx0, yp, zp]) xrot(-b) {
    rotate([90, 0, 90]) linear_extrude(height=lev_t) difference() {
        union() { circle(d=pin_d + 2 * clr + 5, $fn=32); translate([-lev_w / 2, 0]) square([lev_w, lev_h]); back(lev_h) circle(d=lev_w + 1, $fn=24); }
        circle(d=pin_d + 2 * clr, $fn=32);
    }
    translate([bx1 - 2.4 - lx0, 0, lev_a]) xcyl(d=peg_d, h=lx0 - (bx1 - 2.4) + eps, anchor=LEFT, $fn=24);           // the peg, into the block
}
module sbe_pin() translate([gx1 - 5.5, yp, zp]) xcyl(d=pin_d - 2 * DRAW_CLR, h=5.5 + clr + lev_t + 1.5, anchor=LEFT, $fn=32);

if (PART == "wheel" || PART == "all") sbe_wheel();
if (PART == "lantern" || PART == "all") sbe_lantern("body");
if (PART == "cap" || PART == "all") sbe_lantern("cap");
if (PART == "shaft" || PART == "all") sbe_shaft();
if (PART == "block" || PART == "all") sbe_block();
if (PART == "guide" || PART == "all") sbe_guide();
if (PART == "wedge" || PART == "all") sbe_wedge();
if (PART == "lever" || PART == "all") sbe_lever();
if (PART == "pin" || PART == "all") sbe_pin();
// The page's section: all parts cut level at z = -2 (through the shaft and the lever's peg), seen from above. Not a part: SVG.
if (PART == "section") projection(cut=true) up(2) {
    sbe_wheel(); sbe_lantern("body"); sbe_lantern("cap"); sbe_shaft(); sbe_block(); sbe_guide(); sbe_wedge(); sbe_lever(); sbe_pin(); }

echo("MANIFEST", str("{\"parts\":[\"wheel\",\"lantern\",\"cap\",\"shaft\",\"block\",\"guide\",\"wedge\",\"lever\",\"pin\"],",
    "\"bear\":[[\"wheel\",\"lantern\"],[\"lantern\",\"cap\"],[\"lantern\",\"shaft\"],[\"shaft\",\"block\"],[\"block\",\"guide\"],[\"block\",\"wedge\"],[\"wedge\",\"guide\"],[\"lever\",\"block\"],[\"lever\",\"pin\"],[\"pin\",\"guide\"]],",
    "\"moves\":[\"wedge\",\"block\",\"lantern\",\"cap\",\"shaft\",\"lever\"],\"stays\":[\"wheel\",\"guide\",\"pin\",\"wedge\",\"block\",\"lantern\",\"cap\",\"shaft\",\"lever\"],",
    "\"motion_windows\":{\"wedge_moves\":[0,", W1, "],\"wedge_stays\":[[", W1, ",1]],",
    "\"block_stays\":[[0,", W1, "]],\"block_moves\":[", W1, ",1],\"lantern_stays\":[[0,", W1, "]],\"lantern_moves\":[", W1, ",1],",
    "\"cap_stays\":[[0,", W1, "]],\"cap_moves\":[", W1, ",1],\"shaft_stays\":[[0,", W1, "]],\"shaft_moves\":[", W1, ",1],",
    "\"lever_stays\":[[0,", W1, "]],\"lever_moves\":[", W1, ",1]},",
    "\"bought\":[\"shaft\",\"pin\"],\"clr\":", clr, ",",
    "\"print\":{\"wheel\":\"+y\",\"lantern\":\"-x\",\"cap\":\"-x\",\"block\":\"+z\",\"guide\":\"+z\",\"wedge\":\"+z\",\"lever\":\"-x\"}}"));
echo("DERIVED", str("slide=", SLIDE, " slide_now=", slide, " clear=", CLEAR, " clear_now=", slide - (cog_h - (hd - round_d / 2)),
    " b0=", b0, " b1=", b1, " b_now=", b, " lever_a=", lev_a, " lever_h=", lev_h, " lever_ratio=", lev_h / lev_a,
    " handle_travel=", lev_h * (sin(b1) - sin(b0)), " wedge_lift=", WUP, " wedge_up_now=", wup, " wedge_taper=", wd_tap,
    " wedge_t0=", wd_t0, " W1=", W1, " locked=", POSE == 0 ? 1 : 0, " in_mesh=", slide < cog_h - (hd - round_d / 2) ? 1 : 0,
    " R=", R, " r=", r, " zL=", zL, " yp=", yp, " zp=", zp, " lx0=", lx0, " ratio=", N / n, " clr=", clr,
    " wheel_deg=", REST, " lantern_deg=", ldeg));
