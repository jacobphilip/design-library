// T1-22 geneva — seeder singulation; authoritative mm/degrees, 2026-09-22.
// Load: driver pin -> slot wall during index; locking semicircle -> concave flank during dwell.
// CHOICE: external four-slot Geneva; one input turn gives -90 degrees, with 75% dwell.
// Wraps BOSL2 cylinders/cuboids; gears.scad has no Geneva generator. No gear teeth re-derived.
// Pin radius c*sin(45); slot angle is atan2(pin-cross), NOT a linear interpolation of the index.
// Driver angle -180..180; index -45..45 => pose 0.375..0.625. Cross is held outside that window.
// MEASURED locally by echo: 90-degree index and 0.75 dwell fraction; mesh dimensions not measured.
// Locking arc and pin occupy the cross plane; the full crank disc runs below it with axial gap.
// Four matching concave cuts carry the dwell reaction; four radial slots are open at their ends.
// Clearance 0.10 mm radial: locked means no commanded travel, with that physical lash.
// Default SWEEP=cycle is one turn; its MANIFEST describes the current phase and lists the windows.
// Gate caches pose-zero MANIFEST: run dwell-before, index, dwell-after separately for motion checks.
// The cycle's stays-at-zero claim cannot pass that gate's whole-cycle travel check; do not weaken it.
// Printing: cross flat, driver crank-disc down in PETG; project supplies shafts and axial retention.
// This is not continuously back-drivable: the cross cannot command motion during dwell.
// UNVERIFIED: mesh clearance at slot entry/exit, dwell lash, pin strength and physical fits.
// Mesh gate NOT RUN; session should use >=181 cycle poses plus all three window sweeps.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
centres = 40;           // mm fixed shaft separation
slots = 4;              // count; this design is four-slot only
pin_r = 2;              // mm driver pin radius
clr = 0.10;             // mm pin and locking flank radial clearance
width = 6;              // mm cross thickness
crank_t = 3;            // mm lower crank disc thickness
axial_clr = 0.3;        // mm crank / cross face clearance
bore_in = 5;            // mm round driver shaft bore
bore_out = 8;           // mm round seed-plate shaft bore
lock_margin = 1;        // mm gap from locking circle to pin envelope
mark_d = 0.7;           // mm blind timing mark depth
SWEEP = "cycle";        // cycle | dwell-before | index | dwell-after
PART = "all";           // driver | cross | all | none
POSE = 0;               // fraction of chosen sweep; cycle is one full driver turn
$fn = 256;              // circle facets, resolves the small flank clearance
step = 360/slots;
pin_orbit = centres*sin(step/2);
entry_angle = 90-step/2;
index_from = (180-entry_angle)/360;
index_to = (180+entry_angle)/360;
lock_r = pin_orbit-pin_r-lock_margin;
// The blank edge meets the locking circle on the +/-45-degree release rays.
cross_r = norm([centres-lock_r*cos(entry_angle),lock_r*sin(entry_angle)]);
slot_root = centres-pin_orbit;
crank_z = -width/2-axial_clr-crank_t/2;
raised_bottom = crank_z-crank_t/2+eps;
raised_top = width/2;
function geneva_cycle_pose(pose) = SWEEP=="dwell-before" ? pose*index_from :
    SWEEP=="index" ? index_from+pose*(index_to-index_from) :
    SWEEP=="dwell-after" ? index_to+pose*(1-index_to) : pose;
function geneva_driver_angle(pose=0) = 360*geneva_cycle_pose(pose)-180;
function geneva_cross_angle(pose=0) = let(t=geneva_driver_angle(pose))
    t<=-entry_angle ? 0 : t>=entry_angle ? -step :
    atan2(-pin_orbit*sin(t),centres-pin_orbit*cos(t))-step/2;
function geneva_pin(pose=0) = let(t=geneva_driver_angle(pose)) pin_orbit*[cos(t),sin(t)];
cycle_pose = geneva_cycle_pose(POSE);
indexing = SWEEP=="index" || (SWEEP=="cycle" && cycle_pose>index_from && cycle_pose<index_to);
pin_local = zrot(-geneva_cross_angle(POSE)-225,p=geneva_pin(POSE)-[centres,0]);
assert(slots==4 && POSE>=0 && POSE<=1 && lock_r>bore_in/2+eps);
assert(in_list(SWEEP,["cycle","dwell-before","index","dwell-after"]));
assert(slot_root-pin_r-clr>bore_out/2+2);
assert(!indexing || (abs(pin_local.y)<eps && pin_local.x>=slot_root-eps),
    "Index invariant: pin centre must lie on the rotating slot centreline");
module geneva_driver(pose=0) {
    zrot(geneva_driver_angle(pose)) difference() {
        union() {
            up(crank_z) cyl(r=pin_orbit+pin_r+2,h=crank_t);
            // One raised profile: semicircle overlaps hub; no tangent union at the origin.
            up(raised_bottom) linear_extrude(height=raised_top-raised_bottom) union() {
                intersection() {
                    circle(r=lock_r);
                    left(lock_r) square([2*lock_r,2*lock_r+2*eps],center=true);
                }
                circle(r=bore_in/2+2);
                right(pin_orbit) circle(r=pin_r);
            }
        }
        up((crank_z-crank_t/2+raised_top)/2)
            cyl(d=bore_in,h=raised_top-(crank_z-crank_t/2)+2*eps);
        translate([0,-pin_orbit,crank_z-crank_t/2+(mark_d-eps)/2]) cyl(d=2,h=mark_d+eps);
    }
}
module geneva_cross(pose=0) {
    right(centres) zrot(geneva_cross_angle(pose)) difference() {
        cyl(r=cross_r,h=width);
        cyl(d=bore_out,h=width+2*eps);
        for(a=[0:90:270]) {
            zrot(a) right(centres) cyl(r=lock_r+clr,h=width+2*eps);
            zrot(a+45) hull() {
                right(slot_root) cyl(r=pin_r+clr,h=width+2*eps);
                right(cross_r+pin_r+clr+eps) cyl(r=pin_r+clr,h=width+2*eps);
            }
        }
        translate([bore_out/2+3,0,width/2+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
if(PART=="driver" || PART=="all") geneva_driver(POSE);
if(PART=="cross" || PART=="all") geneva_cross(POSE);
echo("MANIFEST",str("{\"parts\":[\"driver\",\"cross\"],\"bear\":[[\"driver\",\"cross\"]],",
    // 2026-09-22: the cross is in BOTH lists, because both halves are the claim — it is HELD outside
    // the index window and it DOES index inside it. tools/solid.py reads motion_windows and checks
    // each list only in its own windows, so declaring both is the strongest honest statement.
    "\"moves\":[\"driver\",\"cross\"],\"stays\":[\"cross\"],",
    "\"clr\":",clr,",\"motion_windows\":{\"cross_moves\":[",index_from,",",index_to,"],",
    "\"cross_stays\":[[0,",index_from,"],[",index_to,",1]]}}"));
echo("DERIVED",str("slots=",slots," index_deg=",-step," turns_per_index=1 average_reduction=4",
    " index_from=",index_from," index_to=",index_to," dwell_fraction=",1-(index_to-index_from),
    " centres=",centres," pin_orbit=",pin_orbit," pin_r=",pin_r," lock_r=",lock_r,
    " cross_r=",cross_r," slot_root=",slot_root," slot_width=",2*(pin_r+clr),
    " sweep=",SWEEP," cycle_pose=",cycle_pose," driver_angle=",geneva_driver_angle(POSE),
    " cross_angle=",geneva_cross_angle(POSE)," indexing=",indexing ? 1 : 0,
    " backdrives_dwell=0 clr=",clr," axial_clr=",axial_clr," width=",width," crank_t=",crank_t,
    " bore_in=",bore_in," bore_out=",bore_out," entry_angle=",-entry_angle," exit_angle=",entry_angle));
