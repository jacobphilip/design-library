// T1-13 belt-tensioner — authoritative solid, mm; parallel-leg return-loop adjustment.
// Load: belt backside -> idler tread -> purchased 608 -> axle/bracket -> M4 clamp/frame.
// Wraps BOSL2 cylinders/cuboids, arc()/stroke() for smooth belt, screw() for actual M4.
// CHOICE: 10 mm slot travel; 180-degree wrap; two parallel legs feed from the rest of loop.
// Physics: L=2*(reference_length+x)+PI*path_r; dL/dx=2 mm/mm; 20 mm total take-up.
// POSE shows LOOSENED adjustment only: bracket/idler/contact coupon translate; M4 stays.
// Tightening M4 holds the setting by friction; no clamped motion or force rating is claimed.
// Belt is an open moving contact coupon, NOT tracked rubber or a fixed-length closed loop.
// MEASURED: local echo path 89.9513 -> 109.951 mm; take-up 20 mm; physical fits unmeasured.
// UNVERIFIED: mesh manifold/contact gate, axle fit, clamp friction and actual belt stiffness.
// 608 (22 OD, 8 ID, 7 wide) is a PURCHASE; bearing/retainer/frame guide omitted from four parts.
// Back-drives when loose; held when clamped. 0.20 mm contact gap, not a backlash rating.
// Printing: bracket underside down; idler axis vertical. Belt and M4 represent bought parts.
// Page and SCAD both travel 10 mm; source geometry only; mesh gate NOT RUN.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
eps = 0.01;             // mm cut overshoot / union overlap
travel = 10;            // mm bracket adjustment along X
slot_w = 4.5;           // mm M4 slot clearance width
bolt_x = -25;           // mm stationary M4 axis
plate_l = 60;           // mm bracket base length
plate_w = 14;           // mm base width, mating frame supplies a straight guide
plate_t = 5;            // mm base thickness, upper face z=0
idler_r = 15;           // mm smooth belt tread radius
face = 8;               // mm tread face width
idler_z = 7;            // mm idler centre height
flange_t = 1.2;         // mm retaining flange thickness
flange_extra = 2;       // mm radial flange extension
bearing_od = 22;        // mm user-specified 608 outside diameter
bearing_id = 8;         // mm user-specified 608 inside diameter
bearing_w = 7;          // mm user-specified 608 width
seat_allowance = 0.2;   // mm diametral bearing seat allowance, trial fit required
shoulder_bore = 20;     // mm retaining lip opening under bearing outer race
seat_bottom = 3.2;      // mm bearing bottom height
axle_allowance = 0.2;   // mm diametral axle allowance
axle_top = 10.5;        // mm axle top; project supplies washer/retaining screw
retainer_pilot = 2.5;   // mm pilot through axle, drill/tap for project retainer
belt_t = 1.4;           // mm smooth belt envelope thickness, measure chosen belt
belt_w = 6;             // mm belt width
tail = 40;              // mm each coupon tail, extends beyond fixed reference at every pose
reference_length = 20;  // mm rest tangent to fixed reference plane x=-20
clr = 0.20;             // mm nominal belt/tread gap for mesh check
head_gap = 0.10;        // mm loose M4 head clearance above plate
bolt_l = 16;            // mm purchased M4 length under head
PART = "all";           // bracket | idler | belt | M4 | all | none
POSE = 0;               // fraction of full adjustment, loose clamp only
$fn = 128;             // facets on idler/bearing seat
path_r = idler_r+clr+belt_t/2;
flange_r = idler_r+flange_extra;
total_h = face+2*flange_t;
seat_d = bearing_od+seat_allowance;
axle_d = bearing_id-axle_allowance;
takeup_per_mm = 2;      // derivative of TWO parallel legs; arc length is constant
takeup = takeup_per_mm*travel;
path_rest = 2*reference_length+PI*path_r;
path_end = path_rest+takeup;
belt_path = concat([[-tail,-path_r]],arc(n=129,r=path_r,angle=[-90,90]),[[-tail,path_r]]);
assert(POSE>=0 && POSE<=1 && tail>reference_length+travel);
assert(seat_bottom+bearing_w<idler_z+face/2 && shoulder_bore<bearing_od);
module tensioner_bracket(pose=0) {
    right(pose*travel) difference() {
        union() {
            translate([-20,0,-plate_t/2]) cuboid([plate_l,plate_w,plate_t]);
            // Post and inner-race shoulder penetrate base by eps, each at distinct radii/heights.
            up((axle_top-eps)/2) cyl(d=axle_d,h=axle_top+eps);
            up((seat_bottom-clr-2*eps)/2) cyl(d=bearing_id+2,h=seat_bottom-clr+2*eps);
        }
        hull() for(x=[bolt_x-travel,bolt_x]) translate([x,0,-plate_t/2])
            cyl(d=slot_w,h=plate_t+2*eps);
        up((axle_top-plate_t)/2) cyl(d=retainer_pilot,h=axle_top+plate_t+2*eps);
    }
}
module tensioner_idler(pose=0) {
    translate([pose*travel,0,idler_z]) difference() {
        union() {
            cyl(r=idler_r,h=face);
            for(z=[-1,1]) up(z*(face+flange_t-eps)/2)
                cyl(r=flange_r,h=flange_t+eps);
        }
        cyl(d=shoulder_bore,h=total_h+2*eps);
        // Blind seat has a real bottom shoulder; its open end overshoots the top flange.
        translate([0,0,(seat_bottom-idler_z+total_h/2+2*eps)/2])
            cyl(d=seat_d,h=total_h/2-(seat_bottom-idler_z)+2*eps);
    }
}
module tensioner_belt(pose=0) {
    translate([pose*travel,0,idler_z]) linear_extrude(height=belt_w,center=true)
        // One closed outline, not stroke(): stroke() joins its segments on shared lines, which OpenSCAD 2026.11
        // keeps as edges with four faces (not watertight). Same band: belt_t wide about belt_path. 2026-11-12.
        polygon(concat([[-tail,-path_r-belt_t/2]],arc(n=129,r=path_r+belt_t/2,angle=[-90,90]),[[-tail,path_r+belt_t/2]],
            [[-tail,path_r-belt_t/2]],reverse(arc(n=129,r=path_r-belt_t/2,angle=[-90,90])),[[-tail,-path_r+belt_t/2]]));
}
module tensioner_m4() {
    translate([bolt_x,0,head_gap])
        screw("M4",head="socket",drive="hex",length=bolt_l,anchor="head_bot");
}
if(PART=="bracket" || PART=="all") tensioner_bracket(POSE);
if(PART=="idler" || PART=="all") tensioner_idler(POSE);
if(PART=="belt" || PART=="all") tensioner_belt(POSE);
if(PART=="M4" || PART=="all") tensioner_m4();
echo("MANIFEST",str("{\"parts\":[\"bracket\",\"idler\",\"belt\",\"M4\"],",
    "\"bear\":[[\"idler\",\"belt\"],[\"bracket\",\"M4\"]],",
    "\"moves\":[\"bracket\",\"idler\",\"belt\"],\"stays\":[\"M4\"],",
    // belt, M4 and the idler (a 608 bearing in its seat) are bought — prints.py skips them
    "\"bought\":[\"belt\",\"M4\",\"idler\"],\"clr\":",clr,"}"));
echo("DERIVED",str("travel=",travel," takeup_per_mm=",takeup_per_mm," takeup=",takeup,
    " path_rest=",path_rest," path_end=",path_end," path_r=",path_r," wrap=180",
    " idler_r=",idler_r," idler_z=",idler_z," flange_r=",flange_r," tail=",tail,
    " reference_length=",reference_length," bearing_od=",bearing_od," bearing_id=",bearing_id,
    " bearing_w=",bearing_w," seat_d=",seat_d," axle_d=",axle_d," bolt_x=",bolt_x,
    " slot_w=",slot_w," belt_t=",belt_t," belt_w=",belt_w," clr=",clr,
    " head_gap=",head_gap," bolt_l=",bolt_l," plate_l=",plate_l," backdrives_loose=1"));
