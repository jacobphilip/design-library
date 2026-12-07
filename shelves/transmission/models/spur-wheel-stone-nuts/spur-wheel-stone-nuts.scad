// T1-16 spur-wheel-stone-nuts — one great spur wheel driving two stone nuts round its rim; module 1.5, 45:10 twice. mm/deg, 2026-10-17.
// Load: the wheel's tooth flank -> each nut's flank -> the nut's square bore -> its stone spindle. Both nuts are driven at once, in parallel.
// Source: Peirce Mill, HABS DC-22 (1990), sheet 3 reflected ceiling plan: a 6-armed spur wheel of 85 cogs on the upright shaft driving
//   two 19-tooth nuts 146.5 deg apart round it as measured (the assembly sets them 148.2 deg: 35 wheel pitches, so both mesh in phase) (4.47:1). Coupon: 45:10 (4.5:1), the nuts 144 deg apart (18 wheel pitches) so both mesh
//   at the same phase, as the assembly sets them. The mill's cogs are wooden, mortised through the rim's edge (row A6-94); here the
//   wheel is one printed piece and the teeth are BOSL2's involute — the profile a millwright dressed by eye is UNVERIFIED.
// Wraps BOSL2 spur_gear, gear_dist. Wheel at the origin; tooth centres start on +Y (BOSL2), phases put a wheel tooth on each nut's
//   centre line and a nut gap opposite it. POSE 0..1 turns the wheel 3 pitches; each nut turns -N/n times as far (both reverse).
// MEASURED: nothing yet beyond what solid.sh reports (bear distance, intersection volume, travel); see review/.
// Back-drives. Print every part flat, +Z up; the wheel's arms leave six windows, so it prints without supports. The nuts' square bores
//   take a bought 5 mm square (or a printed one); the wheel's round bore an 8 mm shaft.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;            // mm Boolean overshoot
m = 1.5;               // mm module
N = 45;                // wheel teeth (the mill's 85)
n = 10;                // nut teeth (the mill's 19)
pa = 20;               // deg pressure angle
width = 8;             // mm face width
backlash = 0.20;       // mm tooth thinning per gear
gapdeg = 144;          // deg between the two nuts round the wheel: a whole number of wheel pitches (18 x 8)
rim = 5;               // mm rim depth inside the tooth roots
arms = 6;              // compass arms (the mill's six)
arm_w = 6;             // mm arm width
hub_r = 9;             // mm hub radius
bore_w = 8;            // mm wheel bore (the upright shaft)
bore_n = 5;            // mm nut bore, square (the stone spindle)
SWEEP_PITCHES = 3;     // wheel pitches the POSE sweep turns
PART = "all";          // wheel | nut_a | nut_b | all | none
POSE = 0;              // 0..1
$fn = 96;

d = gear_dist(mod=m, teeth1=N, teeth2=n, pressure_angle=pa);
th_a = 0; th_b = -gapdeg;                               // the nuts' bearings from the wheel's centre
ph_w = -90;                                             // a wheel tooth on +X (th_a), so also on th_b (a whole pitch count away)
ph_n = function(th) th + 90 - 180 / n;                  // the nut's tooth (from +Y) rotated so a GAP faces the wheel along th + 180
wdeg = 360 * SWEEP_PITCHES / N * POSE;
assert(abs(gapdeg / (360 / N) - round(gapdeg / (360 / N))) < 1e-6, "the nuts must sit a whole number of wheel pitches apart");

module stone_nut_wheel(deg=0) {
    rr = root_radius(mod=m, teeth=N, pressure_angle=pa);
    zrot(ph_w + deg) difference() {
        spur_gear(mod=m, teeth=N, thickness=width, pressure_angle=pa, backlash=backlash);
        cyl(d=bore_w, h=width + 2 * eps);
        // the rim is left rim deep inside the roots; six windows leave the hub and six arms
        difference() {
            cyl(r=rr - rim, h=width + 4 * eps);
            cyl(r=hub_r, h=width + 8 * eps);
            for (k = [0:arms - 1]) zrot(k * 360 / arms) right((rr - rim) / 2) cuboid([rr - rim + 2, arm_w, width + 8 * eps]);
        }
    }
}
module stone_nut(th, deg=0) {
    translate([d * cos(th), d * sin(th), 0]) zrot(ph_n(th) - deg * N / n) difference() {
        spur_gear(mod=m, teeth=n, thickness=width, pressure_angle=pa, backlash=backlash);
        cuboid([bore_n, bore_n, width + 2 * eps]);
    }
}

if (PART == "wheel" || PART == "all") stone_nut_wheel(wdeg);
if (PART == "nut_a" || PART == "all") stone_nut(th_a, wdeg);
if (PART == "nut_b" || PART == "all") stone_nut(th_b, wdeg);
echo("MANIFEST", str("{\"parts\":[\"wheel\",\"nut_a\",\"nut_b\"],\"bear\":[[\"wheel\",\"nut_a\"],[\"wheel\",\"nut_b\"]],",
    "\"moves\":[\"wheel\",\"nut_a\",\"nut_b\"],\"stays\":[],\"clr\":", backlash, ",",
    "\"print\":{\"wheel\":\"+z\",\"nut_a\":\"+z\",\"nut_b\":\"+z\"}}"));
echo("DERIVED", str("N=", N, " n=", n, " ratio=", N / n, " module=", m, " d=", d, " gapdeg=", gapdeg, " th_b=", th_b,
    " od_wheel=", 2 * outer_radius(mod=m, teeth=N, pressure_angle=pa), " od_nut=", 2 * outer_radius(mod=m, teeth=n, pressure_angle=pa),
    " width=", width, " backlash=", backlash, " sweep_deg=", 360 * SWEEP_PITCHES / N, " nut_sweep_deg=", -360 * SWEEP_PITCHES / n,
    " wheel_deg=", wdeg, " mill_N=85 mill_n=19 mill_ratio=", 85 / 19, " mill_gapdeg=146.5 arms=", arms, " backdrives=1"));
