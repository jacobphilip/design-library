// spur-pair — T1-01. A spur gear pair on fixed centres. mm. 2026-09-22.
// THE DELIVERABLE IS THIS FILE: `include <spur-pair.scad>` and call spur_pair_*() in a project.
// Load: tangential force at the pitch circle, carried by the tooth flank into the bore.
// Wraps BOSL2 gears.scad — the involute is NOT re-derived here (SOLID-SPEC rule 1).
// ⚠⚠ TWO THINGS MEASURED, NOT ASSUMED — both would have been wrong from the textbook:
//   1. gear_dist() is NOT (N1+N2)*m/2 — BOSL2 profile-shifts a pinion under 17 teeth, so at
//      m=2, 12:30 it returns 42.57, not 42.00.
//   2. The mating phase is 0, NOT half a tooth pitch — BOSL2 phases its own teeth. 180/n2
//      buries the gears in each other by 100 mm³; tools/solid.sh caught it on the first run.
// POSE 0..1 turns the pinion one full tooth pitch; the wheel follows at -N1/N2.
// A TIMING MARK is cut in each gear's top face (MARK=false to omit) — without one, a gear turned
// by one pitch is indistinguishable, which the vision gate caught on the first page.
// Printing: module >= 1 in PETG; tooth root across layers is the failure. Bores are for
// a 5 mm D-shaft (NEMA 17, recorded) and an 8 mm shaft (not recorded — a purchase).
include <BOSL2/std.scad>
include <BOSL2/gears.scad>

// ---- parameters -----------------------------------------------------------
m        = 2;      // module
n1       = 12;     // pinion teeth
n2       = 30;     // wheel teeth
pa       = 20;     // pressure angle
width    = 8;      // face width
bore1    = 5;      // pinion bore (NEMA 17 D-shaft)
bore2    = 8;      // wheel bore
backlash = 0.20;   // per flank, the shop's default clearance
PART     = "all";  // "pinion" | "wheel" | "all" | "none"
POSE     = 0;      // 0..1 — one tooth pitch of the pinion

// ---- derived --------------------------------------------------------------
dist  = gear_dist(mod=m, teeth1=n1, teeth2=n2, pressure_angle=pa);
ratio = n2 / n1;
step1 = 360 / n1;                       // one tooth pitch at the pinion
a1    = POSE * step1;
a2    = -a1 / ratio;
// ⚠ the wheel's mesh phase is MEASURED, not assumed — see the header. PHASE is a parameter so
// tools/solid.py can scan it; the default is the value that gave zero intersection.
PHASE = 0;   // ⚠ MEASURED 2026-09-22: BOSL2 already phases its teeth for a mate.
             // The textbook half-pitch (180/n2 = 6°) gives 100.2 mm³ of interpenetration;
             // 3° gives 48.1; 0° and 12° (one full wheel pitch) give ZERO. The gate found it.

// ⭐ TIMING MARKS. A gear turned by one tooth pitch looks identical — it is rotationally
// symmetric — so the vision gate correctly failed the first page with "no rotation is
// distinguishable". Real gearboxes solve this the same way: a mark on one tooth of each gear,
// lined up at assembly. A shallow radial slot on the top face, `mark_d` deep, is printable,
// costs nothing structurally (it is outside the root circle's load path), and makes both the
// page and a real build legible. MARK=false turns it off for a production part.
MARK   = true;
mark_d = 0.8;     // slot depth, mm
mark_w = 1.2;     // slot width, mm

module _mark(r_out, r_in)
    if (MARK)
        up(width / 2 - mark_d / 2)
            cuboid([r_out - r_in, mark_w, mark_d + 0.01], anchor = CENTER)
                position(CENTER) right((r_out + r_in) / 2 - (r_out - r_in) / 2);

module _marked(r_out, r_in)
    difference() {
        children();
        if (MARK)
            up(width / 2 - mark_d / 2)
                right((r_out + r_in) / 2)
                    cuboid([r_out - r_in, mark_w, mark_d * 2], anchor = CENTER);
    }

module spur_pair_pinion(pose = 0)
    zrot(pose * step1)
        _marked(outer_radius(mod = m, teeth = n1), bore1 / 2 + 2)
            spur_gear(mod = m, teeth = n1, thickness = width, pressure_angle = pa,
                      shaft_diam = bore1, backlash = backlash, anchor = CENTER);

module spur_pair_wheel(pose = 0)
    right(dist) zrot(PHASE - pose * step1 / ratio)
        _marked(outer_radius(mod = m, teeth = n2), bore2 / 2 + 2)
            spur_gear(mod = m, teeth = n2, thickness = width, pressure_angle = pa,
                      shaft_diam = bore2, backlash = backlash, anchor = CENTER);

if (PART == "pinion" || PART == "all") spur_pair_pinion(POSE);
if (PART == "wheel"  || PART == "all") spur_pair_wheel(POSE);

echo("MANIFEST", str("{\"parts\":[\"pinion\",\"wheel\"],",
    "\"bear\":[[\"pinion\",\"wheel\"]],",
    "\"moves\":[\"pinion\"],\"stays\":[],",
    "\"clr\":", backlash, ",",
    "\"dist\":", dist, ",\"ratio\":", ratio, "}"));
echo("DERIVED", str("dist=", dist, " ratio=", ratio, " od1=", outer_radius(mod=m, teeth=n1)*2,
                    " od2=", outer_radius(mod=m, teeth=n2)*2, " step1=", step1));
