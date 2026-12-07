// C6-05 pinch-tube shutoff: two printed bodies; bought tube is the water boundary.
// Load: screw tip -> jaw top -> tube -> anvil +Z face; nut top -> crossbar underside.
// BOSL2 owns screw clearance and ISO hardware dimensions; nut slot is its hexagon swept +Y.
// MEASURED: nothing. Page choices retained: OD8/wall1.5, 12 depth, 24 opening, 20 nose,
// 2 nose radius, 2.6 walls, crossbar underside22 and 3 approach. All dimensions mm.
// CHOSEN departures: 6.5 crossbar thickness, M4x25 ISO4762 / ISO4032, nut slot open +Y and below,
// full-width 1.2 guide wings and 18 tube envelope length. CLR0.20 per face UNVERIFIED.
// POSE0 closed trial; POSE1 released. Rubber stadium conserves area/perimeter, not force.
// Draw gaps separate contact envelopes; actual loaded tube contacts both jaws.
// Slide nut in from +Y, jaw along Y; hold jaw while inserting tube, then tighten screw by hand.
// Tube rebound lifts the loose jaw on release; jaw is removable, not a captive screw shoe.
// Print PETG: frame on -Y face (+y build), jaw top down (-z); no assembled printing.
// Inspect rounded contact edges, nut fit, layer bonding and tube cuts/set. No pressure/life rating.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
OD = 8;              // mm chosen tube outside diameter
TUBE_WALL = 1.5;     // mm chosen tube wall thickness
DEPTH = 12;          // mm frame and jaw depth along Y
OPENING = 24;        // mm clear frame width
JAW_W = 20;          // mm rounded contact width
NOSE_R = 2;          // mm lower jaw corner radius
WALL = 2.6;          // mm frame base/posts and jaw thickness
WING_T = 1.2;        // mm chosen jaw guide wing thickness (3 lines at 0.4)
BRIDGE_Z = 22;       // mm underside of crossbar
BRIDGE_T = 6.5;        // mm chosen crossbar thickness for nut seat
APPROACH = 3;        // mm extra release above round tube
TUBE_L = 18;         // mm bought tube envelope length
SIZE = "M4";         // ISO metric thread, chosen hardware
SCREW_L = 25;        // mm ISO 4762 under-head length, chosen
CLR = 0.20;          // mm per face UNVERIFIED; never scaled
DRAW_CLR = 0.05;     // mm bought face envelope relief
PART = "all";        // frame | jaw | tube | screw | nut | all | none
POSE = 0;            // fraction: 0 pinched, 1 round tube plus approach
$fn = 32;

module pinch_tube_shutoff(od=OD, tube_wall=TUBE_WALL, depth=DEPTH, opening=OPENING,
    jaw_w=JAW_W, nose_r=NOSE_R, wall=WALL, wing_t=WING_T, bridge_z=BRIDGE_Z, bridge_t=BRIDGE_T,
    approach=APPROACH, tube_l=TUBE_L, size=SIZE, screw_l=SCREW_L, clr=CLR,
    draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn=FACETS;
    ni=nut_info(size); si=screw_info(size,head="socket",drive="hex");
    af=struct_val(ni,"width"); nh=struct_val(ni,"thickness");
    sd=struct_val(si,"diameter"); hd=struct_val(si,"head_size"); hh=struct_val(si,"head_height");
    ri=od/2-tube_wall;
    release=max(0,(POSE-0.4)/0.6);
    r=ri*min(1,POSE/0.4);
    R=r+tube_wall;
    half_straight=PI*(ri-r)/2;
    tube_z=wall+clr+R;
    jaw_z=wall+2*R+2*clr+approach*release;
    tip=jaw_z+wall+clr;
    nut_top=bridge_z+nh+2*clr;
    nut_z=nut_top-clr-nh;
    assert(POSE>=0 && POSE<=1);
    assert(ri>0 && clr>0 && draw_clr>0);
    assert(nose_r<=wall && 2*nose_r<jaw_w && wing_t>0 && wing_t<wall);
    assert(jaw_w<opening-2*clr && opening/2>half_straight+R);
    assert(jaw_z+wall+clr<bridge_z, "jaw collides with nut seat");
    assert(bridge_t>nh+2*clr+wall, "crossbar roof too thin");
    assert(tip+screw_l>bridge_z+bridge_t+clr, "screw head hits frame");
    assert(tip<nut_z && tip+screw_l>nut_top, "screw loses nut engagement");
    module xz(d) translate([0,d/2,0]) rotate([90,0,0]) linear_extrude(d) children();
    module frame() difference() {
        xz(depth) difference() {
            translate([-opening/2-wall,0]) square([opening+2*wall,bridge_z+bridge_t]);
            translate([-opening/2,wall]) square([opening,bridge_z-wall]);
        }
        // Side nut slot: the nut's hexagon + CLR swept to +Y in one hull (flats along X for
        // antirotation, hex-ended at -Y). It runs 1 mm below the crossbar underside so it opens
        // cleanly into the frame opening; its ceiling stays CLR over the nut's top.
        translate([0,0,bridge_z-1]) linear_extrude(nh+2*clr+1) hull()
            for(y=[0,depth]) translate([0,y]) rotate(30) hexagon(id=af+2*clr);
        translate([0,0,bridge_z-0.01])
            screw_hole(size,l=bridge_t+0.02,anchor=BOTTOM,$slop=0);
    }
    module jaw() translate([0,0,jaw_z]) xz(depth) union() {
        // Rounded central nose; wings locate on X posts and print inward from the flat top.
        hull() {
            for(x=[-jaw_w/2+nose_r,jaw_w/2-nose_r])
                translate([x,nose_r]) circle(r=nose_r);
        }
        translate([-opening/2+clr,wall-wing_t]) square([opening-2*clr,wing_t]);
    }
    // Clip the circular nose tops to WALL; one flat face is both screw seat and print bed.
    module jaw_clipped() intersection() {
        jaw();
        translate([-opening,-depth,jaw_z]) cube([2*opening,2*depth,wall]);
    }
    module stadium(rad) hull() {
        for(x=[-half_straight,half_straight]) translate([x,0]) circle(r=rad);
    }
    module tube() translate([0,0,tube_z]) xz(tube_l) difference() {
        stadium(R);
        if(r>0) stadium(r);
    }
    module screw() translate([0,0,tip]) union() {
        cylinder(d=sd-2*draw_clr,h=screw_l);
        translate([0,0,screw_l]) cylinder(d=hd-2*draw_clr,h=hh-draw_clr);
    }
    module nut() translate([0,0,nut_z]) difference() {
        // Flats along X, matching side-trap slot; standard ISO 4032 envelope.
        linear_extrude(nh-draw_clr) rotate(30) hexagon(id=af-2*draw_clr);
        translate([0,0,-0.01]) cylinder(d=sd+2*draw_clr,h=nh+0.02);
    }
    if(PART=="frame" || PART=="all") frame();
    if(PART=="jaw" || PART=="all") jaw_clipped();
    if(PART=="tube" || PART=="all") tube();
    if(PART=="screw" || PART=="all") screw();
    if(PART=="nut" || PART=="all") nut();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"frame\",\"jaw\",\"tube\",\"screw\",\"nut\"],\"bear\":[[\"frame\",\"jaw\"],[\"frame\",\"tube\"],[\"jaw\",\"tube\"],[\"jaw\",\"screw\"],[\"frame\",\"nut\"],[\"screw\",\"nut\"]],\"moves\":[\"jaw\",\"screw\",\"tube\"],\"stays\":[\"frame\",\"nut\"],\"clr\":",clr,",\"print\":{\"frame\":\"+y\",\"jaw\":\"-z\"},\"bought\":[\"tube\",\"screw\",\"nut\"]}"));
    if(EMIT) echo("DERIVED",str("tube_OD=",od," tube_wall=",tube_wall," jaw_gap=",jaw_z-wall,
        " nominal_closed_gap=",2*tube_wall," lift=",jaw_z-(wall+2*tube_wall+2*clr),
        " tube_area=",PI*(R*R-r*r)+4*half_straight*tube_wall," lumen_height=",2*r,
        " guide_gap=",clr," nut_AF=",af," nut_height=",nh," nut_roof=",bridge_z+bridge_t-nut_top,
        " screw=ISO4762_",size,"x",screw_l," nut=ISO4032_",size," engagement=",nh,
        " frame_bbox=",[opening+2*wall,depth,bridge_z+bridge_t]," fit_verified=0 pressure_verified=0"));
}
pinch_tube_shutoff(EMIT=true,FACETS=$fn);
