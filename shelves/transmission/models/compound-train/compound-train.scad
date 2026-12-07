// T1-05 compound-train — authoritative solid, mm/degrees; four gears, three fixed shafts.
// Load: input flank -> middle wheel -> shared D-shaft -> middle pinion -> output flank.
// Wraps BOSL2 spur_gear(), gear_dist(), pitch_radius(), outer_radius().
// CHOICE: 12:30 then 12:24; separate middle gears keyed identically to ONE rigid shaft.
// Library pitch-radius ratios checked in DERIVED against tooth counts: 2.5 * 2 = 5.
// MEASURED: local library echoes centres 42.5685 / 36.5645 mm; radius ratios 2.5 * 2 = 5.
// UNVERIFIED: source-example mating phases, collisions, bearing gaps and physical D-shaft fits.
// Source: gears.scad gear_dist example uses driver -90 and driven 90-180/N.
// This gives phase 0 modulo pitch for 30T, but 7.5 degrees modulo pitch for 24T.
// POSE/page turn input 360, BOTH middle gears -144, output +72 degrees; same output direction.
// Back-drivable; backlash 0.20 mm/part. Cut witnesses identify input and output teeth.
// Printing: gears flat in PETG; D-bores need measured shafts. 8 mm D-shafts are purchases.
// Project supplies bearings, shaft shoulders and axial retention; four parts are the four gears.
// Mesh gate NOT RUN; session should sample >= 96 poses over the twelve input pitches.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm cut overshoot / union overlap
m = 2;                  // mm module
n1 = 12;                // input teeth
n2 = 30;                // middle wheel teeth
n3 = 12;                // middle pinion teeth
n4 = 24;                // output teeth
pa = 20;                // degrees pressure angle
width = 8;              // mm gear face width
axial_gap = 3;          // mm separation between stage faces
bore_in = 5;            // mm input D-shaft bore
bore_mid = 8;           // mm shared middle D-shaft bore
bore_out = 8;           // mm output D-shaft bore
flat = 0.5;             // mm D-flat intrusion, measure actual shafts
backlash = 0.20;        // mm tooth thinning per part
mark_w = 1;             // mm witness width
mark_d = 0.6;           // mm witness depth
PHASE1 = 90-180/n2;     // degrees stage-one wheel, library documented phase
PHASE2 = 90-180/n4;     // degrees stage-two wheel, library documented phase
PART = "all";           // input | middle-wheel | middle-pinion | output | all | none
POSE = 0;               // fraction of one input revolution
$fn = 96;              // facets for bores
d1 = gear_dist(mod=m,teeth1=n1,teeth2=n2,pressure_angle=pa);
d2 = gear_dist(mod=m,teeth1=n3,teeth2=n4,pressure_angle=pa);
r1 = pitch_radius(mod=m,teeth=n1);
r2 = pitch_radius(mod=m,teeth=n2);
r3 = pitch_radius(mod=m,teeth=n3);
r4 = pitch_radius(mod=m,teeth=n4);
ratio1 = r2/r1;
ratio2 = r4/r3;
ratio = ratio1*ratio2;
stage_z = width+axial_gap;
out_x = d1+d2;
sweep = 360;
middle_sweep = -sweep/ratio1;
output_sweep = sweep/ratio;
assert(POSE>=0 && POSE<=1 && abs(ratio-(n2/n1)*(n4/n3))<eps);
module compound_d_bore(d) {
    intersection() {
        cyl(d=d,h=width+2*eps);
        left(flat/2) cuboid([d-flat,2*d+2*eps,width+4*eps]);
    }
}
module compound_gear(n,d,phase) {
    r = outer_radius(mod=m,teeth=n,pressure_angle=pa);
    difference() {
        // Phase affects teeth only: middle D-flats stay identical in the world frame.
        spur_gear(mod=m,teeth=n,thickness=width,pressure_angle=pa,
            backlash=backlash,gear_spin=phase);
        compound_d_bore(d);
        zrot(phase) translate([0,(d/2+r)/2,width/2+(eps-mark_d)/2])
            cuboid([mark_w,r-d/2+2*eps,mark_d+eps]);
    }
}
module compound_input(pose=0) { zrot(pose*sweep) compound_gear(n1,bore_in,-90); }
module compound_middle_wheel(pose=0) {
    right(d1) zrot(pose*middle_sweep) compound_gear(n2,bore_mid,PHASE1);
}
module compound_middle_pinion(pose=0) {
    translate([d1,0,stage_z]) zrot(pose*middle_sweep) compound_gear(n3,bore_mid,-90);
}
module compound_output(pose=0) {
    translate([out_x,0,stage_z]) zrot(pose*output_sweep) compound_gear(n4,bore_out,PHASE2);
}
if(PART=="input" || PART=="all") compound_input(POSE);
if(PART=="middle-wheel" || PART=="all") compound_middle_wheel(POSE);
if(PART=="middle-pinion" || PART=="all") compound_middle_pinion(POSE);
if(PART=="output" || PART=="all") compound_output(POSE);
echo("MANIFEST",str("{\"parts\":[\"input\",\"middle-wheel\",\"middle-pinion\",\"output\"],",
    "\"bear\":[[\"input\",\"middle-wheel\"],[\"middle-pinion\",\"output\"]],",
    "\"moves\":[\"input\",\"middle-wheel\",\"middle-pinion\",\"output\"],",
    "\"stays\":[],\"clr\":",backlash,"}"));
echo("DERIVED",str("d1=",d1," d2=",d2," out_x=",out_x," stage_z=",stage_z,
    " ratio1=",ratio1," ratio2=",ratio2," ratio=",ratio," direction=1 backdrives=1",
    " n1=",n1," n2=",n2," n3=",n3," n4=",n4," r1=",r1," r2=",r2," r3=",r3," r4=",r4,
    " module=",m," pa=",pa," backlash=",backlash," sweep=",sweep,
    " middle_sweep=",middle_sweep," output_sweep=",output_sweep,
    " bore_in=",bore_in," bore_mid=",bore_mid," bore_out=",bore_out," flat=",flat,
    " phase1=",PHASE1," phase2=",PHASE2," width=",width," axial_gap=",axial_gap));
