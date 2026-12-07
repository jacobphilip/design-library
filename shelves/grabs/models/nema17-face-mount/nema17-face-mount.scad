// G1-01 NEMA 17 face mount; mm. Load: button heads -> plate -> motor face; pilot locates laterally.
// BOSL2 cyl/cuboid; face numbers: assemblies/gearbox/research/grok-research.md section 2 (E3D/Novanta).
// UNVERIFIED fits: pilot and M3 clearance; no physical measurements or mesh/print gates here.
// Creality 42-34 shaft length UNVERIFIED: sellers give 15–18 mm; this bought envelope uses 18.
// Print PETG plate -z (pilot pocket up); counterbore ledges reach 1.5 mm. Coupon also -z.
// POSE 0 seated, 0..0.5 lifts, 0.5..1 lowers to face contact; pilot roof retains 0.2 mm clearance.
// Coupon marks: 1 nominal, 2 diameter -0.1, 3 diameter +0.1; both pilot and bolt hole vary.
// Screws are M3x8 button-head envelopes; motor thread cavities show major diameter, not drill size.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
bolt_square = 31.0;     // mm hole centre square
bolt_d = 3.4;           // mm through clearance, UNVERIFIED
pilot_d = 22.0;         // mm recess diameter, UNVERIFIED
pilot_depth = 2.2;      // mm recess depth
shaft_clear = 6.4;      // mm shaft passage
plate_side = 42.3;      // mm square plate
plate_t = 6;            // mm thickness
head_d = 6.4;           // mm button-head counterbore
head_depth = 2;         // mm counterbore depth
screw_l = 8;            // mm under-head length
motor_side = 42.3;      // mm bought face
motor_h = 34;           // mm bought body
motor_pilot_d = 22;     // mm bought pilot
motor_pilot_h = 2;      // mm bought pilot height
shaft_d = 5;            // mm bought shaft
shaft_l = 18;           // mm projection from motor face; measure in hand
thread_depth = 4.5;     // mm minimum motor tapped depth
lift = 5;               // mm assembly stroke
COUPON = false;        // true: coupon-only manifest for session gates; PART="coupon" also works
PART = "all";           // plate | motor | screw1..4 | coupon | all | none
POSE = 0;               // seated -> open -> seated
$fn = 96;
// Composition API: explicit arguments; all derived values are local. use suppresses the standalone call.
module nema17_face_mount(
    eps=eps,
    bolt_square=bolt_square,
    bolt_d=bolt_d,
    pilot_d=pilot_d,
    pilot_depth=pilot_depth,
    shaft_clear=shaft_clear,
    plate_side=plate_side,
    plate_t=plate_t,
    head_d=head_d,
    head_depth=head_depth,
    screw_l=screw_l,
    motor_side=motor_side,
    motor_h=motor_h,
    motor_pilot_d=motor_pilot_d,
    motor_pilot_h=motor_pilot_h,
    shaft_d=shaft_d,
    shaft_l=shaft_l,
    thread_depth=thread_depth,
    lift=lift,
    COUPON=COUPON,
    PART=PART,
    POSE=POSE,
    EMIT=false,
    DRAW_CLR=0.05, // mm radial: a BOUGHT part's seated face is DRAWN this far under nominal so the page
                   // probe does not find face-on-face facets poking through; printed parts keep nominal (2026-09-23)
    FACETS=96
) {
$fn = FACETS;
travel = lift*(1-abs(2*POSE-1));
engagement = screw_l-(plate_t-head_depth);
assert(POSE>=0 && POSE<=1 && pilot_depth>=2.2 && pilot_depth>motor_pilot_h);
assert(engagement>=3 && engagement<=thread_depth-0.3);
assert(plate_t-pilot_depth>=0.8 && plate_t-head_depth>=0.8);
// One revolved stepped cutter: no stacked cutters sharing a cylindrical wall.
module nema17_pilot_cut(d=pilot_d) {
    rotate_extrude() polygon([[0,-eps],[d/2,-eps],[d/2,pilot_depth],
        [shaft_clear/2,pilot_depth],[shaft_clear/2,plate_t+eps],[0,plate_t+eps]]);
}
module nema17_bolt_cut(d=bolt_d) {
    rotate_extrude() polygon([[0,-eps],[d/2,-eps],[d/2,plate_t-head_depth],
        [head_d/2,plate_t-head_depth],[head_d/2,plate_t+eps],[0,plate_t+eps]]);
}
function nema17_xy(i) = [i%2==0 ? -bolt_square/2 : bolt_square/2,
    i<2 ? -bolt_square/2 : bolt_square/2,0];
module nema17_face_plate(z=0) {
    up(z) difference() {
        cuboid([plate_side,plate_side,plate_t],anchor=BOTTOM);
        nema17_pilot_cut();
        for(i=[0:3]) translate(nema17_xy(i)) nema17_bolt_cut();
    }
}
module nema17_motor() {
    difference() {
        union() {
            down(motor_h) cuboid([motor_side,motor_side,motor_h],anchor=BOTTOM);
            down(eps) cyl(d=motor_pilot_d-2*DRAW_CLR,h=motor_pilot_h+eps,anchor=BOTTOM);
            down(2*eps) cyl(d=shaft_d,h=shaft_l+2*eps,anchor=BOTTOM);
        }
        for(i=[0:3]) translate(nema17_xy(i)) down(thread_depth)
            cyl(d=3,h=thread_depth+eps,anchor=BOTTOM);
    }
}
module nema17_screw(i,z=0) {
    translate(nema17_xy(i)) up(plate_t-head_depth+z) union() {
        down(screw_l) cyl(d=3,h=screw_l+eps,anchor=BOTTOM);
        cyl(d=5.7,h=1.65,anchor=BOTTOM);
    }
}
module nema17_coupon() {
    difference() {
        cuboid([96,38,plate_t],anchor=BOTTOM);
        for(i=[0:2]) translate([(i-1)*32,0,0]) {
            delta = [0,-0.1,0.1][i];
            nema17_pilot_cut(pilot_d+delta);
            translate([0,14,0]) nema17_bolt_cut(bolt_d+delta);
            for(j=[0:i]) translate([(j-i/2)*2.4,-15,-eps])
                cyl(d=1.2,h=0.5+eps,anchor=BOTTOM);
        }
    }
}
if(!COUPON) {
if(PART=="plate" || PART=="all") nema17_face_plate(travel);
if(PART=="motor" || PART=="all") nema17_motor();
for(i=[0:3]) if(PART==str("screw",i+1) || PART=="all") nema17_screw(i,travel);
}
if(PART=="coupon" || (COUPON && PART=="all")) nema17_coupon();
if(EMIT) echo("MANIFEST",(COUPON || PART=="coupon") ? "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"-z\"},\"bought\":[],\"clr\":0.1}" :
    "{\"parts\":[\"plate\",\"motor\",\"screw1\",\"screw2\",\"screw3\",\"screw4\"],\"bear\":[[\"plate\",\"motor\"],[\"plate\",\"screw1\"],[\"plate\",\"screw2\"],[\"plate\",\"screw3\"],[\"plate\",\"screw4\"],[\"motor\",\"screw1\"],[\"motor\",\"screw2\"],[\"motor\",\"screw3\"],[\"motor\",\"screw4\"]],\"moves\":[\"plate\",\"screw1\",\"screw2\",\"screw3\",\"screw4\"],\"stays\":[\"motor\"],\"print\":{\"plate\":\"-z\"},\"bought\":[\"motor\",\"screw1\",\"screw2\",\"screw3\",\"screw4\"],\"clr\":0.1}");
if(EMIT) echo("DERIVED",str("bolt_square=",bolt_square," bolt_d=",bolt_d," pilot_bore=",pilot_d,
    " pilot_recess_depth=",pilot_depth," pilot_roof_gap=",pilot_depth-motor_pilot_h,
    " plate_thickness=",plate_t," button_counterbore=",head_d," counterbore_depth=",head_depth,
    " screw_engagement=",engagement," thread_depth_min=",thread_depth," shaft_length=",shaft_l,
    " fit_verified=0 shaft_length_verified=0 mesh_gate_run=0 coupon_delta=[0,-0.1,0.1]"));
}
nema17_face_mount(EMIT=true, FACETS=$fn);
