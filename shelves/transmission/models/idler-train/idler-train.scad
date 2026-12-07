// T1-03 idler-train — module 2, 12:17:24; authoritative mm/degrees.
// Load: input flank -> idler flank -> output flank -> shaft bores.
// Wraps BOSL2 spur_gear, gear_dist, auto_profile_shift and outer_radius; source read.
// Ratio output/input tooth counts = 2; angular speed output/input = +0.5.
// The idler reverses its own rotation; two meshes leave output SAME as input.
// Source tooth centres are +Y; phases enforce a tooth/gap pair on BOTH centre lines.
// MEASURED: numeric library results are echoed; no mesh/contact measurements claimed.
// Back-drivable; 0.20 mm tooth thinning per gear, not added again to centre distance.
// Print all gears flat, +Z up; full-height teeth, no raised flange or hanging teeth.
// Bore/face witnesses overshoot; project supplies shafts, bearings and retention.
// UNVERIFIED: mesh phase/contact, physical fits and Gate 7; session gate >=97 poses.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm Boolean overshoot
m = 2;                  // mm module
n1 = 12;                // input teeth
ni = 17;                // idler teeth; cancels out of ratio
n2 = 24;                // output teeth
pa = 20;                // degrees normal pressure angle
width = 8;              // mm axial face width
bore1 = 5;              // mm input shaft
borei = 8;              // mm idler shaft
bore2 = 8;              // mm output shaft
backlash = 0.20;         // mm tooth thinning per gear
mark_w = 1.2;           // mm witness width
mark_d = 0.6;           // mm witness depth
PART = "all";           // input | idler | output | all | none
POSE = 0;               // fraction of one input revolution
$fn = 96;
d1 = gear_dist(mod=m,teeth1=n1,teeth2=ni,pressure_angle=pa);
d2 = gear_dist(mod=m,teeth1=ni,teeth2=n2,pressure_angle=pa);
ratio = n2/n1;
phase1 = -90;
phasei = 90-180/ni;
// Carry the shared idler's phase into the next pair; do not independently rephase it.
phase2 = 90-180/n2-(phasei+90)*ni/n2;
assert(POSE>=0 && POSE<=1 && n1==12 && ni==17 && n2==24);
assert(abs((ni/n1)*(n2/ni)-ratio)<eps);
module idler_train_gear(n,bore) {
    r = outer_radius(mod=m,teeth=n,pressure_angle=pa);
    difference() {
        spur_gear(mod=m,teeth=n,thickness=width,pressure_angle=pa,backlash=backlash);
        cyl(d=bore,h=width+2*eps);
        translate([0,(bore/2+r)/2,width/2+(eps-mark_d)/2])
            cuboid([mark_w,r-bore/2+2*eps,mark_d+eps]);
    }
}
module idler_train_input(pose=0) {
    zrot(phase1+360*pose) idler_train_gear(n1,bore1);
}
module idler_train_idler(pose=0) {
    right(d1) zrot(phasei-360*pose*n1/ni) idler_train_gear(ni,borei);
}
module idler_train_output(pose=0) {
    right(d1+d2) zrot(phase2+360*pose/ratio) idler_train_gear(n2,bore2);
}
if(PART=="input" || PART=="all") idler_train_input(POSE);
if(PART=="idler" || PART=="all") idler_train_idler(POSE);
if(PART=="output" || PART=="all") idler_train_output(POSE);
echo("MANIFEST",str("{\"parts\":[\"input\",\"idler\",\"output\"],",
    "\"bear\":[[\"input\",\"idler\"],[\"idler\",\"output\"]],",
    "\"moves\":[\"input\",\"idler\",\"output\"],\"stays\":[],\"clr\":",backlash,"}"));
echo("DERIVED",str("ratio=",ratio," direction=1 direction_name=same_as_input",
    " idler_teeth_in_ratio=0 speed_output_per_input=",1/ratio,
    " d1=",d1," d2=",d2," output_x=",d1+d2," input_sweep=360 idler_sweep=",-360*n1/ni,
    " output_sweep=",360/ratio," teeth=",[n1,ni,n2]," phases=",[phase1,phasei,phase2],
    " profile_shifts=",[for(n=[n1,ni,n2]) auto_profile_shift(n,pa)],
    " module=",m," width=",width," backlash=",backlash," backdrives=1 mesh_gate_run=0"));
