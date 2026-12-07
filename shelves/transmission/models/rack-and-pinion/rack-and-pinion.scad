// T1-04 rack-and-pinion — authoritative, includable solid; mm, degrees.
// CHOICE: module 2, 16T pinion, 18T rack, 8 mm face, 20 degree pressure angle.
// Load: pinion flank -> rack flank -> backing/foot -> two M4 mounting bolts.
// Wraps BOSL2 rack(), spur_gear(), gear_dist(); automatic pinion profile shift retained.
// Source checked: github.com/BelfrySCAD/BOSL2/blob/master/gears.scad (rack and gear_dist).
// MEASURED: no OpenSCAD or mesh measurements available in this sandbox.
// UNVERIFIED: mating PHASE, library-version agreement, flank gap and full-stroke collisions.
// Spacing comes from gear_dist(teeth2=0), never the nominal pitch radius.
// POSE and page both sweep one revolution; rack travel is exactly PI*m*n.
// Rack spans that travel plus one pitch at each end; foot bolts to a SLIDING carriage.
// Timing slots mark one rack tooth and one pinion tooth; no painted geometry.
// Printing: flat in PETG; inspect tooth roots and ream ISO 273 medium M4 holes to 4.5 mm.
// Gate/export NOT RUN: session must scan phase and sample more than 12 poses for 16 pitches.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
m = 2;                 // mm module
n = 16;                // teeth, pinion
pa = 20;               // degrees
width = 8;             // mm face
bore = 5;              // mm round pinion bore
backlash = 0.20;       // mm tooth thinning in each library part
bottom = 8;            // mm pitch line to rack underside
foot_w = 12;           // mm mounting foot depth
foot_t = 4;            // mm mounting foot thickness
foot_overlap = 2;      // mm overlap with rack backing
hole_d = 4.5;          // mm M4 ISO 273 medium clearance
hole_inset = 9;        // mm from rack ends
mark_w = 1;            // mm witness slot width
mark_d = 0.8;          // mm witness depth
PHASE = 0;             // degrees; candidate, NOT a measured mating phase
eps  = 0.01;           // mm — cuts overshoot by this; never land a face tangent
MARK = true;           // boolean, omit witnesses for production if desired
PART = "all";          // pinion | rack | all | none
POSE = 0;              // fraction of a full revolution
$fn = 96;              // facets for bores
pitch = circular_pitch(mod=m);
travel = PI*m*n;
rack_n = n+2;
rack_l = rack_n*pitch;
dist = gear_dist(mod=m, teeth1=n, teeth2=0, pressure_angle=pa);
od = 2*outer_radius(mod=m, teeth=n, pressure_angle=pa);
foot_y = -bottom-foot_w/2+foot_overlap;
assert(POSE>=0 && POSE<=1 && bottom>m*1.25);
module rack_and_pinion_pinion(pose=0) {
    translate([0,dist,0]) zrot(PHASE+360*pose) difference() {
        spur_gear(mod=m, teeth=n, thickness=width, pressure_angle=pa,
                  shaft_diam=bore, backlash=backlash, anchor=CENTER);
        // ⚠ 2026-09-22: the slot OVERSHOOTS both ends by `eps`. Its first version ran exactly from
        // bore/2 to od/2, so its end faces were tangent to the bore and to the tip circle — and
        // that produced ONE non-manifold edge in 3488 while OpenSCAD/Manifold reported "Genus 1,
        // no error". tools/solid.sh caught it. A cut lands clear of a surface or through it, never on it.
        if (MARK) translate([(bore/2+od/2)/2,0,width/2])
            cuboid([od/2-bore/2+4*eps,mark_w,2*mark_d]);
    }
}
module rack_and_pinion_rack(pose=0) {
    right((pose-0.5)*travel) difference() {
        union() {
            rack(mod=m, teeth=rack_n, thickness=width, bottom=bottom,
                 pressure_angle=pa, backlash=backlash, orient=BACK, anchor=CENTER);
            // ⚠ the foot overlaps the rack in BOTH directions by eps. Coplanar union faces are the
            // other half of the same lesson as the witness slot: they leave a non-manifold edge that
            // the kernel reports as fine. Overlap, never abut.
            // ⚠ and the foot is eps LONGER than the rack, not exactly as long. The bad edges were
            // at the rack's own ends (x = ±106.814, y = -8, z = -4): the foot's end faces were
            // coplanar with the rack's. Overlap in every direction; never share a plane.
            translate([0,foot_y,(foot_t-width)/2-eps]) cuboid([rack_l+2*eps,foot_w,foot_t+2*eps]);
        }
        for (x=[-rack_l/2+hole_inset,rack_l/2-hole_inset])
            translate([x,foot_y,0]) cyl(d=hole_d,h=2*width);
        if (MARK) translate([-pitch/2,0,width/2]) cuboid([mark_w,2*m+4*eps,2*mark_d]);
    }
}
if (PART=="pinion" || PART=="all") rack_and_pinion_pinion(POSE);
if (PART=="rack" || PART=="all") rack_and_pinion_rack(POSE);
echo("MANIFEST", str("{\"parts\":[\"pinion\",\"rack\"],",
    "\"bear\":[[\"pinion\",\"rack\"]],\"moves\":[\"pinion\",\"rack\"],",
    "\"stays\":[],\"clr\":",backlash,"}"));
echo("DERIVED", str("travel=",travel," pa=",pa," backlash=",backlash," dist=",dist,
    " od=",od," rack_l=",rack_l," rack_n=",rack_n," pitch=",pitch," n=",n,
    " module=",m," hole_d=",hole_d," sweep=",360," foot_y=",foot_y," width=",width));
