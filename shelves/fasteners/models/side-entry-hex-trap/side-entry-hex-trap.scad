// F3-02 Side-entry hex trap: whole block, not the web/model.js half-section. Units mm.
// Load: M5 screw tension +Z pulls ISO 4032 nut into the roof underside; hex flats resist torque.
// BOSL2 owns the ISO sizes and screw clearance hole; the trap is one drawn outline. Threads are smooth envelopes.
// MEASURED: nothing. Page defaults: AF8 x 4.7 nut, W36, half-depth7.2, roof/floor3, travel28.
// Choices: mirror page depth to 14.4; omit illustrative bracket/tool; screw ISO 4762 M5x10.
// Keeper is a 1.2 mm blade in a transverse groove, 1 mm engagement into roof and floor;
// chosen instead of the page's unguided 3 mm cover. A 3 mm pull tab stops insertion at -Y.
// Install with +Y downward: gravity seats the tab; this is not a vibration-proof keeper lock.
// Service: withdraw keeper -Y, back screw clear +Z, then extract nut +X. POSE 0 assembled.
// CLR 0.20 per face UNVERIFIED. Nut/roof load gap includes DRAW_CLR; tighten to take it up.
// Print PETG: host +Y face down, grow -Y (nut roof/floor stand vertical, groove runs up, M5 bore a short
// arch); keeper bottom (-Z face) down, grow +Z.
// Inspect groove lips, elephant foot and nut fit; roof peel and pull-out strength untested.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M5";         // ISO metric nut/screw size
W = 36;              // mm block along X, page
DEPTH = 14.4;        // mm full block along Y, mirrored page half-depth
FLOOR_T = 3;         // mm floor, page
ROOF_T = 3;          // mm roof, page
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelope seating relief
KEEPER_T = 1.2;      // mm chosen blade thickness along X
ENGAGE = 1;          // mm blade overlap into roof and floor
GATE_X = 14;         // mm chosen blade centre from bolt axis
TAB = 3;            // mm chosen pull-tab depth along Y
BOLT_L = 10;         // mm chosen ISO 4762 screw length under head
TRAVEL = 28;         // mm nut withdrawal along +X, page
PART = "all";        // host | keeper | nut | bolt | all | none
POSE = 0;            // 0 assembled; 0-.3 keeper out; .3-.65 screw up; .65-1 nut out
$fn = 32;

module side_entry_hex_trap(size=SIZE, w=W, depth=DEPTH, floor_t=FLOOR_T, roof_t=ROOF_T,
        clr=CLR, draw_clr=DRAW_CLR, keeper_t=KEEPER_T, engage=ENGAGE, gate_x=GATE_X,
        tab=TAB, bolt_l=BOLT_L, travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn=FACETS;
    ni=nut_info(size);
    si=screw_info(str(size, ",", bolt_l), head="socket", drive="hex");
    af=struct_val(ni,"width");
    nh=struct_val(ni,"thickness");
    diam=struct_val(si,"diameter");
    hd=struct_val(si,"head_size");
    hh=struct_val(si,"head_height");
    key=struct_val(si,"drive_size");
    socket=struct_val(si,"drive_depth");
    slot_h=nh+2*clr;
    hy=af/2+clr;                       // trap half-width across flats
    roof_z=floor_t+slot_h;
    height=roof_z+roof_t;
    groove_w=keeper_t+2*clr;
    blade_z=floor_t-engage;
    blade_h=slot_h+2*engage;
    blade_y=-depth/2-clr;
    win=function(a,b) max(0,min(1,(POSE-a)/(b-a)));
    ky=-(depth+2*clr+tab)*win(0,.3);
    bz=(bolt_l+clr)*win(.3,.65);
    nx=travel*win(.65,1);
    // Head clears roof by CLR; nominal nut is CLR below roof. Smooth screw enters nut bore.
    head_z=height+clr;
    nut_z=floor_t+clr;
    assert(POSE>=0 && POSE<=1 && clr>0);
    assert(depth/2-(af/2+clr)>=2, "insufficient side ligament");
    assert(floor_t-engage-clr>=1.2 && roof_t-engage-clr>=1.2, "thin groove lips");
    assert(groove_w<=2, "groove ledge exceeds chosen print allowance");
    assert(gate_x-groove_w/2>af/sqrt(3)+clr && gate_x+groove_w/2<w/2);
    assert(travel-af/sqrt(3)>w/2, "nut does not fully exit");
    assert(bolt_l>head_z-nut_z && bolt_l<head_z, "screw must engage nut without exiting floor");

    module host() difference() {
        translate([-w/2,-depth/2,0]) cube([w,depth,height]);
        // Side trap as ONE outline: hex (flats at +-hy) and its slot out through +X. BOSL2's nut_trap_side
        // unions a hexagon and a cuboid whose faces are only nearly coplanar, and the host came out not watertight.
        translate([0,0,floor_t]) linear_extrude(slot_h)
            polygon([[w/2+.01,-hy],[w/2+.01,hy],[-hy/sqrt(3),hy],[-2*hy/sqrt(3),0],[-hy/sqrt(3),-hy]]);
        // Round M5 clearance bore: horizontal in the -Y print, a short arch, no teardrop needed.
        translate([0,0,-.01]) screw_hole(size,l=height+.02,anchor=BOTTOM,$slop=0);
        translate([gate_x-groove_w/2,-depth/2-.01,blade_z-clr])
            cube([groove_w,depth+.02,blade_h+2*clr]);
    }
    module keeper() translate([0,ky,0]) union() {
        // Blade starts 0.01 inside the tab, so the tab's inner face stays CLR off the host's -Y face.
        translate([gate_x-keeper_t/2,blade_y-.01,blade_z]) cube([keeper_t,depth+.01,blade_h]);
        // Tab extends toward the extraction side only.
        translate([gate_x-keeper_t/2,blade_y-tab,blade_z]) cube([keeper_t+tab,tab,blade_h]);
    }
    module nut_envelope() translate([nx,0,nut_z+draw_clr]) difference() {
        linear_extrude(nh-2*draw_clr) hexagon(id=af-2*draw_clr);
        translate([0,0,-.01]) cylinder(d=diam+2*draw_clr,h=nh+.02);
    }
    module bolt_envelope() translate([0,0,bz]) difference() {
        union() {
            translate([0,0,head_z-bolt_l]) cylinder(d=diam-2*draw_clr,h=bolt_l+.01);
            translate([0,0,head_z]) cylinder(d=hd-2*draw_clr,h=hh-draw_clr);
        }
        translate([0,0,head_z+hh-socket]) linear_extrude(socket+.01) hexagon(id=key);
    }
    if(PART=="host" || PART=="all") host();
    if(PART=="keeper" || PART=="all") keeper();
    if(PART=="nut" || PART=="all") nut_envelope(); // ISO 4032 M5
    if(PART=="bolt" || PART=="all") bolt_envelope(); // ISO 4762 M5x10
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"host\",\"keeper\",\"nut\",\"bolt\"],\"bear\":[[\"host\",\"nut\"],[\"host\",\"keeper\"],[\"nut\",\"bolt\"]],\"moves\":[\"keeper\",\"bolt\",\"nut\"],\"stays\":[\"host\"],\"clr\":",clr,",\"print\":{\"host\":\"-y\",\"keeper\":\"+z\"},\"bought\":[\"nut\",\"bolt\"]}"));
    if(EMIT) echo("DERIVED",str("size=",size," block=",w,"x",depth,"x",height,
        " nut_af=",af," nut_h=",nh," slot_w=",af+2*clr," slot_h=",slot_h,
        " roof=",roof_t," floor=",floor_t," groove_w=",groove_w," keeper_engagement=",engage,
        " keeper_travel=",depth+2*clr+tab," nut_travel=",travel," bolt_l=",bolt_l,
        " nut_roof_gap=",clr+draw_clr," screw_engagement=",min(nh,head_z-nut_z)-max(0,head_z-bolt_l-nut_z),
        " retention=gravity_+Y fit_verified=0 strength_verified=0"));
}
side_entry_hex_trap(EMIT=true,FACETS=$fn);
