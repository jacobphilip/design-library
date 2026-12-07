// A10-56: collar plates at the peak; six printed coupons, Shawver Fig. 7 / web/model.js.
// Load: plank thrust passes via bore walls into six rods in double shear and across the collars.
// Flat collar cheeks carry clamp pressure; bought washers spread head/nut bearing loads.
// Source: 2x8 roof, 2x6 sub-supports, 2x12 collars; roof 3.8:12, sub-support 43.5 degrees.
// CHOSEN: 1:4 nominal sections, shortened 110 mm collars and 60 mm roof stubs (not 5 ft collars).
// Hole fractions and overlap-midpoint placement follow the page. Scaled carriage bolts become DIN 976-1 M2 rod cut
// to 45 (ISO 4762 M2 stops at 20), an ISO 4032 M2 nut and ISO 7089 M2 washer on each end.
// MEASURED: nothing. CLR=0.20 mm per face UNVERIFIED; no strength or torque claim.
// BOSL2 owns the clearance holes (ISO 273 normal, 2.4 = 2+2*CLR) and nut sizes; hardware is unthreaded envelopes.
// CNC: one flat-face setup per piece, profile and drill through; no reentrant corners to dogbone.
// BIT_D is the profile cutter, NOT the M2 drill. DOGBONE has no applicable corners here.
// POSE withdraws hardware only: +x nuts and washers first, then rods with their -x nut and washer; printed pieces stay.
// PETG: all six broad -x faces down, build +x; bores vertical. Watch elephant foot and clamp creep.
// Clearance gaps represent dry fit; tightening closes them in the physical assembly.
STOCK = 12.7; // mm nominal 2 inch plank thickness at 1:4; full size 50.8
CLR = 0.20; // mm per face, UNVERIFIED; never scaled
BIT_D = 6.35; // mm profile router bit; holes use a separate drill
DOGBONE = true; // bool, no internal profile corners in these parts
DRAW_CLR = 0.05; // mm bought envelope seating-face relief
PART = "all"; // roof_w | roof_e | sub_w | sub_e | collar_near | collar_far | rod1..6 | nut_a1..6 | nut_b1..6 | washer_a1..6 | washer_b1..6 | all | none
POSE = 0; // ratio 0 assembled; 1 hardware removed, coupons stationary
include <BOSL2/std.scad>
include <BOSL2/screws.scad>

module collar_plates_peak(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    t=stock; k=t/2; slope=3.8/12; a=tan(43.5);
    L=60*t/12.7; hl=55*t/12.7;
    dr=8*k*sqrt(1+slope*slope); ds=6*k*sqrt(1+a*a);
    ct=-slope*hl-clr; cb=ct-12*k; z0=-dr-clr;
    outer=1.5*t+clr;
    ni=nut_info("M2");
    af=struct_val(ni,"width"); nh=struct_val(ni,"thickness");
    wt=0.3; wd=5; rod_l=45; // mm ISO 7089 M2 washer envelope; DIN 976-1 M2 rod cut length CHOSEN
    bore=max(2.4,2+2*clr); // mm ISO 273 normal M2 clearance plus 4*$slop
    ease=function(lo,hi) max(0,min(1,(POSE-lo)/(hi-lo)));
    midr=function(y) (max(-slope*y-dr,cb)+min(-slope*y,ct))/2;
    mids=function(y) (max(z0-a*y-ds,cb)+min(z0-a*y,ct))/2;
    holes=concat([for(s=[-1,1], f=[0.45,0.85]) [s*f*hl,midr(f*hl),0]],
                 [for(s=[-1,1]) [s*0.2*hl,mids(0.2*hl),1]]);
    names=["roof_w","roof_e","sub_w","sub_e","collar_near","collar_far"];
    rods=[for(i=[1:6]) str("rod",i)];
    na=[for(i=[1:6]) str("nut_a",i)];
    nb=[for(i=[1:6]) str("nut_b",i)];
    wa=[for(i=[1:6]) str("washer_a",i)];
    wb=[for(i=[1:6]) str("washer_b",i)];
    bought=concat(rods,na,nb,wa,wb);
    parts=concat(names,bought);
    jsonlist=function(v) str("[", str_join([for(n=v) str("\"",n,"\"")],","), "]");
    assert(POSE>=0 && POSE<=1 && clr>0 && t>0);
    assert(2*(outer+wt+nh+2*draw_clr) <= rod_l,"M2 rod too short for this stock");
    // Maps polygon coordinates to the assembly yz plane; extrusion grows +x.
    module yz(x,h) multmatrix([[0,0,1,x],[1,0,0,0],[0,1,0,0],[0,0,0,1]]) linear_extrude(h) children();
    module along_x(x,h) translate([x,0,0]) rotate([0,90,0]) children();
    module plank(q,x,type,side=0) difference() {
        yz(x,t) polygon(q);
        for(b=holes) if(type==2 || (b[2]==type && side*b[0]>0))
            translate([0,b[0],b[1]]) along_x(x-0.01,t+0.02)
                screw_hole("M2",l=t+0.02,anchor=BOTTOM,$slop=(bore-2.4)/4,$fn=32);
    }
    for(j=[0:5]) if(PART==names[j] || PART=="all") {
        s=j%2==0?-1:1;
        if(j<4) {
            sub=j>=2; len=sub?0.8*L:L; sl=sub?a:slope; dz=sub?ds:dr; top=sub?z0:0;
            q=[[s*clr/2,top-sl*clr/2],[s*len,top-sl*len],
               [s*len,top-sl*len-dz],[s*clr/2,top-sl*clr/2-dz]];
            plank(q,-t/2,sub?1:0,s);
        } else plank([[-hl,cb],[hl,cb],[hl,ct],[-hl,ct]],s<0?-outer:t/2+clr,2);
    }
    // ISO 4032 M2 nut envelope, DRAW_CLR under across flats and on its seating face.
    module nut_() difference() {
        cylinder(d=(af-2*draw_clr)/cos(30),h=nh-draw_clr,$fn=6);
        translate([0,0,-0.01]) cylinder(d=2+2*draw_clr,h=nh+0.02,$fn=32);
    }
    for(i=[0:5]) translate([0,holes[i][0],holes[i][1]]) {
        // Hardware moves axially through its own bore, never across another member.
        out=(rod_l+2*outer+10)*ease(0.5,1);              // rod, nut_a and washer_a withdraw -x
        bx=-outer-wt-draw_clr-out;                       // nut_a's seating face
        nx=outer+wt+draw_clr+60*ease(0,0.4);             // nut_b's seating face
        if(PART==rods[i] || PART=="all") along_x(-rod_l/2-out,rod_l) cylinder(d=2-2*draw_clr,h=rod_l,$fn=32);
        if(PART==na[i] || PART=="all") along_x(bx-nh+draw_clr,nh) nut_();
        if(PART==nb[i] || PART=="all") along_x(nx,nh) nut_();
        for(w=[0:1]) if(PART==(w==0?wa[i]:wb[i]) || PART=="all")
            along_x(w==0?bx+draw_clr:outer+draw_clr+40*ease(0.2,0.4),wt-draw_clr)
                difference() {
                    cylinder(d=wd,h=wt-draw_clr,$fn=32);
                    translate([0,0,-0.01]) cylinder(d=2.2,h=wt+0.02,$fn=32);
                }
    }
    if(EMIT) echo("MANIFEST",str("{\"parts\":",jsonlist(parts),",\"bear\":[[\"roof_w\",\"collar_near\"],[\"roof_e\",\"collar_near\"],[\"sub_w\",\"collar_near\"],[\"sub_e\",\"collar_near\"],[\"roof_w\",\"collar_far\"],[\"roof_e\",\"collar_far\"],[\"sub_w\",\"collar_far\"],[\"sub_e\",\"collar_far\"]],\"moves\":",jsonlist(bought),",\"stays\":",jsonlist(names),",\"clr\":",clr,",\"print\":{\"roof_w\":\"+x\",\"roof_e\":\"+x\",\"sub_w\":\"+x\",\"sub_e\":\"+x\",\"collar_near\":\"+x\",\"collar_far\":\"+x\"},\"bought\":",jsonlist(bought),"}"));
    if(EMIT) echo("DERIVED",str("section_scale=",stock/50.8," collar_length=",2*hl," roof_stub_reach=",L," thickness=",t," bore_d=",bore," grip=",2*outer," rod=DIN 976-1 M2 x",rod_l," nuts=ISO 4032 M2 washers=ISO 7089 M2 fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
collar_plates_peak(EMIT=true);
