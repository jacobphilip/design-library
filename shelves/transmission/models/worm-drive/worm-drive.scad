// T1-09 worm-drive — 30:1 single-start reduction; authoritative mm/degrees.
// Load: worm helical flank -> enveloping wheel flank -> output bore; frame takes worm thrust.
// BOSL2 gears.scad worm(), worm_gear(), worm_dist(); both parts share ALL cutting parameters.
// Source: lead=asin(module*starts/pitch_diameter), NOT atan(module*starts/diameter).
// CHOICE: normal module 2, 40 mm worm pitch diameter, one start, 30 wheel teeth, right handed.
// Self-locking is a FRICTION claim: simple Coulomb model requires mu_effective>tan(lead).
// Geometry permits self-locking; back-driving remains possible below that friction threshold.
// No friction coefficient was measured; this is not a certified lifting brake.
// MEASURED before fix (session, 2026-09-22): 209-212 mm^3 intersection at all 12 poses.
// Source fix: single-start +X mate needs quarter-wheel-pitch phase (3 degrees), not 6.
// Printed worms wear fast: choose the harder material for the WORM, a replaceable softer wheel.
// Print the worm lying, axis horizontal (Jacob, 2026-10-12); wheel flat. Inspect throat overhangs.
// Backlash 0.20 mm on each part; external shafts, thrust bearings and retention are required.
// MEASURED local echo: lead 2.86598 degrees, centres 50.0376 mm, corrected phase 3 degrees.
// UNVERIFIED after fix: mesh/clearance (gate >=121 poses), wear, friction and self-locking.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm cut overshoot / union overlap
m = 2;                  // mm normal module
starts = 1;             // count
teeth = 30;             // count
worm_d = 40;            // mm pitch diameter (not outside diameter)
worm_l = 36;            // mm axial length
pa = 20;                // degrees normal pressure angle
arc = 40;               // degrees wheel throat wrap
crowning = 0.1;         // mm virtual cutter oversize
backlash = 0.20;        // mm tooth thinning on each part
clearance = 0.5;        // mm tooth-root clearance
shift = 0;              // dimensionless wheel profile shift
worm_bore = 5;          // mm round bore
wheel_bore = 8;         // mm round bore
mark_d = 0.7;           // mm blind witness depth
PART = "all";           // worm | wheel | all | none
POSE = 0;               // fraction of one worm revolution
$fn = 128;              // facets
lead_angle = asin(m*starts/worm_d);
lead = PI*m*starts/cos(lead_angle);
ratio = teeth/starts;
dist = worm_dist(d=worm_d,mod=m,starts=starts,teeth=teeth,
    profile_shift=shift,pressure_angle=pa);
wheel_pr = pitch_radius(mod=m,teeth=teeth,helical=lead_angle);
// Use function with the SAME starts/shift/backlash; thickness helper omits those arguments.
wheel_t = worm_gear(mod=m,teeth=teeth,worm_diam=worm_d,worm_starts=starts,
    worm_arc=arc,crowning=crowning,pressure_angle=pa,backlash=backlash,
    clearance=clearance,profile_shift=shift,slices=24,get_thickness=true);
// BOSL2 gears.scad:2808-2812: at local +X, u=1/4, so the worm crest is at
// axial -lead/4. xrot(-90) maps this to world -Y, exactly like orient=BACK.
// The wheel's teeth start on +Y (3250-3253); with 30 teeth its phase-zero gap
// is at -X. Shift that gap toward -Y by a quarter pitch to meet this one-start worm.
// The half-pitch +X example (453-467) uses TWO starts; its phase is not ours.
phase = 90*starts/teeth;
assert(POSE>=0 && POSE<=1 && starts==1 && teeth==30 && worm_d>m*starts);
assert(worm_bore/2+2< worm_d/2-m-clearance && worm_l>4*m);
module worm_drive_worm(pose=0) {
    xrot(-90) zrot(360*pose) difference() {
        worm(mod=m,d=worm_d,l=worm_l,starts=starts,left_handed=false,
            pressure_angle=pa,backlash=backlash,clearance=clearance);
        cyl(d=worm_bore,h=worm_l+2*eps);
        translate([worm_bore/2+3,0,worm_l/2+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
module worm_drive_wheel(pose=0) {
    right(dist) zrot(phase+360*pose/ratio) difference() {
        worm_gear(mod=m,teeth=teeth,worm_diam=worm_d,worm_starts=starts,
            worm_arc=arc,crowning=crowning,left_handed=false,pressure_angle=pa,
            backlash=backlash,clearance=clearance,profile_shift=shift,slices=24);
        cyl(d=wheel_bore,h=wheel_t+2*eps);
        translate([wheel_bore/2+3,0,wheel_t/2+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
if(PART=="worm" || PART=="all") worm_drive_worm(POSE);
if(PART=="wheel" || PART=="all") worm_drive_wheel(POSE);
echo("MANIFEST",str("{\"parts\":[\"worm\",\"wheel\"],\"bear\":[[\"worm\",\"wheel\"]],",
    "\"moves\":[\"worm\",\"wheel\"],\"stays\":[],",
    // 2026-10-12, Jacob: print the worm LYING (axis horizontal), reversing 2026-09-23's "standing": clean
    // flanks instead of drooping lower ones. Build direction +z, the worm as modelled (axis along Y).
    "\"print\":{\"worm\":\"+z\"},",
    "\"clr\":",backlash,"}"));
echo("DERIVED",str("ratio=",ratio," starts=",starts," teeth=",teeth," module=",m,
    " lead_angle_deg=",lead_angle," lead_mm=",lead," worm_pitch_diameter=",worm_d,
    " wheel_pitch_diameter=",2*wheel_pr," centres=",dist," wheel_thickness=",wheel_t,
    " worm_sweep=360 wheel_sweep=",360/ratio," phase=",phase," backlash=",backlash,
    " mu_effective_threshold=",tan(lead_angle),
    " backdrives=conditional self_locking_requires_mu_effective_above_threshold",
    " friction_measured=0 self_locking_verified=0 harder_print=worm mesh_gate_run=0"));
