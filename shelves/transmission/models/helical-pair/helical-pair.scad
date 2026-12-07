// T1-10 helical-pair — 12:30, normal module 2, opposite 20-degree helices.
// Unlike herringbone-pair, this is the one that needs a thrust bearing.
// Load: slanted tooth flank -> bore; axial reaction must go into project thrust bearings.
// Wraps BOSL2 spur_gear(helical=), gear_dist and pitch_radius; implementation read.
// BOSL2 positive helical = LEFT hand, negative = RIGHT; pitch radius includes 1/cos(beta).
// spur_gear centres its twist at Z=0; source +Y tooth/gap phases apply at that plane.
// Ratio 2.5:1, opposite rotation; tan(20) is axial/tangential load COEFFICIENT, not force.
// MEASURED: local library dimensions echoed; no measured thrust or mesh clearance.
// Back-drivable; 0.20 mm tooth thinning each; POSE sweeps one pinion tooth pitch.
// Print gears flat +Z up; shallow top witnesses, through bores, no overhanging flanges.
// UNVERIFIED: collision/bearing/print gates, physical fits; session sample >=25 poses.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm Boolean overshoot
m = 2;                  // mm NORMAL module
n1 = 12;                // pinion teeth
n2 = 30;                // wheel teeth
helix = 20;             // degrees; pinion +, wheel -
pa = 20;                // degrees normal pressure angle
width = 8;              // mm axial width
bore1 = 5;              // mm input shaft bore
bore2 = 8;              // mm output shaft bore
backlash = 0.20;         // mm tooth thinning per gear
mark_w = 1.2;           // mm witness width
mark_d = 0.6;           // mm witness depth
PART = "all";           // pinion | wheel | all | none
POSE = 0;               // fraction of one pinion tooth pitch
$fn = 96;
ratio = n2/n1;
dist = gear_dist(mod=m,teeth1=n1,teeth2=n2,helical=helix,pressure_angle=pa);
r1 = pitch_radius(mod=m,teeth=n1,helical=helix);
r2 = pitch_radius(mod=m,teeth=n2,helical=-helix);
step1 = 360/n1;
assert(POSE>=0 && POSE<=1 && helix>0 && helix<45);
assert(abs(r2/r1-ratio)<eps);
module helical_pair_gear(n,bore,beta) {
    r = outer_radius(mod=m,teeth=n,helical=beta,pressure_angle=pa);
    difference() {
        spur_gear(mod=m,teeth=n,thickness=width,pressure_angle=pa,
            helical=beta,backlash=backlash,slices=24);
        cyl(d=bore,h=width+2*eps);
        translate([0,(bore/2+r)/2,width/2+(eps-mark_d)/2])
            cuboid([mark_w,r-bore/2+2*eps,mark_d+eps]);
    }
}
module helical_pair_pinion(pose=0) {
    zrot(-90+pose*step1) helical_pair_gear(n1,bore1,helix);
}
module helical_pair_wheel(pose=0) {
    right(dist) zrot(90-180/n2-pose*step1/ratio) helical_pair_gear(n2,bore2,-helix);
}
if(PART=="pinion" || PART=="all") helical_pair_pinion(POSE);
if(PART=="wheel" || PART=="all") helical_pair_wheel(POSE);
echo("MANIFEST",str("{\"parts\":[\"pinion\",\"wheel\"],\"bear\":[[\"pinion\",\"wheel\"]],",
    "\"moves\":[\"pinion\",\"wheel\"],\"stays\":[],\"clr\":",backlash,"}"));
echo("DERIVED",str("ratio=",ratio," direction=-1 helix_deg=",helix,
    " axial_thrust_coefficient=",tan(helix)," thrust_coefficient_units=dimensionless",
    " dist=",dist," pitch_diameters=",[2*r1,2*r2]," step1=",step1," wheel_sweep=",-step1/ratio,
    " profile_shifts=",[auto_profile_shift(n1,pa,helix),auto_profile_shift(n2,pa,-helix)],
    " module_normal=",m," backlash=",backlash," backdrives=1 mesh_gate_run=0"));
