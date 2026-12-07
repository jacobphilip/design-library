// T1-11 herringbone-pair — 12:30, 2.5:1 reduction; authoritative mm/degrees.
// Load: opposite helical tooth flanks -> bores; equal half loads cancel axial reactions.
// Wraps BOSL2 spur_gear MODULE with herringbone=true; no hand-mirrored primitive.
// Read module source: zflip_copy() overlaps half extrusions by 0.01 mm at the waist.
// Source pitch_radius() includes 1/cos(helix); gear_dist() also accounts for profile shift.
// Each half's axial/tangential coefficient is tan(25)=0.466308; this is NOT a force.
// Cancellation assumes equal load sharing; alignment and real fits determine residual thrust.
// CHOICE: one 30-degree input tooth pitch; opposite-handed mate follows by -12/30.
// MEASURED local echo: centres 46.7013 mm, pinion profile shift 0.183947; mesh unmeasured.
// Timing cuts in both top faces survive tooth symmetry. Backlash 0.20 mm per gear.
// Print flat with axes vertical, without support: continuous 25-degree chevrons build layerwise.
// Back-drivable; unlike the worm this is no holding mechanism. Project supplies shaft retention.
// UNVERIFIED: mesh phase at both halves, physical load sharing and printer-specific fits.
// Mesh gate NOT RUN (no sandbox network); gate >=61 poses over this tooth pitch.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm cut overshoot / union overlap
m = 2;                  // mm normal module
n1 = 12;                // teeth
n2 = 30;                // teeth
helix = 25;             // degrees, opposite sign on mate
pa = 20;                // degrees pressure angle
width = 12;             // mm total face width, two equal halves
backlash = 0.20;        // mm tooth thinning per gear
bore1 = 5;              // mm input bore
bore2 = 8;              // mm output bore
mark_w = 1.2;           // mm timing slot width
mark_d = 0.7;           // mm blind timing slot depth
PART = "all";           // pinion | wheel | all | none
POSE = 0;               // fraction of one pinion tooth pitch
$fn = 128;              // facets
ratio = n2/n1;
dist = gear_dist(mod=m,teeth1=n1,teeth2=n2,helical=helix,pressure_angle=pa);
ps1 = auto_profile_shift(n1,pa,helix);
ps2 = auto_profile_shift(n2,pa,-helix);
r1 = pitch_radius(mod=m,teeth=n1,helical=helix);
r2 = pitch_radius(mod=m,teeth=n2,helical=-helix);
// Same waist phases as the measured spur-pair; opposite twists track at every height.
phase = 0;
assert(POSE>=0 && POSE<=1 && width>2*mark_d && helix>0 && helix<45);
module hb_mark(n,bore,h) {
    r=outer_radius(mod=m,teeth=n,helical=h,pressure_angle=pa);
    translate([(r+bore/2)/2,0,width/2+(eps-mark_d)/2])
        cuboid([r-bore/2+2*eps,mark_w,mark_d+eps]);
}
module herringbone_pinion(pose=0) {
    zrot(pose*360/n1) difference() {
        spur_gear(mod=m,teeth=n1,thickness=width,helical=helix,herringbone=true,
            pressure_angle=pa,profile_shift=ps1,backlash=backlash,slices=32);
        cyl(d=bore1,h=width+2*eps);
        hb_mark(n1,bore1,helix);
    }
}
module herringbone_wheel(pose=0) {
    right(dist) zrot(phase-pose*360/n2) difference() {
        spur_gear(mod=m,teeth=n2,thickness=width,helical=-helix,herringbone=true,
            pressure_angle=pa,profile_shift=ps2,backlash=backlash,slices=32);
        cyl(d=bore2,h=width+2*eps);
        hb_mark(n2,bore2,-helix);
    }
}
if(PART=="pinion" || PART=="all") herringbone_pinion(POSE);
if(PART=="wheel" || PART=="all") herringbone_wheel(POSE);
echo("MANIFEST",str("{\"parts\":[\"pinion\",\"wheel\"],\"bear\":[[\"pinion\",\"wheel\"]],",
    "\"moves\":[\"pinion\",\"wheel\"],\"stays\":[],\"clr\":",backlash,"}"));
echo("DERIVED",str("ratio=",ratio," teeth=",[n1,n2]," module=",m," helix_deg=",helix,
    " centres=",dist," pitch_radii=",[r1,r2]," profile_shifts=",[ps1,ps2],
    " half_axial_thrust_coefficient=",tan(helix)," other_half_coefficient=",-tan(helix),
    " equal_half_loads_net_coefficient=0 halves_cancel_axial_thrust=1 force_claimed=0",
    " width=",width," backlash=",backlash," input_sweep=",360/n1," output_sweep=",-360/n2,
    " native_herringbone_module=1 support_required=0 backdrives=1 mesh_gate_run=0"));
