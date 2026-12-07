// M2-01 685 press seat; mm. Load: outer race -> cylindrical seat and axial shoulder -> boss.
// BOSL2 cyl/cuboid; 685 bought envelope 5x11x5. No physical measurements or mesh gates here.
// UNVERIFIED: 0.10 mm diametral interference in PETG; print coupon before choosing the fit.
// Print boss FREE=true, +z; coupon +z always free. 1/2/3 dots = nominal/-0.1/+0.1 bore diameter.
// Assembly bore expands to race OD on insertion; this is prescribed elastic displacement, not a stress result.
// POSE 0 seated, first half withdraws, second half presses to the shoulder; never intersects the race.
// Keyframes: --keyframes 25 --deform boss; stays means mounted (radial strain is only 0.05 mm).
// Shoulder contacts only the outermost 1 mm of race; verify actual race/seal edges in hand.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
bearing_od = 11;        // mm bought outer diameter
bearing_id = 5;         // mm bought inner diameter
bearing_w = 5;          // mm bought width
seat_bore = 10.90;      // mm FREE bore, UNVERIFIED
boss_d = 18;            // mm outside diameter
shoulder_t = 2;         // mm axial shoulder thickness
relief_d = 9;           // mm through relief, clears inner race and seals
inner_race_od = 8;      // mm assumed maximum rotating race envelope; verify in hand
lead = 0.5;             // mm 45-degree entry chamfer
lift = 6;               // mm withdrawal stroke
FREE = false;           // true: manufacture unloaded boss, omit bought bearing
COUPON = false;        // true: coupon-only manifest for session gates; PART="coupon" also works
PART = "all";           // boss | bearing | coupon | all | none
POSE = 0;               // seated -> withdrawn -> pressed home
$fn = 128;
// Composition API: explicit arguments; all derived values are local. use suppresses the standalone call.
module bearing_seat_685(
    eps=eps,
    bearing_od=bearing_od,
    bearing_id=bearing_id,
    bearing_w=bearing_w,
    seat_bore=seat_bore,
    boss_d=boss_d,
    shoulder_t=shoulder_t,
    relief_d=relief_d,
    inner_race_od=inner_race_od,
    lead=lead,
    lift=lift,
    FREE=FREE,
    COUPON=COUPON,
    PART=PART,
    POSE=POSE,
    EMIT=false,
    FACETS=128
) {
$fn = FACETS;
height = shoulder_t+bearing_w;
travel = lift*(1-abs(2*POSE-1));
expansion = FREE ? 0 : max(0,(bearing_od-seat_bore)/2-max(0,travel-bearing_w+lead));
loaded_bore = seat_bore+2*expansion;
assert(POSE>=0 && POSE<=1 && bearing_od>=seat_bore && bearing_od-seat_bore<=0.2);
assert(shoulder_t>=0.8 && (boss_d-bearing_od)/2-lead>=0.8);
assert((bearing_od-relief_d)/2>=0.8 && relief_d>inner_race_od);
module bearing_685_seat(d=seat_bore) {
    // One section makes the shoulder and chamfer; no stacked cylindrical cutters.
    rotate_extrude() polygon([[relief_d/2,0],[boss_d/2,0],[boss_d/2,height],
        [d/2+lead,height],[d/2,height-lead],[d/2,shoulder_t],[relief_d/2,shoulder_t]]);
}
module bearing_685_boss(pose=0,free=false) {
    dz = lift*(1-abs(2*pose-1));
    dr = free ? 0 : max(0,(bearing_od-seat_bore)/2-max(0,dz-bearing_w+lead));
    bearing_685_seat(seat_bore+2*dr);
}
module bearing_685(z=shoulder_t) {
    up(z) difference() {
        cyl(d=bearing_od,h=bearing_w,anchor=BOTTOM);
        down(eps) cyl(d=bearing_id,h=bearing_w+2*eps,anchor=BOTTOM);
    }
}
module bearing_685_coupon() {
    difference() {
        union() {
            for(i=[0:2]) translate([(i-1)*20,0,0]) bearing_685_seat(seat_bore+[0,-0.1,0.1][i]);
            for(x=[-10,10]) translate([x,0,0.2]) cuboid([6,4,1.6],anchor=BOTTOM);
        }
        for(i=[0:2],j=[0:i]) translate([(i-1)*20+(j-i/2)*2,7.4,height-0.5])
            cyl(d=1,h=0.5+eps,anchor=BOTTOM);
    }
}
if(!COUPON) {
if(PART=="boss" || PART=="all") bearing_685_boss(POSE,FREE);
if(!FREE && (PART=="bearing" || PART=="all")) bearing_685(shoulder_t+travel);
}
if(PART=="coupon" || (COUPON && PART=="all")) bearing_685_coupon();
if(EMIT) echo("MANIFEST",(COUPON || PART=="coupon") ? "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.1}" : FREE ?
    "{\"parts\":[\"boss\"],\"bear\":[],\"moves\":[],\"stays\":[\"boss\"],\"print\":{\"boss\":\"+z\"},\"bought\":[],\"clr\":0.1}" :
    "{\"parts\":[\"boss\",\"bearing\"],\"bear\":[[\"boss\",\"bearing\"]],\"moves\":[\"bearing\"],\"stays\":[\"boss\"],\"print\":{\"boss\":\"+z\"},\"bought\":[\"bearing\"],\"clr\":0.1}");
if(EMIT) echo("DERIVED",str("seat_bore=",seat_bore," interference=",bearing_od-seat_bore,
    " shoulder_thickness=",shoulder_t," shoulder_radial_width=",(bearing_od-relief_d)/2,
    " relief_d=",relief_d," inner_race_radial_clearance=",(relief_d-inner_race_od)/2,
    " assembled_bore=",loaded_bore," radial_expansion=",expansion," bearing_bottom=",shoulder_t+travel,
    " fit_verified=0 race_edges_verified=0 free_print=",FREE ? 1 : 0,
    " mesh_gate_run=0 coupon_diameters=",[seat_bore,seat_bore-0.1,seat_bore+0.1]));
}
bearing_seat_685(EMIT=true, FACETS=$fn);
