// A10-54: coupling block in the purlin plate; five whole printed members, mm.
// Load: bolt shanks bear on the four bores in double shear; block carries across both butts.
// Source: INDEX.md and web/model.js: 2x8 planks, 2-in space, staggered bolt heights .7/.3.
// MEASURED: nothing. STOCK=12.7 represents 2 inches at 1:4 (full-size STOCK=50.8).
// CHOSEN coupon lengths: block 8*STOCK, plank halves 4.5*STOCK, shorter than the page.
// CHOSEN hardware substitution: four ISO 4762 M2x45, ISO 4032 M2 nuts, eight ISO 7089 washers.
// BOSL2 owns screw holes and hardware dimensions; bought hardware is unthreaded envelopes.
// CLR is UNVERIFIED and never scales. Block has CLR each cheek; butts have 2*CLR gap.
// CNC: one broad-face setup per piece: rectangular outline and through bores; drill M2 holes.
// No reentrant outline corners or pockets: DOGBONE has no corners to relieve.
// PETG: all five members broad -Y face down, build +Y; bores vertical, no supports.
// Watch elephant foot at cheeks and hole mouths; coupon is a fit demonstration, not a load rating.
// POSE 0 assembled; bolts/nuts withdraw first, washers next, then planks separate sideways.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
STOCK = 12.7;       // mm plank thickness; full-size 50.8, default 1:4
BIT_D = 6.35;       // mm router bit; small bores require a drill operation
DOGBONE = true;     // boolean; no internal outline corners in this joint
CLR = 0.20;         // mm per face, UNVERIFIED, absolute at every scale
DRAW_CLR = 0.05;    // mm bought envelope seat offset / radial reduction
BOLT_L = 45;        // mm chosen ISO 4762 M2 stock length, change with STOCK
WASHER_OD = 5;      // mm ISO 7089 M2 nominal outside diameter
WASHER_ID = 2.2;    // mm ISO 7089 M2 nominal bore
WASHER_T = 0.3;     // mm ISO 7089 M2 nominal thickness
PART = "all";       // coupling | near_west | near_east | far_west | far_east | bolt_1..4 | nut_1..4 | washer_near_1..4 | washer_far_1..4 | all | none
POSE = 0;           // fraction 0..1, staged disassembly
$fn = 32;           // facets per round bore/envelope

function pcb_json(a, i=0) = i == len(a) ? "" : str(i ? "," : "", "\"", a[i], "\"", pcb_json(a,i+1));
module purlin_coupling_block(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        draw_clr=DRAW_CLR, bolt_l=BOLT_L, washer_od=WASHER_OD, washer_id=WASHER_ID,
        washer_t=WASHER_T, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn=FACETS;
    w=4*stock; hf=4*stock; end=4.5*stock; outer=1.5*stock;
    scr=screw_info("M2",head="socket",drive="hex");
    nut=nut_info("M2");
    hd=struct_val(scr,"head_size"); hh=struct_val(scr,"head_height");
    af=struct_val(nut,"width"); nh=struct_val(nut,"thickness");
    holes=[for(i=[0:3]) [[-.75,-.3,.3,.75][i]*hf, w*(i%2 ? .3 : .7)]];
    printed=["coupling","near_west","near_east","far_west","far_east"];
    hardware=[for(i=[1:4]) each [str("bolt_",i),str("nut_",i),str("washer_near_",i),str("washer_far_",i)]];
    parts=concat(printed,hardware);
    ramp=function(a,b) min(1,max(0,(POSE-a)/(b-a)));
    withdraw=(bolt_l+2*stock)*ramp(0,.45);
    // Washers slide less than the bolt withdrew (3*stock < bolt_l+2*stock), so a near washer never runs into the head.
    wash_travel=3*stock*ramp(.45,.65);
    plank_travel=3*stock*ramp(.65,1);
    assert(POSE>=0 && POSE<=1);
    assert(stock>2*clr && clr>0 && draw_clr>0 && draw_clr<washer_t/2);
    assert(bolt_l>=3*stock+2*washer_t+nh+1, "Choose a longer bought M2 bolt for this STOCK");
    assert(w*.3-(1+clr)>1.2 && .25*hf-(1+clr)>1.2, "Insufficient bore edge distance");
    assert(PART=="all" || PART=="none" || len([for(p=parts) if(p==PART) 1])>0, "Unknown PART");
    module along_y(x,y,z) translate([x,y,z]) rotate([-90,0,0]) children();
    module member(x0,x1,y0,t) difference() {
        translate([x0,y0,0]) cube([x1-x0,t,w]);
        for(h=holes) if(h[0]>x0 && h[0]<x1)
            along_y(h[0],y0-.01,h[1])
                screw_hole("M2",l=t+.02, oversize=2*clr, anchor=BOTTOM, $slop=0);
    }
    if(PART=="all" || PART=="coupling") member(-hf,hf,-stock/2+clr,stock-2*clr);
    for(s=[-1,1], side=[0,1]) {
        name=str(s<0?"near_":"far_",side==0?"west":"east");
        if(PART=="all" || PART==name)
            translate([0,s*plank_travel,0])
                member(side==0?-end:clr, side==0?-clr:end, s<0?-outer:stock/2, stock);
    }
    module washer() difference() {
        cylinder(d=washer_od-2*draw_clr,h=washer_t-2*draw_clr);
        translate([0,0,-.01]) cylinder(d=washer_id+2*draw_clr,h=washer_t+.02);
    }
    for(i=[0:3]) {
        x=holes[i][0]; z=holes[i][1];
        // Head seat at outer washer; shaft reaches the far nut. No helical threads.
        head_seat=-outer-washer_t;
        if(PART=="all" || PART==str("bolt_",i+1))
            along_y(x,head_seat-withdraw,z) union() {
                translate([0,0,-hh]) cylinder(d=hd-2*draw_clr,h=hh-draw_clr);
                translate([0,0,-2*draw_clr]) cylinder(d=2-2*draw_clr,h=bolt_l+draw_clr);
            }
        if(PART=="all" || PART==str("nut_",i+1))
            along_y(x,outer+washer_t+draw_clr+2*withdraw,z) difference() {
                cylinder(d=(af-2*draw_clr)/cos(30),h=nh-2*draw_clr,$fn=6);
                translate([0,0,-.01]) cylinder(d=2+2*draw_clr,h=nh+.02);
            }
        if(PART=="all" || PART==str("washer_near_",i+1))
            along_y(x,-outer-washer_t+draw_clr-wash_travel,z) washer();
        if(PART=="all" || PART==str("washer_far_",i+1))
            along_y(x,outer+draw_clr+wash_travel,z) washer();
    }
    if(EMIT) echo("MANIFEST",str("{\"parts\":[",pcb_json(parts),"],\"bear\":[[\"coupling\",\"near_west\"],[\"coupling\",\"near_east\"],[\"coupling\",\"far_west\"],[\"coupling\",\"far_east\"]],\"moves\":[",pcb_json(concat([for(i=[1:4]) printed[i]],hardware)),"],\"stays\":[\"coupling\"],\"clr\":",clr,",\"print\":{\"coupling\":\"+y\",\"near_west\":\"+y\",\"near_east\":\"+y\",\"far_west\":\"+y\",\"far_east\":\"+y\"},\"bought\":[",pcb_json(hardware),"]}"));
    if(EMIT) echo("DERIVED",str("scale=",stock/50.8," block=",2*hf,"x",w,"x",stock-2*clr," plank_length=",end-clr," assembled_length=",2*end," grip=",3*stock," butt_gap=",2*clr," cheek_gap=",clr," hole_d=",2+2*clr," bolt=ISO 4762 M2x",bolt_l," nut=ISO 4032 M2 washers=ISO 7089 M2 x8 bolt_projection=",bolt_l-3*stock-2*washer_t-nh," overlap_each_side=",hf-clr," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
purlin_coupling_block(EMIT=true,FACETS=$fn);
