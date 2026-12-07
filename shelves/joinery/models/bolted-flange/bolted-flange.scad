// A1-16 — sleeved bolted flange; mm. Two complete printed bodies, not cutaways.
// Axial separation loads the bolt heads and nuts; metal sleeves carry tightening preload.
// Transverse shear bears on the male pilot OD / socket ID after the radial clearance closes.
// Dimensions from web/model.js; MEASURED: nothing. CLR is UNVERIFIED, not a load rating or seal.
// Chosen hardware: ISO 4762 M5x20 socket screws, ISO 4032 M5 nuts; smooth envelopes, no threads.
// Sleeves are cut metal tube, OD9.4 / ID5.4, CUT 12.0 = both flanges (no stock standard claimed).
// Hardware departs from the teaching envelopes: actual 8.5x5 heads and 8 AF x4.7 nuts.
// No library needed: sleeve passages are plain cylindrical fits, no screw holes or nut traps.
// POSE is fastener removal: nuts lift, then screws withdraw, then sleeves lift; flanges stay held.
// PETG: male tube end down (+z), SUPPORT the projecting flange underside; clean all sleeve bores.
// Female socket face down (+z); its recess roof is a 50 deg cone (pilot tip gap only, bears nothing).
// The male needs slicer supports under its flange: Jacob accepted the 12.5 mm ledge so (print_accept).
// Drawn snug, faces 0.2 apart: tightening closes that gap, clamping the flanges until the sleeves bear.
// No pressure, torque, strength or creep validation. Metal sleeves and fasteners must be bought.
FLANGE_D = 40; // mm flange diameter
FLANGE_T = 6; // mm flange thickness
TUBE_R = 7.5; // mm stub outside radius
BORE_R = 3.5; // mm continuous bore radius
STUB = 16; // mm tube length
PILOT_R = 5.5; // mm pilot outside radius
PILOT_H = 3; // mm pilot projection / socket depth
BOLT_D = 5; // mm M5 nominal diameter
BOLT_L = 20; // mm ISO 4762 under-head length, chosen standard length
BOLT_CIRCLE = 13; // mm bolt circle radius
SLEEVE_WALL = 2; // mm metal sleeve wall
HEAD_D = 8.5; // mm ISO 4762 M5 head diameter
HEAD_H = 5; // mm ISO 4762 M5 head height
NUT_AF = 8; // mm ISO 4032 M5 across flats
NUT_H = 4.7; // mm ISO 4032 M5 thickness
CLR = 0.20; // mm per face, UNVERIFIED
DRAW_CLR = 0.05; // mm bought envelope relief at bearing faces
TRAVEL = 32; // mm hardware withdrawal stroke
PART = "all"; // male | female | bolt_1..4 | nut_1..4 | sleeve_1..4 | all | none
POSE = 0; // unitless 0 assembled; 1 hardware removed, printed flanges stay located
$fn = 48; // facets

module bolted_flange(flange_d=FLANGE_D, flange_t=FLANGE_T, tube_r=TUBE_R, bore_r=BORE_R,
    stub=STUB, pilot_r=PILOT_R, pilot_h=PILOT_H, bolt_d=BOLT_D, bolt_l=BOLT_L,
    bolt_circle=BOLT_CIRCLE, sleeve_wall=SLEEVE_WALL, head_d=HEAD_D, head_h=HEAD_H,
    nut_af=NUT_AF, nut_h=NUT_H, clr=CLR, draw_clr=DRAW_CLR, travel=TRAVEL,
    PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn=FACETS;
    eps=0.01;
    si=bolt_d/2+clr;
    so=si+sleeve_wall;
    hole=so+clr;
    upper=flange_t+clr;
    stack=2*flange_t+clr;
    socket=pilot_r+clr;
    win=function(a,b) max(0,min(1,(POSE-a)/(b-a)));
    nut_up=travel*win(0,0.3);
    bolt_down=travel*win(0.3,0.65);
    sleeve_up=travel*win(0.65,1);
    names=concat(["male","female"], [for(i=[1:4]) str("bolt_",i)],
        [for(i=[1:4]) str("nut_",i)], [for(i=[1:4]) str("sleeve_",i)]);
    bought=[for(i=[2:13]) names[i]];
    assert(POSE>=0 && POSE<=1);
    assert(clr>0 && draw_clr>0 && draw_clr<clr);
    assert(min(flange_d/2-bolt_circle-hole,bolt_circle-hole-socket,
        pilot_r-bore_r,tube_r-bore_r,flange_t-pilot_h)>=2);
    assert(pilot_h>clr && bolt_l>=stack+nut_h);
    assert(head_d/2>si && nut_af/2>si,"hardware must bear on sleeve ends");
    assert(bolt_circle-max(head_d/2,nut_af/sqrt(3))>tube_r);
    assert(travel>bolt_l && travel>stack);
    assert(PART=="all" || PART=="none" || len([for(n=names) if(n==PART) n])>0);

    module ring(ro,ri,h,z) translate([0,0,z]) difference() {
        cylinder(r=ro,h=h);
        translate([0,0,-eps]) cylinder(r=ri,h=h+2*eps);
    }
    module passages(z,h) for(i=[0:3]) rotate([0,0,i*90])
        translate([bolt_circle,0,z-eps]) cylinder(r=hole,h=h+2*eps);
    module male() difference() {
        union() {
            ring(flange_d/2,bore_r,flange_t,0);
            ring(tube_r,bore_r,stub+eps,-stub);
            ring(pilot_r,bore_r,pilot_h+eps,flange_t-eps);
        }
        passages(0,flange_t);
    }
    module female() difference() {
        union() {
            ring(flange_d/2,bore_r,flange_t,upper);
            ring(tube_r,bore_r,stub+eps,stack-eps);
        }
        translate([0,0,upper-eps]) cylinder(r=socket,h=pilot_h+eps);
        // Print roof: a 50 deg cone, not a flat annulus hanging off the bore.
        translate([0,0,upper+pilot_h-eps])
            cylinder(r1=socket+eps/1.2,r2=bore_r-0.5,h=(socket+eps/1.2-bore_r+0.5)*1.2);
        passages(upper,flange_t);
    }
    module bolt() translate([0,0,-bolt_down]) union() {
        translate([0,0,-head_h]) cylinder(d=head_d-2*draw_clr,h=head_h-draw_clr);
        translate([0,0,-2*draw_clr]) cylinder(d=bolt_d-2*draw_clr,h=bolt_l+2*draw_clr);
    }
    module nut() translate([0,0,stack+draw_clr+nut_up]) difference() {
        cylinder(r=(nut_af-2*draw_clr)/sqrt(3),h=nut_h-draw_clr,$fn=6);
        translate([0,0,-eps]) cylinder(d=bolt_d+2*draw_clr,h=nut_h+2*eps);
    }
    if(PART=="male" || PART=="all") male();
    if(PART=="female" || PART=="all") female();
    for(i=[1:4]) rotate([0,0,(i-1)*90]) translate([bolt_circle,0,0]) {
        if(PART==str("bolt_",i) || PART=="all") bolt();
        if(PART==str("nut_",i) || PART=="all") nut();
        if(PART==str("sleeve_",i) || PART=="all") ring(so,si,2*flange_t,sleeve_up);
    }
    quote=function(s) str("\"",s,"\"");
    list=function(a) str("[",a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],a[9],a[10],a[11],"]");
    hw=[for(i=[0:11]) str(i?",":"",quote(bought[i]))];
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"male\",\"female\",",
        hw[0],hw[1],hw[2],hw[3],hw[4],hw[5],hw[6],hw[7],hw[8],hw[9],hw[10],hw[11],"],",
        "\"bear\":[[\"male\",\"female\"]],\"moves\":",list(hw),",",
        "\"stays\":[\"male\",\"female\"],\"clr\":",clr,",
        \"print\":{\"male\":\"+z\",\"female\":\"+z\"},\"print_accept\":{\"male\":{\"kind\":\"ledge\",\"upto\":12.5,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports under the flange; the bolt heads clamp it flat\"}},\"bought\":",list(hw),"}"));
    if(EMIT) echo("DERIVED",str("flange_d=",flange_d," stack=",stack," sleeve_id=",2*si,
        " sleeve_od=",2*so," sleeve_hole=",2*hole," pilot_d=",2*pilot_r," socket_d=",2*socket,
        " pilot_engagement=",pilot_h-clr," pilot_tip_gap=",clr," flange_face_gap=",clr,
        " tube_bore=",2*bore_r," sleeve_cut_length=",2*flange_t," bolt_length=",bolt_l,
        " bolt_protrusion=",bolt_l-stack-nut_h," hardware_travel=",travel," fit_verified=0"));
}
bolted_flange(EMIT=true,FACETS=$fn);
