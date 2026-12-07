// M2-02 6706 seat + axial clamp; mm. Load: outer race -> shoulder/housing and ring -> three M3x12/nuts.
// BOSL2 cyl/cuboid; bought 30x37x4 envelope. UNVERIFIED PETG fit, race edges, nut pockets; no mesh gates.
// Print housing FREE=true +z, clamp-ring +z; ring-only coupon +z. 1/2/3 dots = nominal/-0.1/+0.1 bore.
// 0.10 mm diametral press fit; prescribed elastic bore expansion solves interference, not strength.
// Print the unloaded FREE housing; animation needs --keyframes 25 --deform housing.
// POSE: 0 seated; 0..0.25 release clamp; 0.25..0.5 withdraw; 0.5..0.75 press; 0.75..1 clamp.
// Ring lands on outermost 1 mm of race, 0.2 mm above housing; inner race/seals relieved to diameter 35.
// M3 nuts enter underside hex pockets: roof ledge <1.6 mm; no support. Thread envelopes only.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
bearing_od = 37;        // mm bought outer diameter
bearing_id = 30;        // mm bought bore
bearing_w = 4;          // mm bought width
seat_bore = 36.90;      // mm free press bore, UNVERIFIED
housing_d = 55;         // mm outside diameter
shoulder_t = 4;         // mm shoulder/base thickness
relief_d = 35;          // mm shoulder and ring inner diameter
inner_race_od = 34;     // mm assumed rotating race envelope, verify in hand
proud = 0.2;            // mm race projects above housing for positive axial clamp
ring_t = 3;             // mm clamp thickness
bolt_r = 23.2;            // mm three M3 centres
bolt_d = 3.4;           // mm bolt clearance
nut_af = 5.7;           // mm pocket across flats, UNVERIFIED
nut_depth = 2.6;        // mm pocket depth
lead = 0.5;             // mm entry chamfer
lift = 6;               // mm bearing withdrawal
clamp_lift = 8;         // mm maximum ring withdrawal
FREE = false;           // true: unloaded printable housing/ring, omit hardware
COUPON = false;        // true: coupon-only manifest for session gates; PART="coupon" also works
PART = "all";           // housing | bearing | clamp-ring | screw1..3 | nut1..3 | coupon | all | none
POSE = 0;               // assembled -> release -> withdraw -> press -> clamp
$fn = 128;
// Composition API: explicit arguments; all derived values are local. use suppresses the standalone call.
module bearing_seat_6706(
    eps=eps,
    bearing_od=bearing_od,
    bearing_id=bearing_id,
    bearing_w=bearing_w,
    seat_bore=seat_bore,
    housing_d=housing_d,
    shoulder_t=shoulder_t,
    relief_d=relief_d,
    inner_race_od=inner_race_od,
    proud=proud,
    ring_t=ring_t,
    bolt_r=bolt_r,
    bolt_d=bolt_d,
    nut_af=nut_af,
    nut_depth=nut_depth,
    lead=lead,
    lift=lift,
    clamp_lift=clamp_lift,
    FREE=FREE,
    COUPON=COUPON,
    PART=PART,
    POSE=POSE,
    EMIT=false,
    DRAW_CLR=0.05, // mm radial: a BOUGHT part's seated face is DRAWN this far under nominal so the page
                   // probe does not find face-on-face facets poking through; printed parts keep nominal (2026-09-23)
    FACETS=128
) {
$fn = FACETS;
height = shoulder_t+bearing_w-proud;
seat_depth = bearing_w-proud;
dz = lift*max(0,1-abs(4*POSE-2));
rz = clamp_lift*min(1,4*POSE,4*(1-POSE));
expansion = FREE ? 0 : max(0,(bearing_od-seat_bore)/2-max(0,dz-seat_depth+lead));
assert(POSE>=0 && POSE<=1 && bearing_od>=seat_bore && bearing_od-seat_bore<=0.2);
assert(proud>eps && relief_d>inner_race_od && (bearing_od-relief_d)/2>=0.8);
assert(shoulder_t-nut_depth>=0.8 && (housing_d/2-bolt_r-nut_af/sqrt(3))>=0.8);
assert(bolt_r-nut_af/sqrt(3)-bearing_od/2-lead>=0.8 && clamp_lift>lift);
module bearing_6706_section(d=seat_bore,od=housing_d,base=shoulder_t) {
    h = base+seat_depth;
    rotate_extrude() polygon([[relief_d/2,0],[od/2,0],[od/2,h],
        [d/2+lead,h],[d/2,h-lead],[d/2,base],[relief_d/2,base]]);
}
module bearing_6706_housing(d=seat_bore) {
    difference() {
        bearing_6706_section(d);
        for(a=[0:120:240]) zrot(a) right(bolt_r) {
            down(eps) cyl(d=bolt_d,h=height+2*eps,anchor=BOTTOM);
            down(2*eps) cyl(d=nut_af/cos(30),h=nut_depth+2*eps,$fn=6,anchor=BOTTOM);
        }
    }
}
module bearing_6706(z=shoulder_t) {
    up(z) difference() {
        cyl(d=bearing_od-2*DRAW_CLR,h=bearing_w,anchor=BOTTOM);
        down(eps) cyl(d=bearing_id,h=bearing_w+2*eps,anchor=BOTTOM);
    }
}
module bearing_6706_clamp(z=shoulder_t+bearing_w) {
    up(z) difference() {
        cyl(d=housing_d,h=ring_t,anchor=BOTTOM);
        down(eps) cyl(d=relief_d,h=ring_t+2*eps,anchor=BOTTOM);
        for(a=[0:120:240]) zrot(a) translate([bolt_r,0,-eps])
            cyl(d=bolt_d,h=ring_t+2*eps,anchor=BOTTOM);
    }
}
module bearing_6706_screw(i,z=0) {
    zrot(i*120) translate([bolt_r,0,shoulder_t+bearing_w+ring_t+z]) union() {
        down(12) cyl(d=3,h=12+eps,anchor=BOTTOM);
        cyl(d=5.7,h=1.65,anchor=BOTTOM);
    }
}
module bearing_6706_nut(i) {
    zrot(i*120) translate([bolt_r,0,nut_depth-2.4]) difference() {
        cyl(d=5.5/cos(30),h=2.4,$fn=6,anchor=BOTTOM);
        down(eps) cyl(d=3,h=2.4+2*eps,anchor=BOTTOM);
    }
}
module bearing_6706_coupon() {
    difference() {
        union() {
            for(i=[0:2]) translate([(i-1)*46,0,0])
                bearing_6706_section(seat_bore+[0,-0.1,0.1][i],43,2);
            for(x=[-23,23]) translate([x,0,0.2]) cuboid([6,4,1.6],anchor=BOTTOM);
        }
        for(i=[0:2],j=[0:i]) translate([(i-1)*46+(j-i/2)*2,20,2+seat_depth-0.5])
            cyl(d=1,h=0.5+eps,anchor=BOTTOM);
    }
}
if(!COUPON) {
if(PART=="housing" || PART=="all") bearing_6706_housing(seat_bore+2*expansion);
if(PART=="clamp-ring" || PART=="all") bearing_6706_clamp(shoulder_t+bearing_w+(FREE ? 0 : rz));
if(!FREE && (PART=="bearing" || PART=="all")) bearing_6706(shoulder_t+dz);
for(i=[0:2]) if(!FREE) {
    if(PART==str("screw",i+1) || PART=="all") bearing_6706_screw(i,rz);
    if(PART==str("nut",i+1) || PART=="all") bearing_6706_nut(i);
}
}
if(PART=="coupon" || (COUPON && PART=="all")) bearing_6706_coupon();
if(EMIT) echo("MANIFEST",(COUPON || PART=="coupon") ? "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.1}" : FREE ?
    "{\"parts\":[\"housing\",\"clamp-ring\"],\"bear\":[],\"moves\":[],\"stays\":[\"housing\",\"clamp-ring\"],\"print\":{\"housing\":\"+z\",\"clamp-ring\":\"+z\"},\"bought\":[],\"clr\":0.1}" :
    "{\"parts\":[\"housing\",\"bearing\",\"clamp-ring\",\"screw1\",\"screw2\",\"screw3\",\"nut1\",\"nut2\",\"nut3\"],\"bear\":[[\"housing\",\"bearing\"],[\"bearing\",\"clamp-ring\"],[\"clamp-ring\",\"screw1\"],[\"clamp-ring\",\"screw2\"],[\"clamp-ring\",\"screw3\"],[\"screw1\",\"nut1\"],[\"screw2\",\"nut2\"],[\"screw3\",\"nut3\"],[\"housing\",\"nut1\"],[\"housing\",\"nut2\"],[\"housing\",\"nut3\"]],\"moves\":[\"bearing\",\"clamp-ring\",\"screw1\",\"screw2\",\"screw3\"],\"stays\":[\"housing\",\"bearing\",\"clamp-ring\",\"nut1\",\"nut2\",\"nut3\"],\"motion_windows\":{\"bearing_moves\":[0.25,0.75],\"bearing_stays\":[[0,0.25],[0.75,1]],\"clamp-ring_moves\":[[0,0.25],[0.75,1]],\"clamp-ring_stays\":[0.25,0.75]},\"print\":{\"housing\":\"+z\",\"clamp-ring\":\"+z\"},\"bought\":[\"bearing\",\"screw1\",\"screw2\",\"screw3\",\"nut1\",\"nut2\",\"nut3\"],\"clr\":0.1}");
if(EMIT) echo("DERIVED",str("seat_bore=",seat_bore," interference=",bearing_od-seat_bore,
    " shoulder_thickness=",shoulder_t," shoulder_radial_width=",(bearing_od-relief_d)/2,
    " relief_d=",relief_d," clamp_gap_to_housing=",proud," clamp_bolts=3 bolt_length=12",
    " bearing_bottom=",shoulder_t+dz," clamp_bottom=",shoulder_t+bearing_w+rz,
    " assembled_bore=",seat_bore+2*expansion," fit_verified=0 race_edges_verified=0",
    " free_print=",FREE ? 1 : 0," mesh_gate_run=0 coupon_diameters=",[seat_bore,seat_bore-0.1,seat_bore+0.1]));
}
bearing_seat_6706(EMIT=true, FACETS=$fn);
