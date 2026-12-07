// T1-15 face-wheel-lantern — cog and rung: a face wheel's cogs drive a lantern's rounds at 90°. mm/deg, 2026-10-17.
// Load: the wheel cog's leading flank -> the round in front of it -> the lantern's discs and hub -> its shaft.
// Source: Betz's Mill, HAER PA-64 (c.1770) sheets 2/4/6: master cog-wheel 60 cogs -> wallower 24 rounds (2.50:1), counter
//   cog-wheel 54 -> trundle 13 (4.15:1), all oak. Defaults: the 60:24 ratio halved to 30:12 at coupon scale, p = 10 mm.
// Wraps BOSL2 cuboid()/cyl()/tube() only. ⚠ gears.scad has crown_gear() (an INVOLUTE face gear for a spur) but no lantern
//   or straight mortised cog: this profile is DERIVED and UNVERIFIED, as T1-07's was. Wheel axis +Z (face at z=0, cogs up);
//   lantern axis +X at y=0, z=zL, crossing the wheel's axis.
// ⚠ MEASURED by the gate (-D REST scan, bear distance): a round travels r·sin(psi) along a cog that moves rho·theta, equal only
//   at the pitch radius, so the running clearance is NOT the nominal 1.25 mm a side: it runs 0.20–0.78 mm (12 sampled angles), TIGHTEST 0.197
//   on the leading flank near the cog's OUTER end, 8.0° of wheel past cog-on-axis (0.75 mm at cog-on-axis). REST = that pose,
//   so the bear check sits where the mesh is tightest. PHASE 14.5° (lantern at wheel 0) was found by scan: half a round pitch
//   (15°) leaves 0.38 mm on both flanks and contact on neither. 181 poses over 3 pitches (0.2° steps): no intersection.
// POSE 0..1 turns the wheel SWEEP_PITCHES cog pitches from REST; the lantern turns N/n times as far, about +X. Back-drives.
// Print: wheel on its back face (+z build), cogs up; lantern on its outer disc (-x build), rounds vertical. Shafts are bought.
// Timing marks: a dimple on the +X arm and a hole in the lantern's outer disc, since a turned pitch looks identical.
include <BOSL2/std.scad>
eps = 0.01;            // mm cut overshoot / union overlap
N = 30;                // cogs on the face wheel
n = 12;                // rounds on the lantern
p = 10;                // mm pitch, on both pitch circles
cog_h = 7;             // mm cog projection above the face
cog_l = 6;             // mm cog length along the wheel's radius
cog_t = 3.5;           // mm cog thickness along the pitch circle
round_d = 4;           // mm round (rung) diameter
hd = 4.5;              // mm height of the round centres' lowest point over the face: the pitch plane
lr = 14;               // mm clear length of the rounds between the discs
disc_t = 3;            // mm lantern disc thickness
disc_m = 1.5;          // mm disc margin outside the rounds
hub_r = 9;             // mm lantern hub radius between the discs (the shaft's seat, and the top disc's support in print)
plate_t = 5;           // mm wheel plate thickness under the face
rim_m = 2.25;          // mm wheel margin outside the cogs
win_r0 = 12;           // mm arm windows from this radius ...
win_m = 4;             // mm ... to this far inside the cogs
arm_w = 8;             // mm arm width
bore_w = 8;            // mm wheel bore
bore_l = 5;            // mm lantern bore
tenon_f = 0.6;         // round tenon diameter as a fraction of the round's
cap_gap = 0.1;         // mm between the rounds' shoulders and the cap
hole_clr = 0.15;       // mm radial clearance of the cap's holes on the tenons
clr = 0.20;            // mm declared running clearance (the gate's bear tolerance is 1.5 x this)
REST = 8.0;            // deg wheel angle at rest, past cog 0 on +X: the TIGHTEST pose, MEASURED (see header)
PHASE = 14.5;          // deg lantern angle at wheel 0 (round 0 at the bottom = 0): MEASURED (see header)
SWEEP_PITCHES = 3;     // cog pitches the POSE sweep turns the wheel
PART = "all";          // wheel | lantern | cap | all | none | section (2D, for the page)
POSE = 0;              // 0..1, the Drive
$fn = 64;              // facets

function fwl_R(N, p) = N * p / (2 * PI);
function fwl_r(n, p) = n * p / (2 * PI);
function fwl_zL(n, p, hd) = hd + fwl_r(n, p);
function fwl_wheel_deg(pose, N, rest, pitches) = rest + pose * pitches * 360 / N;
function fwl_lantern_deg(pose, N, n, rest, phase, pitches) = phase + (N / n) * fwl_wheel_deg(pose, N, rest, pitches);

module fwl_wheel(N=N, p=p, cog_h=cog_h, cog_l=cog_l, cog_t=cog_t, plate_t=plate_t, rim_m=rim_m, win_r0=win_r0, win_m=win_m,
                 arm_w=arm_w, bore_w=bore_w, deg=0, mark=true, eps=eps, FACETS=$fn) {
    R = fwl_R(N, p); ro = R + cog_l / 2 + rim_m; wr1 = R - cog_l / 2 - win_m;
    zrot(deg) difference() {
        union() {
            down(plate_t / 2) cyl(r=ro, h=plate_t, $fn=4 * FACETS);
            for (k = [0:N-1]) zrot(k * 360 / N) translate([R, 0, (cog_h - eps) / 2]) cuboid([cog_l, cog_t, cog_h + eps]);
        }
        cyl(d=bore_w, h=2 * plate_t + 4 * eps, $fn=FACETS);
        // four windows leave four arms on the axes: the annulus win_r0..wr1, less two bars through the centre
        down(plate_t / 2) difference() {
            tube(or=wr1, ir=win_r0, h=plate_t + 4 * eps, $fn=4 * FACETS);
            for (a = [0, 90]) zrot(a) cuboid([2 * wr1 + 4, arm_w, plate_t + 8 * eps]);
        }
        if (mark) translate([(win_r0 + wr1) / 2, 0, -0.8 / 2 + eps]) cyl(d=2.4, h=0.8 + eps, $fn=24);   // the arm on +X carries the dimple
    }
}

// The lantern is two printed parts, as a wooden one is framed: the BODY (outer disc, rounds, hub) and the CAP (the inner disc),
// the rounds' and hub's tenons through it. Printed whole, the second disc is a 4.8 mm ledge over the gaps between the rounds
// (gate 7 failed it, 2026-10-17); as a cap it prints flat and the body prints with nothing over air.
module fwl_lantern(N=N, n=n, p=p, round_d=round_d, hd=hd, lr=lr, disc_t=disc_t, disc_m=disc_m, hub_r=hub_r, bore_l=bore_l,
                   tenon_f=tenon_f, cap_gap=cap_gap, hole_clr=hole_clr, which="body",
                   deg=0, mark=true, stub=0, stub_d=0, eps=eps, FACETS=$fn) {
    R = fwl_R(N, p); r = fwl_r(n, p); zL = fwl_zL(n, p, hd); rd = r + round_d / 2 + disc_m;
    td = tenon_f * round_d; sr = hub_r - 3;       // round tenon diameter; hub spigot radius
    x0 = -lr / 2;                                  // the rounds' shoulders, where the cap sits
    tl = disc_t - 0.3;                             // tenon length: 0.3 short of the cap's outer face
    up(zL) right(R) xrot(deg) {
        if (which == "body") difference() {
            union() {
                right(lr / 2 + disc_t / 2) xcyl(r=rd, h=disc_t, $fn=2 * FACETS);
                for (k = [0:n-1]) xrot(k * 360 / n) down(r) {
                    right(eps / 2) xcyl(d=round_d, h=lr + eps, $fn=FACETS / 2);
                    right(x0 - tl / 2 + eps) xcyl(d=td, h=tl + 2 * eps, $fn=FACETS / 2);
                }
                right(eps / 2) xcyl(r=hub_r, h=lr + eps, $fn=FACETS);
                right(x0 - tl / 2 + eps) xcyl(r=sr, h=tl + 2 * eps, $fn=FACETS);
                if (stub > 0) right(lr / 2 + disc_t + stub / 2 - eps) xcyl(d=stub_d, h=stub + eps, $fn=FACETS);
            }
            if (stub <= 0) xcyl(d=bore_l, h=lr + 2 * disc_t + 4 * eps, $fn=FACETS);   // through both ends (2026-10-17: it stopped 0.13 mm short of the outer face — gate 7 saw the skin)
            if (mark) translate([lr / 2 + disc_t / 2, 0, -(hub_r + (r - round_d / 2 - hub_r) / 2)]) xcyl(d=2, h=disc_t + 4 * eps, $fn=16);
        }
        if (which == "cap") right(x0 - cap_gap - disc_t / 2) difference() {
            xcyl(r=rd, h=disc_t, $fn=2 * FACETS);
            for (k = [0:n-1]) xrot(k * 360 / n) down(r) xcyl(d=td + 2 * hole_clr, h=disc_t + 4 * eps, $fn=FACETS / 2);
            xcyl(r=sr + hole_clr, h=disc_t + 4 * eps, $fn=FACETS);
        }
    }
}

wdeg = fwl_wheel_deg(POSE, N, REST, SWEEP_PITCHES);
ldeg = fwl_lantern_deg(POSE, N, n, REST, PHASE, SWEEP_PITCHES);
if (PART == "wheel" || PART == "all") fwl_wheel(deg=wdeg);
if (PART == "lantern" || PART == "all") fwl_lantern(deg=ldeg, which="body");
if (PART == "cap" || PART == "all") fwl_lantern(deg=ldeg, which="cap");
// The page's section: the solid cut on the lantern's mid-plane (x = R), looking along the lantern's axis toward the wheel's
// centre — rounds as circles, cogs as their cross-sections. Not a part (not in the MANIFEST): exported to SVG for the page.
if (PART == "section") projection(cut=true) yrot(-90) left(fwl_R(N, p)) {
    fwl_wheel(deg=wdeg); fwl_lantern(deg=ldeg, which="body"); fwl_lantern(deg=ldeg, which="cap"); }

R_ = fwl_R(N, p); r_ = fwl_r(n, p);
echo("MANIFEST", str("{\"parts\":[\"wheel\",\"lantern\",\"cap\"],\"bear\":[[\"wheel\",\"lantern\"],[\"lantern\",\"cap\"]],",
    "\"moves\":[\"wheel\",\"lantern\",\"cap\"],\"stays\":[],\"clr\":", clr, ",",
    "\"print\":{\"wheel\":\"+z\",\"lantern\":\"-x\",\"cap\":\"-x\"}}"));
echo("DERIVED", str("N=", N, " n=", n, " ratio=", N / n, " pitch=", p, " R=", R_, " r=", r_, " zL=", fwl_zL(n, p, hd),
    " backlash_nominal=", (p - cog_t - round_d) / 2, " clr_min=0.197 clr_max=0.78 clr_min_at=", REST, " phase=", PHASE,
    " od_wheel=", 2 * (R_ + cog_l / 2 + rim_m), " od_lantern=", 2 * (r_ + round_d / 2 + disc_m),
    " lantern_len=", lr + 2 * disc_t, " sweep_deg=", SWEEP_PITCHES * 360 / N, " lantern_sweep_deg=", SWEEP_PITCHES * 360 / n,
    " wheel_deg=", wdeg, " lantern_deg=", ldeg, " cog_h=", cog_h, " cog_l=", cog_l, " cog_t=", cog_t, " round_d=", round_d,
    " backdrives=1 mill_60_24=2.5 mill_54_13=", 54 / 13, " mill_total=", 60 / 24 * 54 / 13));
