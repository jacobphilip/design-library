// T1-02 ring-gear — authoritative solid, mm/degrees; module 2, 36:12 internal mesh.
// Load: pinion tooth flank -> internal tooth flank -> rim -> rotating output flange.
// Wraps BOSL2 ring_gear(), spur_gear(), gear_dist(), auto_profile_shift(), radii.
// Source checked: gears.scad internal example and gear_dist internal2 sign/shift rules.
// CHOICE: ring shift equals automatic pinion shift; backing 5 mm; three M3 holes.
// MEASURED: local OpenSCAD echo gives centres 24 mm, matched shifts 0.298133, ratio 3.
// UNVERIFIED: source-example phase 0, flank clearance, interference and physical fits.
// Ratio 3:1; pinion and ring turn the SAME way; back-drivable; backlash 0.20 mm/part.
// POSE and page turn pinion 360 degrees, ring 120; both axes fixed, no orbiting carrier.
// Flange bolts to a ROTATING output carrier, never a fixed frame in this demonstration.
// Witness cuts mark one pinion tooth and one internal tooth; flange holes also turn.
// Printing: axes vertical, flange down, PETG, no supports: the teeth run to the bed; ream bores/holes.
// Mesh gate NOT RUN; session should sample >= 96 poses over the twelve pinion pitches.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm cut overshoot / union overlap
m = 2;                  // mm module
nr = 36;                // ring teeth
np = 12;                // pinion teeth
pa = 20;                // degrees pressure angle
width = 8;              // mm face width
backlash = 0.20;        // mm tooth thinning per part
backing = 5;            // mm wall beyond internal tooth-root envelope
bore = 5;               // mm round pinion bore; shaft coupling supplied by project
flange_extra = 6;       // mm radial extension past rim
flange_t = 2.5;         // mm flange thickness below gear
hole_d = 3.4;           // mm M3 clearance, chosen print allowance
mark_w = 1;             // mm timing groove width
mark_d = 0.6;           // mm timing groove depth
PHASE = 0;              // degrees ring phase, source example; mesh scan pending
PART = "all";           // pinion | ring | all | none
POSE = 0;               // fraction of one pinion revolution
$fn = 144;              // facets on circular surfaces
ps = auto_profile_shift(teeth=np,pressure_angle=pa);
dist = gear_dist(mod=m,teeth1=np,teeth2=nr,internal2=true,
    profile_shift1=ps,profile_shift2=ps,pressure_angle=pa);
rp = pitch_radius(mod=m,teeth=np);
rr = pitch_radius(mod=m,teeth=nr);
ratio = rr/rp;
pinion_r = outer_radius(mod=m,teeth=np,profile_shift=ps,pressure_angle=pa);
root_envelope = outer_radius(mod=m,teeth=nr,internal=true,profile_shift=ps,pressure_angle=pa);
ring_r = root_envelope+backing;
flange_r = ring_r+flange_extra;
hole_r = ring_r+flange_extra/2;
sweep = 360;
ring_sweep = sweep/ratio;
assert(POSE>=0 && POSE<=1 && abs(ratio-nr/np)<eps);
module ring_gear_pinion(pose=0) {
    translate([0,-dist,0]) zrot(pose*sweep) difference() {
        spur_gear(mod=m,teeth=np,thickness=width,profile_shift=ps,
            pressure_angle=pa,shaft_diam=bore,backlash=backlash);
        translate([0,(bore/2+pinion_r)/2,width/2+(eps-mark_d)/2])
            cuboid([mark_w,pinion_r-bore/2+2*eps,mark_d+eps]);
    }
}
module ring_gear_ring(pose=0) {
    zrot(PHASE+pose*ring_sweep) difference() {
        union() {
            // 2026-09-22, Gate 7: the teeth used to stop at the flange, so printed flange-down every
            // tooth bottom hung ~7 mm over the flange bore with nothing under it. They now run
            // the flange's height too, down to the bed. The pinion occupies |z| <= width/2 only,
            // so the extra face width below it is never in mesh — a ring wider than its pinion.
            down(flange_t/2) ring_gear(mod=m,teeth=nr,thickness=width+flange_t,backing=backing,
                pressure_angle=pa,profile_shift=ps,backlash=backlash);
            // Radial overlap is 2 mm; axial overlap eps. No coincident end faces: the flange stops eps short of
            // the teeth's bed face too. Flush with it, the two bottoms left an edge with four faces at one pose
            // (not watertight, found 2026-11-12).
            down(width/2+flange_t/2-eps) difference() {
                cyl(r=flange_r,h=flange_t);
                cyl(r=ring_r-2,h=flange_t+3*eps);
            }
        }
        for(a=[0:120:240]) zrot(a) right(hole_r)
            cyl(d=hole_d,h=2*(width+flange_t)+2*eps);
        // Internal mask has a gap at +Y: the adjacent solid tooth is half a pitch away.
        zrot(180/nr) translate([0,(rr-m+root_envelope+1)/2,width/2+(eps-mark_d)/2])
            cuboid([mark_w,root_envelope+1-(rr-m)+2*eps,mark_d+eps]);
    }
}
if(PART=="pinion" || PART=="all") ring_gear_pinion(POSE);
if(PART=="ring" || PART=="all") ring_gear_ring(POSE);
echo("MANIFEST",str("{\"parts\":[\"pinion\",\"ring\"],",
    "\"bear\":[[\"pinion\",\"ring\"]],\"moves\":[\"pinion\",\"ring\"],",
    "\"stays\":[],\"clr\":",backlash,"}"));
echo("DERIVED",str("dist=",dist," ratio=",ratio," direction=1 backdrives=1",
    " np=",np," nr=",nr," module=",m," pa=",pa," backlash=",backlash," shift=",ps,
    " rp=",rp," rr=",rr," pinion_r=",pinion_r," ring_r=",ring_r," flange_r=",flange_r,
    " backing=",backing," hole_d=",hole_d," holes=3 bore=",bore," width=",width,
    " sweep=",sweep," ring_sweep=",ring_sweep," phase=",PHASE));
