// A6-53 bolster on a post under a beam; dimensions in mm. No library; plain solids.
// Load: beam underside -> bolster top -> post shoulders; tenon cheeks locate,
// transverse peg retains the bolster; two wooden dowels prevent beam sliding.
// Source: local web/model.js and INDEX.md. MEASURED: nothing; fits UNVERIFIED.
// Chosen STOCK=16 halves the page coupon (110 mm beam); STOCK=256 represents
// its nominal 10-inch post. All timber proportions follow STOCK; clearance does not.
// Tenon, peg and dowels are the page's interpretation, not measured historic details.
// 1/8 in bit: the 5.4 mm mortise is narrower than a 1/4 in bit; mortise ends keep 0.9 mm flat.
// Bought, no standard, named by spec: dowels = Ø1.5 hardwood (birch) dowel rod cut to 8.5; peg = the same
// rod cut to 19 (Ø 3, lengths 17 and 38, all x STOCK/32). Envelopes are drawn DRAW_CLR under on the diameter.
// CNC setups: post end upright mills stub tenon, side drills peg; bolster underside
// pockets mortise, side drills peg, top drills dowels; beam underside drills sockets.
// CNC echo counts these seven face setups across the three timbers (grade category 2).
// PETG: post base down (+z); bolster top down (-z); beam underside down (+z).
// Small bore ceilings bridge; watch the tenon root. The peg is bought rod, not printed.
// POSE is staged service disassembly, not load motion: beam, dowels, peg, bolster.
STOCK = 16;         // mm post section; full-size reference 256 mm
BIT_D = 3.175;      // mm router bit (1/8 in), absolute at every scale
DOGBONE = true;     // boolean; false for square hand-cut mortise
CLR = 0.20;         // mm per mating face, UNVERIFIED; never scaled
DRAW_CLR = 0.05;    // mm radial/end undersize of bought envelopes
PART = "all";      // post | bolster | beam | peg | dowel_a | dowel_b | all | none
POSE = 0;          // fraction 0 assembled; 1 service disassembly complete
$fn = 32;          // facets per circle

module bolster_on_post(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn=FACETS;
    s=stock/32;
    ph=70*s; bl=133*s; bd=22*s; bw=25*s; bh=54*s; beam_l=220*s;
    tx=25*s; ty=10*s; tl=13*s; peg_d=3*s; dw=3*s; dx=45*s;
    din=8*s; dup=9*s; pz=tl/2; h=stock/2;
    bottom=clr; top=bd-clr/2; beam_bottom=bd+clr/2;
    mx=tx/2+clr; my=ty/2+clr;
    r=bit_d/2; inset=(r-0.05)/sqrt(2);
    win=function(a,b) max(0,min(1,(POSE-a)/(b-a)));
    beam_up=150*s*win(0,0.25);
    dowel_up=100*s*win(0.25,0.5);
    peg_out=70*s*win(0.5,0.75);
    bolster_up=50*s*win(0.75,1);
    assert(POSE>=0 && POSE<=1 && clr>0);
    assert(min(stock,bit_d)>0 && draw_clr>=0 && dw>2*draw_clr);
    assert(tl+2*clr<top && bd-din-clr>bottom);
    assert(pz-peg_d/2-clr>bottom && pz+peg_d/2+clr<tl);
    assert(bit_d<=2*my, "Bit wider than the mortise; enlarge STOCK or choose a smaller BIT_D");
    assert(!dogbone || (inset<min(mx,my) && max(my,r-inset+my)<h-1.2),
        "Router relief too large for this stock; enlarge STOCK or choose a smaller BIT_D");
    assert(dx+dw/2+clr<bl/2 && bw/2>dw/2+clr);

    module peg_bore() translate([0,h+1,pz]) rotate([90,0,0])
        cylinder(d=peg_d+2*clr,h=stock+2);
    module sockets(z0,z1) for(x=[-dx,dx]) translate([x,0,z0])
        cylinder(d=dw+2*clr,h=z1-z0);
    module mortise() {
        translate([-mx,-my,bottom-1]) cube([2*mx,2*my,tl+2*clr-bottom+1]);
        // Centres lie INSIDE the rectangular cut-away, towards its centre on each bisector.
        // The cutter extends 0.05 mm past each square corner; tenon stays square.
        if(dogbone) for(x=[-1,1],y=[-1,1])
            translate([x*(mx-inset),y*(my-inset),bottom-1])
                cylinder(r=r,h=tl+2*clr-bottom+1);
    }
    module post() difference() {
        union() {
            translate([-h,-h,-ph]) cube([stock,stock,ph]);
            translate([-tx/2,-ty/2,-0.01]) cube([tx,ty,tl+0.01]);
        }
        peg_bore();
    }
    module bolster() difference() {
        translate([-bl/2,-h,bottom]) cube([bl,stock,top-bottom]);
        mortise();
        peg_bore();
        sockets(bd-din-clr,top+1);
    }
    module beam() difference() {
        translate([-beam_l/2,-bw/2,beam_bottom]) cube([beam_l,bw,bd+bh-beam_bottom]);
        sockets(beam_bottom-1,bd+dup+clr);
    }
    // Bought: Ø1.5 hardwood dowel rod (at STOCK 16) cut to length, as the dowels below.
    module peg() translate([0,-h-3*s,pz]) rotate([-90,0,0]) cylinder(d=peg_d-2*draw_clr,h=stock+6*s);
    module dowel(x) translate([x,0,bd-din+draw_clr+dowel_up])
        cylinder(d=dw-2*draw_clr,h=din+dup-2*draw_clr);
    if(PART=="all" || PART=="post") post();
    if(PART=="all" || PART=="bolster") translate([0,0,bolster_up]) bolster();
    if(PART=="all" || PART=="beam") translate([0,0,beam_up]) beam();
    if(PART=="all" || PART=="peg") translate([0,peg_out,0]) peg();
    if(PART=="all" || PART=="dowel_a") dowel(-dx);
    if(PART=="all" || PART=="dowel_b") dowel(dx);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"post\",\"bolster\",\"beam\",\"peg\",\"dowel_a\",\"dowel_b\"],\"bear\":[[\"post\",\"bolster\"],[\"bolster\",\"beam\"],[\"peg\",\"post\"],[\"peg\",\"bolster\"],[\"dowel_a\",\"bolster\"],[\"dowel_a\",\"beam\"],[\"dowel_b\",\"bolster\"],[\"dowel_b\",\"beam\"]],\"moves\":[\"beam\",\"dowel_a\",\"dowel_b\",\"peg\",\"bolster\"],\"stays\":[\"post\"],\"print\":{\"post\":\"+z\",\"bolster\":\"-z\",\"beam\":\"+z\"},\"bought\":[\"peg\",\"dowel_a\",\"dowel_b\"],\"clr\":",clr,"}"));
    if(EMIT) echo("DERIVED",str("stock=",stock," beam_length=",beam_l," bolster_length=",bl,
        " tenon=",tx,"x",ty,"x",tl," mortise=",2*mx,"x",2*my," depth=",tl+clr," tenon_end_gap_seated=",clr,
        " shoulder_gap=",bottom," beam_gap=",beam_bottom-top," peg_d=",peg_d," peg_radial_gap=",clr+draw_clr,
        " peg_length=",stock+6*s," dowel_nominal_d=",dw," hardware=hardwood_dowel_rod_cut_to_length"," dowel_nominal_length=",din+dup,
        " socket_d=",dw+2*clr," dowel_radial_gap=",clr+draw_clr,
        " dowel_engagement_bolster=",top-(bd-din+draw_clr),
        " dowel_engagement_beam=",bd+dup-draw_clr-beam_bottom,
        " beam_lift=",beam_up," dowel_lift=",dowel_up," peg_withdrawal=",peg_out,
        " bolster_lift=",bolster_up," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":7,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
bolster_on_post(EMIT=true,FACETS=$fn);
